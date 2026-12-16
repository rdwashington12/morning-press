import React, { useState } from 'react';
import type { Feed } from './liveEdition';

const catalog = [
  { name: 'BBC News', category: 'Headlines', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  { name: 'BBC World', category: 'Headlines', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'The Guardian US', category: 'Headlines', url: 'https://www.theguardian.com/us-news/rss' },
  { name: 'CNBC Top News', category: 'Business', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114' },
  { name: 'BBC Business', category: 'Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
  { name: 'Federal Reserve Releases', category: 'Business', url: 'https://www.federalreserve.gov/feeds/press_all.xml' },
  { name: 'The Verge', category: 'Tech & Science', url: 'https://www.theverge.com/rss/index.xml' },
  { name: 'Ars Technica', category: 'Tech & Science', url: 'https://arstechnica.com/feed/' },
  { name: 'NASA', category: 'Tech & Science', url: 'https://www.nasa.gov/feed/' },
  { name: 'Maryland Matters', category: 'Maryland', url: 'https://marylandmatters.org/feed/' },
];

const sections = [
  ['A1_FRONT', 'Front page'], ['A3_READING', 'Reading Room'], ['A3_LOCAL', 'Metro Desk'],
];

type Props = {
  feeds: Feed[];
  addFeed: (url: string, section: string, name?: string) => boolean;
  updateFeed: (id: string, update: Partial<Feed>) => void;
  removeFeed: (id: string) => void;
};

export default function NewsSourcePicker({ feeds, addFeed, updateFeed, removeFeed }: Props) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const filtered = catalog.filter(source => (category === 'All' || source.category === category) &&
    source.name.toLowerCase().includes(query.trim().toLowerCase()));
  const selectedUrls = new Set(feeds.map(feed => feed.feedUrl));

  return <section aria-label="News source picker" className="space-y-4 text-xs">
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2"><h3 className="font-headline text-base font-bold">News sources</h3>
        <span className="text-zinc-600">{feeds.length}/6 added</span>
      </div>
      <div className="flex gap-1.5">
        <input aria-label="Search news sources" placeholder="Search publishers" type="search" value={query} onChange={e => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded border border-zinc-300 bg-white px-2 py-1.5" />
        <select aria-label="News topic" value={category} onChange={e => setCategory(e.target.value)}
          className="max-w-[46%] rounded border border-zinc-300 bg-white px-1.5 py-1.5">
          {['All', ...new Set(catalog.map(source => source.category))].map(topic => <option key={topic}>{topic}</option>)}
        </select>
      </div>
      <ul className="max-h-48 divide-y divide-zinc-200 overflow-y-auto rounded border border-zinc-200 bg-white">
        {filtered.map(source => <li className="flex items-center justify-between gap-2 px-2 py-1.5" key={source.url}>
          <div><b>{source.name}</b><span className="block text-[10px] text-zinc-500">{source.category}</span></div>
          <button type="button" aria-label={`Add ${source.name}`} disabled={selectedUrls.has(source.url) || feeds.length >= 6}
            className="rounded border border-zinc-300 px-2 py-1 disabled:opacity-45"
            onClick={() => addFeed(source.url, source.category === 'Maryland' ? 'A3_LOCAL' : source.category === 'Headlines' ? 'A1_FRONT' : 'A3_READING', source.name)}>
            {selectedUrls.has(source.url) ? 'Added' : 'Add'}
          </button>
        </li>)}
        {!filtered.length && <li className="p-2">No matching publishers.</li>}
      </ul>
    </div>
    <div className="space-y-1.5">
      <h4 className="font-semibold">In your paper</h4>
      {feeds.length === 0 && <p className="text-zinc-600">Add a publisher to choose where its stories appear.</p>}
      {feeds.map(feed => <div key={feed.id} className="space-y-1.5 border-b border-zinc-200 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex min-w-0 items-center gap-1.5" title={feed.feedUrl}>
            <input type="checkbox" checked={feed.enabled} onChange={e => updateFeed(feed.id, { enabled: e.target.checked })} />
            <span className="truncate font-semibold">{feed.name}</span>
          </label>
          <button type="button" className="shrink-0 text-zinc-600 underline" aria-label={`Remove ${feed.name}`} onClick={() => removeFeed(feed.id)}>Remove</button>
        </div>
        <select aria-label={`Section for ${feed.name}`} className="w-full rounded border border-zinc-300 bg-white px-2 py-1.5" value={feed.section}
          onChange={e => updateFeed(feed.id, { section: e.target.value })}>
          {sections.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          {!sections.some(([id]) => id === feed.section) && <option value={feed.section}>{feed.section}</option>}
        </select>
      </div>)}
    </div>
    <details><summary className="cursor-pointer underline">Add a custom RSS or Atom link</summary>
      <form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); if (addFeed(customUrl, 'A3_READING')) setCustomUrl(''); }}>
        <input aria-label="Custom RSS or Atom URL" placeholder="https://example.com/rss.xml" type="url" required value={customUrl}
          onChange={e => setCustomUrl(e.target.value)} className="min-w-0 flex-1 rounded border border-zinc-300 bg-white px-2 py-1.5" />
        <button type="submit" className="rounded border border-zinc-300 px-2 py-1" disabled={feeds.length >= 6}>Add feed</button>
      </form>
    </details>
  </section>;
}
