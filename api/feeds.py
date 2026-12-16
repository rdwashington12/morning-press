"""Fetch public RSS and Atom feeds for invited My Ledger readers."""
import concurrent.futures
import http.client
import ipaddress
import json
import os
import socket
import ssl
import time
from contextlib import closing
from html import unescape
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

from defusedxml.ElementTree import fromstring


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'):
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in ('script', 'style') and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def plain(value, limit):
    parser = PlainText()
    parser.feed(value[:24000])
    return ' '.join(unescape(' '.join(parser.parts)).split())[:limit]


class PublicHTTPSConnection(http.client.HTTPSConnection):
    def __init__(self, host, address, timeout):
        super().__init__(host, port=443, timeout=timeout, context=ssl.create_default_context())
        self.address = address

    def connect(self):
        raw = socket.create_connection((self.address, 443), self.timeout)
        try:
            self.sock = self._context.wrap_socket(raw, server_hostname=self.host)
        except BaseException:
            raw.close()
            raise


def fetch_xml(url):
    deadline = time.monotonic() + 8
    for _ in range(4):
        target = urlsplit(url)
        if (target.scheme != 'https' or not target.hostname or target.port not in (None, 443)
                or target.username is not None or target.password is not None):
            raise ValueError('A public HTTPS feed is required')
        host = target.hostname.encode('idna').decode('ascii')
        addresses = {item[4][0] for item in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)}
        if not addresses or any(not ipaddress.ip_address(ip).is_global or ipaddress.ip_address(ip).is_multicast
                                for ip in addresses):
            raise ValueError('Feed must resolve to public addresses')
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError()
        ip = min(addresses, key=lambda value: (':' in value, value))
        with closing(PublicHTTPSConnection(host, ip, min(4, remaining))) as connection:
            path = target.path or '/'
            if target.query:
                path += '?' + target.query
            connection.request('GET', path, headers={'User-Agent': 'MyLedgerFeedReader/1.0',
                'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*;q=0.1',
                'Accept-Encoding': 'identity'})
            with connection.getresponse() as response:
                if response.status in (301, 302, 303, 307, 308) and response.getheader('Location'):
                    url = urljoin(url, response.getheader('Location'))
                    continue
                if response.status != 200:
                    raise ValueError('Feed unavailable')
                content = bytearray()
                while True:
                    if time.monotonic() >= deadline:
                        raise TimeoutError()
                    chunk = response.read1(32768)
                    if not chunk:
                        break
                    content.extend(chunk)
                    if len(content) > 1024 * 1024:
                        raise ValueError('Feed exceeds size limit')
                return bytes(content)
    raise ValueError('Too many redirects')


def parse_feed(data):
    root = fromstring(data)
    for node in root.iter():
        node.tag = node.tag.rsplit('}', 1)[-1]
    channel = root.find('channel')
    entries = root.findall('.//item') if root.tag in ('rss', 'RDF') else root.findall('entry')
    if root.tag not in ('rss', 'RDF', 'feed'):
        raise ValueError('Unsupported feed format')
    source = plain((channel if channel is not None else root).findtext('title') or '', 100)
    items = []
    for entry in entries[:8]:
        title = plain(entry.findtext('title') or '', 220)
        if not title:
            continue
        summary = next((entry.findtext(tag) for tag in ('encoded', 'content', 'description', 'summary')
                        if entry.findtext(tag)), '')
        link = next((node.get('href', node.text or '') for node in entry.findall('link')
                     if node.get('rel', 'alternate') == 'alternate'), '')[:1200]
        items.append({'title': title, 'summary': plain(summary, 2200),
                      'source': source, 'link': link if link.startswith(('https://', 'http://')) else '',
                      'date': (entry.findtext('pubDate') or entry.findtext('published') or
                               entry.findtext('updated') or '')[:100]})
    return items


def read_feed(url):
    try:
        return {'url': url, 'items': parse_feed(fetch_xml(url))}
    except Exception:
        return {'url': url, 'items': [], 'error': 'Could not read this RSS or Atom feed.'}


class handler(BaseHTTPRequestHandler):
    def reply(self, status, data):
        payload = json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_POST(self):
        authorization = self.headers.get('Authorization', '')
        key = self.headers.get('apikey', '')
        if not authorization.startswith('Bearer ') or not key:
            return self.reply(401, {'error': 'Sign in again.'})
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 8192:
                raise ValueError()
            urls = json.loads(self.rfile.read(size))['urls']
            if (not isinstance(urls, list) or not 0 < len(urls) <= 6 or
                    any(not isinstance(url, str) or not 0 < len(url) <= 900 for url in urls)):
                raise ValueError()
        except (KeyError, ValueError, TypeError):
            return self.reply(400, {'error': 'Enter up to six feed URLs.'})
        try:
            provider = os.environ.get('SUPABASE_URL', 'https://hvahucwzclmktoakhutu.supabase.co').rstrip('/')
            request = Request(provider + '/rest/v1/rpc/morning_press_is_invited', data=b'{}',
                headers={'Authorization': authorization, 'apikey': key, 'Content-Type': 'application/json'})
            with urlopen(request, timeout=5) as response:
                if json.load(response) is not True:
                    return self.reply(403, {'error': 'An invitation is required.'})
        except Exception:
            return self.reply(401, {'error': 'Could not verify your invitation. Sign in again.'})
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            return self.reply(200, {'feeds': list(pool.map(read_feed, dict.fromkeys(urls)))})
