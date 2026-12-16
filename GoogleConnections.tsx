import React, { useEffect, useState } from 'react';

const connections = [
  { key: 'gmail', name: 'Gmail newsletters' },
  { key: 'calendar', name: 'Google Calendar' },
  { key: 'tasks', name: 'Google Tasks' },
];

export type Item = { title: string; from?: string; excerpt?: string; date?: string; due?: string; start?: { date?: string; dateTime?: string } };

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

  useEffect(() => {
    let current = true;
    googleRequest(token, { action: 'status' })
      .then(data => { if (current) { setConnected(data.connected); setAvailable(true); } })
      .catch(() => { if (current) setMessage('Google sources are awaiting setup. You can still generate an edition from RSS feeds.'); });
    return () => { current = false; };
  }, [token]);

  async function act(action: string, service: string) {
    setBusy(true);
    setMessage('');
    try {
      const data = await googleRequest(token, { action, service, senders: senders.split(',') });
      if (action === 'connect') window.location.assign(data.url);
      if (action === 'disconnect') {
        setConnected(values => values.filter(value => value !== service));
        setResults(values => ({ ...values, [service]: [] }));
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

  return <details className="no-print border-b border-stone-300 bg-white px-4 py-2 text-sm">
    <summary className="cursor-pointer font-semibold">Google connections</summary>
    <p className="my-2">Connect the sources you want in your edition.</p>
    <label className="block">Newsletter sender email addresses
      <input className="ml-2 border border-stone-400 px-2 py-1" value={senders}
        onChange={event => setSenders(event.target.value)} placeholder="sender@example.com" />
    </label>
    {connections.map(({ key, name }) => {
      const isConnected = connected.includes(key);
      return <section className="my-2 border-t border-stone-200 py-2" key={key}>
        <strong className="mr-3">{name}</strong>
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
