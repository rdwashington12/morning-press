"""Google data connections for the private Morning Press beta."""
import base64
import hashlib
import json
import os
import re
import secrets
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.header import decode_header, make_header
from email.utils import parseaddr
from html import unescape
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler
from urllib.error import HTTPError
from urllib.parse import parse_qs, quote, urlencode, urlparse
from urllib.request import Request, urlopen

import psycopg
from cryptography.fernet import Fernet

SCOPES = {
    "gmail": "https://www.googleapis.com/auth/gmail.readonly",
    "calendar": "https://www.googleapis.com/auth/calendar.events.readonly",
    "tasks": "https://www.googleapis.com/auth/tasks.readonly",
}

def required(name):
    return os.environ[name]

def cipher():
    return Fernet(required("GOOGLE_TOKEN_ENCRYPTION_KEY").encode())

def read_json(url, *, token=None, form=None, headers=None):
    request = Request(
        url,
        data=urlencode(form).encode() if form is not None else None,
        headers={**(headers or {}), **({"Authorization": "Bearer " + token} if token else {})},
    )
    with urlopen(request, timeout=8) as response:
        return json.load(response)

def exchange(**values):
    return read_json("https://oauth2.googleapis.com/token", form={
        **values,
        "client_id": required("GOOGLE_CLIENT_ID"),
        "client_secret": required("GOOGLE_CLIENT_SECRET"),
    })

def digest(state):
    return hashlib.sha256(state.encode()).hexdigest()

def origin():
    return required("PUBLIC_ORIGIN").rstrip("/")

def callback_url():
    return origin() + "/api/google"

def invited(db, user_id):
    return db.execute("""
        select 1 from auth.users as u
        join morning_press_private.invites as i on i.email = lower(u.email)
        where u.id = %s and u.email_confirmed_at is not null
    """, (user_id,)).fetchone() is not None

def google_get(path, token, **query):
    return read_json("https://www.googleapis.com/" + path + "?" + urlencode(query, doseq=True), token=token)

GMAIL_MESSAGES = "gmail/v1/users/me/messages"
EMAIL_ADDRESS = re.compile(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}", re.ASCII)

def display_header(value):
    try:
        return str(make_header(decode_header(value))).strip()
    except (LookupError, UnicodeError, ValueError):
        return value.strip()

def discover_newsletters(bearer):
    """Find candidate senders using message headers, without reading message bodies."""
    window = "newer_than:60d -in:sent"
    with ThreadPoolExecutor(max_workers=10) as pool:
        lookups = [pool.submit(google_get, GMAIL_MESSAGES, bearer, q=query,
                              maxResults=limit, fields="messages(id)") for query, limit in (
            (window + " -category:promotions", 55), (window + " category:promotions", 20))]
        ids = dict.fromkeys(row["id"] for lookup in lookups for row in lookup.result().get("messages", []))

        def metadata(message_id):
            try:
                return google_get(GMAIL_MESSAGES + "/" + quote(message_id, safe=""), bearer,
                    format="metadata", metadataHeaders=["From", "Subject", "List-ID", "List-Unsubscribe", "Precedence"],
                    fields="internalDate,payload(headers)")
            except HTTPError as error:
                if error.code == 404:
                    return None
                raise

        candidates = {}
        for item in pool.map(metadata, ids):
            if not item:
                continue
            headers = {h["name"].lower(): h["value"] for h in item.get("payload", {}).get("headers", [])}
            name, address = parseaddr(headers.get("from", ""))
            address = address.lower()
            if not EMAIL_ADDRESS.fullmatch(address):
                continue
            subject = display_header(headers.get("subject", ""))
            strong = bool(headers.get("list-id")) or bool(re.search(r"\b(newsletter|digest|briefing|roundup)\b", subject, re.I))
            if not strong and not headers.get("list-unsubscribe"):
                continue
            if re.search(r"\b(receipt|verification code|password reset|order confirmation|security alert)\b", subject, re.I):
                continue
            recent = int(item.get("internalDate", 0))
            candidate = candidates.setdefault(address, {"email": address, "name": address,
                "latestSubject": "", "count": 0, "recent": -1, "strong": False})
            candidate["count"] += 1
            candidate["strong"] = candidate["strong"] or strong
            if recent > candidate["recent"]:
                candidate.update(name=(display_header(name) or address)[:100], latestSubject=subject[:160], recent=recent)
    ranked = sorted(candidates.values(), key=lambda item: (item["strong"], item["count"], item["recent"]), reverse=True)
    return [{key: item[key] for key in ("email", "name", "latestSubject", "count")} for item in ranked[:40]]

