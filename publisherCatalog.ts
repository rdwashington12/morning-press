import type { Feed } from './liveEdition';

export const topics = [
  { id: 'headlines', name: 'Top stories', section: 'A1_FRONT' },
  { id: 'world', name: 'World', section: 'A1_FRONT' },
  { id: 'policy', name: 'U.S. & policy', section: 'A1_FRONT' },
  { id: 'business', name: 'Business & markets', section: 'A3_READING' },
  { id: 'technology', name: 'Technology', section: 'A3_READING' },
  { id: 'science', name: 'Science & climate', section: 'A3_READING' },
  { id: 'sports', name: 'Sports', section: 'A3_READING' },
  { id: 'maryland', name: 'Baltimore & Maryland', section: 'A3_LOCAL' },
] as const;

type Topic = typeof topics[number];
type Publisher = { name: string; url: string; topic: Topic['id']; featured?: boolean };

export const publishers: Publisher[] = [
  { topic: 'headlines', name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml', featured: true },
  { topic: 'headlines', name: 'The Guardian US', url: 'https://www.theguardian.com/us-news/rss', featured: true },
  { topic: 'headlines', name: 'PBS NewsHour', url: 'https://www.pbs.org/newshour/feeds/rss/headlines', featured: true },
  { topic: 'headlines', name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { topic: 'world', name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', featured: true },
  { topic: 'world', name: 'The Guardian World', url: 'https://www.theguardian.com/world/rss', featured: true },
  { topic: 'world', name: 'UN News', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml', featured: true },
  { topic: 'world', name: 'BBC Europe', url: 'https://feeds.bbci.co.uk/news/world/europe/rss.xml' },
  { topic: 'policy', name: 'BBC US & Canada', url: 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml', featured: true },
  { topic: 'policy', name: 'The Guardian U.S. Politics', url: 'https://www.theguardian.com/us-news/us-politics/rss', featured: true },
  { topic: 'policy', name: 'SCOTUSblog', url: 'https://www.scotusblog.com/feed/' },
  { topic: 'policy', name: 'PBS Politics', url: 'https://www.pbs.org/newshour/feeds/rss/politics', featured: true },
  { topic: 'business', name: 'CNBC Top News', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114', featured: true },
  { topic: 'business', name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', featured: true },
  { topic: 'business', name: 'Federal Reserve Releases', url: 'https://www.federalreserve.gov/feeds/press_all.xml', featured: true },
  { topic: 'business', name: 'The Guardian Business', url: 'https://www.theguardian.com/business/rss' },
  { topic: 'technology', name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', featured: true },
  { topic: 'technology', name: 'Ars Technica', url: 'https://arstechnica.com/feed/', featured: true },
  { topic: 'technology', name: 'TechCrunch', url: 'https://techcrunch.com/feed/', featured: true },
  { topic: 'technology', name: 'Hacker News', url: 'https://news.ycombinator.com/rss' },
  { topic: 'science', name: 'NASA', url: 'https://www.nasa.gov/feed/', featured: true },
  { topic: 'science', name: 'BBC Science & Environment', url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', featured: true },
  { topic: 'science', name: 'The Guardian Environment', url: 'https://www.theguardian.com/environment/rss', featured: true },
  { topic: 'science', name: 'The Guardian Science', url: 'https://www.theguardian.com/science/rss' },
  { topic: 'sports', name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml', featured: true },
  { topic: 'sports', name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news', featured: true },
  { topic: 'sports', name: 'The Guardian Sport', url: 'https://www.theguardian.com/sport/rss', featured: true },
  { topic: 'sports', name: 'The Guardian Football', url: 'https://www.theguardian.com/football/rss' },
  { topic: 'maryland', name: 'Maryland Matters', url: 'https://marylandmatters.org/feed/', featured: true },
  { topic: 'maryland', name: 'Baltimore Fishbowl', url: 'https://baltimorefishbowl.com/feed/', featured: true },
  { topic: 'maryland', name: 'Baltimore Brew', url: 'https://www.baltimorebrew.com/feed/', featured: true },
  { topic: 'maryland', name: 'The Baltimore Banner', url: 'https://www.thebaltimorebanner.com/arc/outboundfeeds/rss/' },
];

export const paperSections = [
  ['A1_FRONT', 'Front page'], ['A3_READING', 'Reading Room'], ['A3_LOCAL', 'Metro Desk'],
] as const;

export const maxManualFeeds = 12;

export function feedsForTopics(manual: Feed[], selectedTopics: string[]): Feed[] {
  const feeds = new Map(manual.map(feed => [feed.feedUrl, feed]));
  for (const publisher of publishers) {
    if (!publisher.featured || !selectedTopics.includes(publisher.topic) || feeds.has(publisher.url)) continue;
    const topic = topics.find(item => item.id === publisher.topic)!;
    feeds.set(publisher.url, { id: `topic:${publisher.url}`, name: publisher.name, feedUrl: publisher.url,
      section: topic.section, enabled: true });
  }
  return [...feeds.values()];
}
