import { googleRequest, type Item } from './GoogleConnections';

export type Feed = { id: string; name: string; feedUrl: string; section: string; enabled: boolean };
type Article = { title: string; summary: string; source: string; date: string; link: string };
type FeedResult = { url: string; items: Article[]; error?: string };

const services = { gmail: 'Gmail', calendar: 'Google Calendar', tasks: 'Google Tasks' } as const;
type Service = keyof typeof services;

export async function loadLiveSources(token: string, key: string, feeds: Feed[], senderText: string) {
  const enabledFeeds = feeds.filter(feed => feed.enabled);
  const batches: string[][] = [];
  for (let i = 0; i < enabledFeeds.length; i += 6) batches.push(enabledFeeds.slice(i, i + 6).map(feed => feed.feedUrl));
  const senders = (typeof senderText === 'string' ? senderText : '').split(',').map(sender => sender.trim()).filter(Boolean).slice(0, 12);
  const notes: string[] = [];
  const articles: Array<Article & { id: string; section: string }> = [];
  const google: Partial<Record<Service, Item[]>> = {};
  const [feedResults, connections] = await Promise.all([
    Promise.allSettled(batches.map(async urls => {
      const response = await fetch('/api/feeds', { method: 'POST',
        headers: { Authorization: `Bearer ${token}`, apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls }) });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.feeds)) throw Error('Feed service returned no results.');
      return data.feeds as FeedResult[];
    })),
    googleRequest(token, { action: 'status' }).catch(() => null),
  ]);
  const byUrl = new Map(feedResults.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    .map(result => [result.url, result]));
  const unreadable: string[] = [];
  const byFeed = enabledFeeds.map(feed => {
    const result = byUrl.get(feed.feedUrl);
    if (!result || result.error) unreadable.push(feed.name);
    return result?.items.map((item, index) => ({ ...item, source: item.source || feed.name,
      id: `${feed.id}-${index}`, section: feed.section })) ?? [];
  });
  if (unreadable.length) notes.push(`Feeds unavailable: ${unreadable.slice(0, 5).join(', ')}${unreadable.length > 5 ? ` and ${unreadable.length - 5} more` : ''}.`);
  // Take one story per publisher before moving on to its next story.
  for (let row = 0; row < Math.max(0, ...byFeed.map(items => items.length)); row++) {
    for (const items of byFeed) if (items[row]) articles.push(items[row]);
  }

  if (Array.isArray(connections?.connected)) {
    const connected = (Object.keys(services) as Service[]).filter(service => connections.connected.includes(service));
    if (connected.includes('gmail') && !senders.length) notes.push('Choose Gmail newsletters under News & newsletters.');
    await Promise.all(connected.filter(service => service !== 'gmail' || senders.length).map(async service => {
      try {
        const result = await googleRequest(token, { action: 'sync', service, senders });
        if (!Array.isArray(result.items)) throw Error('Google returned no results.');
        google[service] = result.items;
      } catch {
        notes.push(`${services[service]} could not be refreshed.`);
      }
    }));
  } else notes.push('Google sources are unavailable.');
  const unique = articles.filter((item, index) => articles.findIndex(other =>
    item.section === other.section && (item.link ? item.link === other.link : item.title === other.title)) === index);
  return { articles: unique, google, notes };
}

export function assembleLiveEdition(data: Awaited<ReturnType<typeof loadLiveSources>>, timezone: string) {
  const now = new Date();
  const zone = (typeof timezone === 'string' && timezone.trim() ? timezone : 'America/New_York').split(' ')[0];
  const timeZone = (() => {
    try { new Intl.DateTimeFormat('en', { timeZone: zone }); return zone; }
    catch { return 'America/New_York'; }
  })();
  const dayKey = (date: Date) => new Intl.DateTimeFormat('sv-SE', { timeZone }).format(date);
  const day = dayKey(now);
  const shortDate = now.toLocaleDateString('en-US', { timeZone, month: 'short', day: 'numeric', year: 'numeric' });
  const clock = (date: Date) => date.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' });
  const dates = (item: Item) => item.start?.date || (item.start?.dateTime ? dayKey(new Date(item.start.dateTime)) : '');
  const column = (section: string) => data.articles.filter(item => item.section === section);
  const front = column('A1_FRONT');
  const reading = column('A3_READING');
  const story = (article: (typeof front)[number] | undefined, fallback: string) => article ? {
    ...article, headline: article.title, kicker: article.source, deck: '', byline: article.source,
    publishedAt: article.date, sourceUrl: article.link, dateline: '', imageUrl: '', imageCaption: '',
    paragraphs: article.summary ? [article.summary] : [],
  } : { id: 'empty', headline: fallback, paragraphs: [], imageUrl: '' };
  const brief = (article: (typeof front)[number]) => ({ ...article, headline: article.title, isBrief: true, kicker: article.source });
  const calendar = data.google.calendar ?? [];
  return {
    isLiveEdition: true, isSampleData: false, shortDate, volume: '', issueNumber: '',
    dateFormatted: now.toLocaleDateString('en-US', { timeZone, dateStyle: 'full' }).toUpperCase(),
    dataTimestamp: `Generated ${clock(now)}`, sourceNotes: data.notes,
    leadStory: story(front[0], 'No front-page stories from your feeds'),
    frontBriefs: front.slice(1, 5).map(brief),
    readingRoomFeature: story(reading[0], 'No Reading Room stories from your feeds'),
    readingRoomSecondary: story(reading[1], ''),
    wireBriefs: reading.slice(2, 6).map(brief),
    localStories: column('A3_LOCAL').slice(0, 4).map(brief),
    inboxDispatches: (data.google.gmail ?? []).slice(0, 6).map((item, i) => ({ id: `inbox-${i}`,
      headline: item.title, newsletterName: item.from, receivedAt: item.date, body: [item.excerpt || ''] })),
    todaySchedule: calendar.filter(item => dates(item) === day).slice(0, 8).map((item, i) => ({ id: `calendar-${i}`,
      title: item.title, time: item.start?.dateTime ? clock(new Date(item.start.dateTime)) : 'All day', location: '' })),
    thisWeekItems: calendar.filter(item => dates(item) > day).slice(0, 6).map((item, i) => ({ id: `week-${i}`,
      label: item.title, day: item.start?.dateTime ? new Date(item.start.dateTime).toLocaleDateString('en-US',
        { timeZone, weekday: 'short' }) : dates(item).slice(5) })),
    todayTasks: (data.google.tasks ?? []).slice(0, 10).map((item, i) => ({ id: `task-${i}`, text: item.title, done: false, priority: 'Normal' })),
    earningsCalendar: [],
  };
}