def message_text(payload):
    parts = [payload]
    plain, markup = [], []
    while parts and len(parts) < 100:
        part = parts.pop()
        parts.extend(reversed(part.get("parts", [])))
        mime = part.get("mimeType")
        data = part.get("body", {}).get("data")
        if not data or mime not in ("text/plain", "text/html") or part.get("filename"):
            continue
        text = base64.urlsafe_b64decode(data + "=" * (-len(data) % 4)).decode("utf-8", errors="replace")
        (plain if mime == "text/plain" else markup).append(text)
    if plain:
        return "\n\n".join(plain)
    text = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", "", "\n".join(markup), flags=re.I | re.S)
    text = re.sub(r"</(?:p|div|h[1-6]|li)>|<br\b[^>]*>", "\n", text, flags=re.I)
    return unescape(re.sub(r"<[^>]*>", " ", text))

def get_items(service, bearer, senders):
    if service == "calendar":
        now = datetime.now(timezone.utc)
        data = google_get("calendar/v3/calendars/primary/events", bearer,
            timeMin=(now - timedelta(days=1)).isoformat(), timeMax=(now + timedelta(days=7)).isoformat(),
            singleEvents="true", orderBy="startTime", maxResults=25)
        return [{"title": item.get("summary", "Calendar event"), "start": item["start"]}
                for item in data.get("items", [])]
    if service == "tasks":
        lists = google_get("tasks/v1/users/@me/lists", bearer, maxResults=10)
        return [
            {"title": item.get("title", "Task"), "due": item.get("due")}
            for group in lists.get("items", [])
            for item in google_get("tasks/v1/lists/" + quote(group["id"], safe="") + "/tasks",
                                   bearer, showCompleted="false", maxResults=10).get("items", [])
            if item.get("status") == "needsAction"
        ][:30]
    emails = [s.strip() for s in senders[:12] if isinstance(s, str)
              and EMAIL_ADDRESS.fullmatch(s.strip())]
    if not emails:
        return []
    allowed_senders = {email.lower() for email in emails}
    data = google_get("gmail/v1/users/me/messages", bearer,
                      q="newer_than:7d {" + " ".join("from:" + s for s in emails) + "}", maxResults=12)
    items = []
    for message in data.get("messages", []):
        detail = google_get("gmail/v1/users/me/messages/" + quote(message["id"], safe=""), bearer,
                            format="full")
        headers = {h["name"].lower(): h["value"] for h in detail.get("payload", {}).get("headers", [])}
        if parseaddr(headers.get("from", ""))[1].lower() not in allowed_senders:
            continue
        text = message_text(detail.get("payload", {})) or unescape(detail.get("snippet", ""))
        paragraphs = [" ".join(line.split()) for line in text.splitlines() if line.strip()]
        items.append({"title": headers.get("subject", "Newsletter")[:220], "from": headers.get("from", "")[:220],
                      "date":headers.get("date", "")[:100], "excerpt": "\n\n".join(paragraphs)[:2000]})
    return items

