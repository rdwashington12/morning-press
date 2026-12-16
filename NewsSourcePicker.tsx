import React, { useState } from 'react';
import type { Feed } from './liveEdition';
import { feedsForTopics, maxManualFeeds, paperSections, publishers, topics } from './publisherCatalog';

type Props = {
  feeds: Feed[];
  chosenTopics: string[];
  toggleTopic: (id: string) => void;
  addFeed: (url: string, section: string, name?: string) => boolean;
  updateFeed: (id: string, update: Partial<Feed>) => void;
  removeFeed: (id: string) => void;
  save: () => void;
  generate: () => void;
  saving: boolean;
  generating: boolean;
};

export default function NewsSourcePicker({ feeds, chosenTopics, toggleTopic, addFeed, updateFeed, removeFeed, save, generate, saving, generating }: Props) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customName, setCustomName] = useState('');
  const [customSection, setCustomSection] = useState('A3_READING');
  const groupedFeedList = feedsForTopics(feeds, chosenTopics);
  const manualUrls = new Set(feeds.map(feed => feed.feedUrl));
  const topicFeeds = groupedFeedList.filter(feed => !manualUrls.has(feed.feedUrl));
  const atLimit = feeds.length >= maxManualFeeds;
  const search = query.trim().toLowerCase();
  const filteredGroups = topics.filter(topic => filter === 'all' || topic.id === filter).map(topic => ({
    ...topic, sources: publishers.filter(publisher => publisher.topic === topic.id &&
      `${publisher.name} ${topic.name}`.toLowerCase().includes(search)),
  })).filter(group => group.sources.length);

  return <main className="publisher-page no-print" aria-labelledby="publisher-title">
    <div className="publisher-heading">
      <div><h1 id="publisher-title">Publisher library</h1>
        <p>Pick topics for a mix of publishers, or choose your own sources.</p></div>
      <div className="publisher-actions">
        <button className="publisher-button" type="button" disabled={saving || generating} onClick={save}>{saving ? 'Saving…' : 'Save sources'}</button>
        <button className="mp-button" type="button" disabled={saving || generating} onClick={generate}>{generating ? 'Generating…' : 'Generate edition'}</button>
      </div>
    </div>

    <section className="publisher-topics" aria-labelledby="topic-title">
      <h2 id="topic-title">Follow topics</h2>
      <div className="publisher-topic-grid">
        {topics.map(topic => <button key={topic.id} className="publisher-topic" type="button"
          aria-pressed={chosenTopics.includes(topic.id)} onClick={() => toggleTopic(topic.id)}>
          <span>{topic.name}</span><span aria-hidden="true">{chosenTopics.includes(topic.id) ? '✓' : '+'}</span>
        </button>)}
      </div>
    </section>

    <div className="publisher-layout">
      <section aria-labelledby="browse-publishers">
        <h2 id="browse-publishers">Browse publishers</h2>
        <div className="publisher-filters">
          <input aria-label="Search publishers" placeholder="Search publishers" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Filter publishers by topic" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All topics</option>
            {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
          </select>
        </div>
        {filteredGroups.map(group => <section key={group.id} className="publisher-group" aria-label={group.name}>
          <h3>{group.name}</h3>
          <ul>{group.sources.map(publisher => {
            const manual = manualUrls.has(publisher.url);
            const automatic = publisher.featured && chosenTopics.includes(publisher.topic);
            return <li key={publisher.url} className="publisher-row">
              <span>{publisher.name}{automatic && !manual && <small>Included by topic</small>}</span>
              <button type="button" aria-label={`${automatic ? 'Customize' : 'Add'} ${publisher.name}`} disabled={manual || atLimit}
                className="publisher-button" onClick={() => addFeed(publisher.url, group.section, publisher.name)}>
                {manual ? 'Added' : automatic ? 'Customize' : 'Add'}
              </button>
            </li>;
          })}</ul>
        </section>)}
        {!filteredGroups.length && <p className="publisher-muted">No publishers match that search.</p>}
      </section>

      <aside className="publisher-selection" aria-label="Your paper sources">
        <section>
          <h2>In your paper</h2>
          <p className="publisher-muted">{groupedFeedList.filter(feed => feed.enabled).length} active feeds</p>
          {topicFeeds.length > 0 && <details className="publisher-topic-details">
            <summary>Publishers from followed topics ({topicFeeds.length})</summary>
            <ul>{topicFeeds.map(feed => <li key={feed.id}>{feed.name} · {paperSections.find(([id]) => id === feed.section)?.[1]}</li>)}</ul>
          </details>}
          {feeds.length > 0 && <ul className="publisher-manual">
            {feeds.map(feed => <li key={feed.id}>
              <div className="publisher-row">
                <label title={feed.feedUrl}><input type="checkbox" checked={feed.enabled} onChange={e => updateFeed(feed.id, { enabled: e.target.checked })} /> {feed.name}</label>
                <button type="button" className="publisher-remove" aria-label={`Remove ${feed.name}`} onClick={() => removeFeed(feed.id)}>Remove</button>
              </div>
              <select aria-label={`Section for ${feed.name}`} value={feed.section} onChange={e => updateFeed(feed.id, { section: e.target.value })}>
                {paperSections.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                {!paperSections.some(([id]) => id === feed.section) && <option value={feed.section}>{feed.section}</option>}
              </select>
            </li>)}
          </ul>}
          {atLimit && <p className="publisher-muted">All {maxManualFeeds} individual source slots are in use.</p>}
        </section>

        <section className="publisher-custom" aria-labelledby="custom-feed-title">
          <h2 id="custom-feed-title">Add a custom source</h2>
          <form onSubmit={e => { e.preventDefault(); if (addFeed(customUrl, customSection, customName.trim())) { setCustomUrl(''); setCustomName(''); } }}>
            <label>Source name <input value={customName} maxLength={100} placeholder="Optional" onChange={e => setCustomName(e.target.value)} /></label>
            <label>RSS or Atom URL <input placeholder="https://example.com/rss.xml" type="url" required value={customUrl} onChange={e => setCustomUrl(e.target.value)} /></label>
            <label>Section <select value={customSection} onChange={e => setCustomSection(e.target.value)}>
              {paperSections.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select></label>
            <button type="submit" className="publisher-button" disabled={atLimit}>Add custom feed</button>
          </form>
        </section>
      </aside>
    </div>
  </main>;
}
