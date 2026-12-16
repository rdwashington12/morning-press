import React, { useEffect, useState } from 'react';

const connections = [
  { key: 'gmail', name: 'Gmail newsletters' },
  { key: 'calendar', name: 'Google Calendar' },
  { key: 'tasks', name: 'Google Tasks' },
];

export type Item = { title: string; from?: string; excerpt?: string; date?: string; due?: string; start?: { date?: string; dateTime?: string } };
type Newsletter = { email: string; name: string; latestSubject: string; count: number };

export async function googleRequest(token: string, body: object) {
  const response = await fetch('/api/google', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Google is unavailable.');
  return data;
}

export default function GoogleConnections({ token, senders, setSenders }: { token: string; senders: string; setSenders: (value: string) => void }) {
  const [connected, setConnected] = useState<string[]>([]);
  const [available, setAvailable] = useState(false);
  const [results, setResults] = useState<Record<string, Item[]>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [newsletters, setNewsletters] = useState<Newsletter[] | null>(null);
  const [search, setSearch] = useState('');
  const selectedSenders = [...new Set(senders.split(',').map(value => value.trim().toLowerCase()).filter(Boolean))];
  const choices = [...selectedSenders.filter(email => !newsletters?.some(item => item.email === email))
    .map(email => ({ email, name: email, latestSubject: '', count: 0 })), ...(newsletters ?? [])];
  const visibleChoices = choices.filter(item => `${item.name} ${item.email}`.toLowerCase().includes(search.trim().toLowerCase()));

  useEffect(() => {
    let current = true;
    googleRequest(token, { action: 'status' })
      .then(data => { if (current) { setConnected(data.connected); setAvailable(true); } })
      .catch(() => { if (current) setMessage('Google sources are awaiting setup. You can still generate an edition from RSS feeds.'); });
    return () => { current = false; };
  }, [token]);

  async function act(action: string, service: string) {
    setBusy(true);
    setMessage(action === 'discover' ? 'Scanning recent Gmail headers…' : '');
    try {
      const data = await googleRequest(token, { action, service, senders: senders.split(',') });
      if (action === 'discover') {
        if (!Array.isArray(data.newsletters)) throw new Error('Gmail did not return a newsletter list.');
        setNewsletters(data.newsletters);
        setSearch('');
        setMessage(data.newsletters.length ? `${data.newsletters.length} possible newsletter senders found.` : 'No newsletter senders were found in the recent scan.');
      }
      if (action === 'connect') window.location.assign(data.url);
      if (action === 'disconnect') {
        setConnected(values => values.filter(value => value !== service));
        setResults(values => ({ ...values, [service]: [] }));
        if (service === 'gmail') setNewsletters(null);
        setMessage('Connection removed from My Ledger.');
      }
      if (action === 'sync') {
        setResults(values => ({ ...values, [service]: data.items }));
        setMessage(data.items.length ? 'Google preview is ready.' : 'No matching items.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  function toggleSender(email: string) {
    const next = selectedSenders.includes(email) ? selectedSenders.filter(item => item !== email) : [...selectedSenders, email];
    setSenders(next.join(', '));
  }

  return <details open className="no-print border-b border-stone-300 bg-white px-4 py-2 text-sm">
    <summary className="cursor-pointer font-semibold">Google connections</summary>
    {connections.map(({ key, name }) => {
      const isConnected = connected.includes(key);
      return <section className="my-2 border-t border-stone-200 py-2" key={key}>
        <div className="mb-1 flex items-center justify-between gap-2"><strong>{name}</strong>
          {isConnected && <span className="text-xs text-zinc-500">Connected</span>}
        </div>
        {isConnected && key === 'gmail' && <div className="mb-3 space-y-2">
          <p className="text-xs text-zinc-600">Scan recent Gmail sender and subject details. Only the senders you pick are used for the edition.</p>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="mp-button" disabled={busy} onClick={() => act('discover', 'gmail')}>
              {newsletters === null ? 'Find my newsletters' : 'Scan again'}
            </button>
            <span className="text-xs text-zinc-600">{selectedSenders.length}/12 selected</span>
          </div>
          {choices.length > 0 && <>
            <input aria-label="Search detected newsletters" type="search" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Find a newsletter" className="w-full rounded border border-zinc-300 bg-white px-2 py-1.5 text-xs" />
            <div className="max-h-64 divide-y divide-zinc-200 overflow-y-auto rounded border border-zinc-200">
              {visibleChoices.map(item => <label key={item.email} className="flex cursor-pointer items-start gap-2 p-2">
                <input type="checkbox" className="mt-0.5" checked={selectedSenders.includes(item.email)}
                  disabled={!selectedSenders.includes(item.email) && selectedSenders.length >= 12}
                  onChange={() => toggleSender(item.email)} />
                <span className="min-w-0"><span className="block break-words text-xs font-semibold">{item.name}</span>
                  {item.name !== item.email && <span className="block break-all text-[10px] text-zinc-600">{item.email}</span>}
                  {item.latestSubject && <span className="block truncate text-[10px] text-zinc-500">{item.latestSubject}</span>}
                </span>
              </label>)}
              {!visibleChoices.length && <p className="p-2 text-xs">No senders match that search.</p>}
            </div>
          </>}
          <details className="text-xs"><summary className="cursor-pointer underline">Edit sender addresses manually</summary>
            <input aria-label="Newsletter sender email addresses" className="mt-1 w-full rounded border border-zinc-300 bg-white px-2 py-1"
              value={senders} onChange={event => setSenders(event.target.value)} placeholder="sender@example.com" />
          </details>
        </div>}
        {isConnected ? <>
          <button className="mr-3 underline" disabled={busy || (key === 'gmail' && !senders.trim())}
            onClick={() => act('sync', key)}>Preview data</button>
          <button className="underline" disabled={busy} onClick={() => act('disconnect', key)}>Disconnect</button>
        </> : <button className="underline disabled:opacity-50" disabled={busy || !available} onClick={() => act('connect', key)}>Connect {name}</button>}
        <ul>{results[key]?.map((item, i) => <li key={i} className="my-2">
          <b>{item.title}</b>{item.from && ' · ' + item.from}
          {item.start && ' · ' + (item.start.dateTime || item.start.date || '')}
          {item.due && ' · ' + item.due}
          {item.excerpt && <p>{item.excerpt}</p>}
        </li>)}</ul>
      </section>;
    })}
    {message && <p role="status">{message}</p>}
  </details>;
}