class handler(BaseHTTPRequestHandler):
    def reply(self, status, data=None, **headers):
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        for name, value in headers.items():
            self.send_header(name.replace("_", "-"), value)
        if data is not None:
            self.send_header("Content-Type", "application/json")
        self.end_headers()
        if data is not None:
            self.wfile.write(json.dumps(data).encode())

    def do_POST(self):
        try:
            auth = self.headers.get("Authorization", "")
            if not auth.startswith("Bearer "):
                return self.reply(401, {"error": "Sign in again."})
            user = read_json(required("SUPABASE_URL").rstrip("/") + "/auth/v1/user",
                             token=auth[7:], headers={"apikey": required("SUPABASE_PUBLISHABLE_KEY")})
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 6000:
                return self.reply(400, {"error": "Invalid request."})
            request = json.loads(self.rfile.read(length))
            action = request.get("action")
            service = request.get("service")
            if action != "status" and service not in SCOPES:
                return self.reply(400, {"error": "Unknown Google connection."})
            with psycopg.connect(required("DATABASE_URL"), connect_timeout=6) as db:
                if not invited(db, user["id"]):
                    return self.reply(403, {"error": "An invitation is required."})
                if action == "status":
                    for setting in ("PUBLIC_ORIGIN", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"):
                        required(setting)
                    cipher()
                    rows = db.execute("select service from morning_press_private.google_connections where user_id=%s",
                                      (user["id"],)).fetchall()
                    return self.reply(200, {"connected": [r[0] for r in rows]})
                if action == "connect":
                    return self.start(db, user["id"], service)
                row = db.execute("""
                    select encrypted_refresh_token from morning_press_private.google_connections
                    where user_id=%s and service=%s
                """, (user["id"], service)).fetchone()
                if action == "disconnect":
                    db.execute("delete from morning_press_private.google_connections where user_id=%s and service=%s",
                               (user["id"], service))
                    db.commit()
                    return self.reply(200, {"connected": False})
                if not row or (action != "sync" and not (action == "discover" and service == "gmail")):
                    return self.reply(409, {"error": "Connect Google before syncing."})
                refresh = cipher().decrypt(row[0].encode()).decode()
                token = exchange(refresh_token=refresh, grant_type="refresh_token")
                if action == "discover":
                    return self.reply(200, {"newsletters": discover_newsletters(token["access_token"])})
                return self.reply(200, {"items": get_items(service, token["access_token"], request.get("senders") or [])})
        except HTTPError as error:
            if error.code in (400, 401, 403):
                return self.reply(409, {"error": "Google access could not be refreshed. Reconnect the service and try again."})
            return self.reply(502, {"error": "A provider is unavailable."})
        except Exception:
            return self.reply(503, {"error": "Google connection setup is incomplete or temporarily unavailable."})

    def start(self, db, user_id, service):
        state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(56)
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
        db.execute("delete from morning_press_private.oauth_requests where expires_at < now()")
        db.execute("""
            insert into morning_press_private.oauth_requests
            (state_digest,user_id,service,encrypted_verifier,expires_at)
            values (%s,%s,%s,%s, now() + interval '10 minutes')
        """, (digest(state), user_id, service, cipher().encrypt(verifier.encode()).decode()))
        db.commit()
        query = urlencode(dict(client_id=required("GOOGLE_CLIENT_ID"), redirect_uri=callback_url(),
            response_type="code", scope=SCOPES[service], access_type="offline", prompt="consent",
            state=state, code_challenge=challenge, code_challenge_method="S256"))
        return self.reply(200, {"url": "https://accounts.google.com/o/oauth2/v2/auth?" + query},
            Set_Cookie="mp_google_state=" + state + "; Path=/api/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600")

    def do_GET(self):
        try:
            query = parse_qs(urlparse(self.path).query)
            state = query["state"][0]
            cookie = SimpleCookie(self.headers.get("Cookie", ""))
            if not secrets.compare_digest(cookie["mp_google_state"].value, state):
                raise ValueError("state")
            with psycopg.connect(required("DATABASE_URL"), connect_timeout=6) as db:
                row = db.execute("""
                    delete from morning_press_private.oauth_requests
                    where state_digest=%s and expires_at>now()
                    returning user_id,service,encrypted_verifier
                """, (digest(state),)).fetchone()
                db.commit()
                if not row or not invited(db, row[0]):
                    raise ValueError("invite")
                user_id, service, verifier = row
                token = exchange(code=query["code"][0], redirect_uri=callback_url(), grant_type="authorization_code",
                                 code_verifier=cipher().decrypt(verifier.encode()).decode())
                scopes = token.get("scope", "").split()
                if SCOPES[service] not in scopes or not token.get("refresh_token"):
                    raise ValueError("scope")
                db.execute("""
                    insert into morning_press_private.google_connections
                    (user_id, service, encrypted_refresh_token, scopes) values (%s,%s,%s,%s)
                    on conflict (user_id,service) do update set
                      encrypted_refresh_token=excluded.encrypted_refresh_token, scopes=excluded.scopes, updated_at=now()
                """, (user_id, service, cipher().encrypt(token["refresh_token"].encode()).decode(), scopes))
            result = "connected"
        except Exception:
            result = "failed"
        return self.reply(303, Location=origin() + "/?google=" + result,
            Set_Cookie="mp_google_state=; Path=/api/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0")

