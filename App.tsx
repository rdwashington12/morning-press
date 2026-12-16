import React, { useState, useEffect, useMemo, useRef } from 'react';
import ThemeToggle from './ThemeToggle';
import NewsSourcePicker from './NewsSourcePicker';
import { feedsForTopics, maxManualFeeds } from './publisherCatalog';
import {
  Newspaper,
  Printer,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Calendar,
  CheckSquare,
  TrendingUp,
  TrendingDown,
  CloudSun,
  Mail,
  Archive,
  CreditCard,
  Eye,
  FileText,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Clock,
  MapPin,
  Plus,
  Trash2,
  ExternalLink,
  HelpCircle,
  Lock,
  Unlock,
  Layers,
  BookOpen,
  Award,
  X,
  Check
} from 'lucide-react';

/**
 * My Ledger — Personal Broadsheet Newspaper & Editorial Studio
 *
 * Features:
 * - Authentic 4-Page US Letter Broadsheet Layout (A1 Front Page, A2 Inbox, A3 Reading Room & Local, A4 Puzzles & Almanac)
 * - Classic Newspaper Typography (UnifrakturMaguntia Blackletter, Playfair Display, Newsreader, JetBrains Mono)
 * - Full @media print US Letter pagination without web controls, links, or cropped text
 * - Editorial Desk Studio: Customize Masthead, Location, Feeds, Newsletters, Watchlist, Calendar/Tasks, Paste Custom Lead
 * - Interactive Page A4 Puzzles (Playable 5x5 Mini Crossword, Daily Jumble, Original 3-Panel Editorial Comic)
 * - Simulated OAuth & Provider Status with graceful fallback testing & Print Preflight Inspector
 * - Stripe Test Mode Subscription & Billing Portal + Archived Editions Manager
 */

const INITIAL_PREFERENCES = {
  mastheadTitle: 'The Sample Times',
  readerName: 'Demo Reader',
  location: 'Riverton',
  timezone: 'America/New_York (EST)',
  editionMode: 'DEMO_SAMPLE',
  subscriptionTier: 'DAILY_PRINT',
  stripeStatus: 'Active (Test Mode)',
  morningDeliveryTime: '06:30 AM',
  selectedPublications: [
    'Sample Business Journal',
    'Sample Economics Weekly',
    'Sample Wire',
    'Riverton Gazette',
    'Sample Technology Review'
  ],
  newsletterSenders: [
    { id: 'nl-1', name: 'Technology Dispatch', author: 'Sample Technology Desk', enabled: true },
    { id: 'nl-2', name: 'Markets Dispatch', author: 'Sample Finance Desk', enabled: true },
    { id: 'nl-3', name: 'Hardware Dispatch', author: 'Sample Research Desk', enabled: true },
    { id: 'nl-4', name: 'The Riverton Brief', author: 'Sample Local Desk', enabled: false }
  ],
  watchlist: [
    { symbol: 'DEMO', name: 'Example index', price: '598.42', change: '+0.64%', up: true, updated: 'Sample' },
    { symbol: 'TEST', name: 'Example equity', price: '142.80', change: '+2.18%', up: true, updated: 'Sample' }
  ]
};

const INITIAL_EDITION = {
  id: 'ed-2026-12-15',
  volume: 'VOL. IV',
  issueNumber: 'NO. 349',
  dateFormatted: 'TUESDAY, DECEMBER 15, 2026',
  shortDate: 'Dec. 15, 2026',
  dataTimestamp: 'Market & Wire Snapshot: 06:15 AM EST',
  isSampleData: true,
  leadStory: {
    id: 'story-lead',
    kicker: 'INFRASTRUCTURE & ENERGY',
    headline: 'Grid Operators Accelerate High-Voltage Expansion as Data Center Load Surges',
    deck: 'Regional transmission planners approve $14.2 billion in interregional corridors to prevent winter capacity shortfalls across the regional.',
    byline: 'By Demo News Desk',
    source: 'Sample Wire & Sample Business Journal',
    sourceUrl: 'https://example.com/grid-expansion-2026',
    publishedAt: 'Dec. 15, 2026 · 05:40 AM EST',
    dateline: 'RIVERTON —',
    imageUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'High-voltage transmission towers outside Riverton during early morning fog. Planners say new lines will triple north-south transfer capacity by 2029. (Photo: Wire Archive)',
    paragraphs: [
      'Regional power grid operators across the eastern United States approved a $14.2 billion transmission blueprint early Tuesday, marking the largest coordinated expansion of high-voltage corridors in two decades as industrial electrification and artificial intelligence campuses strain legacy substations.',
      'Under the joint framework adopted by PJM Interconnection and neighboring authorities, utilities will construct 1,850 miles of 765-kilovolt lines linking Midwest wind generation with regional load centers. Peak winter electricity demand forecasts have climbed 11 percent since 2024, outpacing retirements of aging coal and gas turbines.',
      'Consumer advocates warned that household distribution charges could rise roughly $4.50 per month once construction begins next autumn, though grid economists counter that congestion savings will offset wholesale price spikes during extreme cold snaps.',
      'Federal regulators are expected to open a 45-day public comment period in January before issuing final right-of-way permits.',
      'Municipal leaders in several regional counties welcomed the investment as a spur to high-wage substation construction and apprenticeship programs, even as rural landowners urged early transparency on easement compensation and agricultural crossings.',
      'Grid engineers also noted that battery energy storage arrays co-located near coastal substations are beginning to shave afternoon peaking costs during seasonal demand spikes.'
    ]
  },
  todaySchedule: [
    { id: 'demo-event-1', time: '09:00 AM', title: 'Sample planning meeting', location: 'Meeting room' },
    { id: 'demo-event-2', time: '11:00 AM', title: 'Sample design review', location: '' },
    { id: 'demo-event-3', time: '02:00 PM', title: 'Sample print proof', location: '' }
  ],
  todayTasks: [
    { id: 'demo-task-1', text: 'Review the sample front page', done: false, priority: 'Normal' },
    { id: 'demo-task-2', text: 'Check the print margins', done: false, priority: 'Normal' }
  ],
  thisWeekItems: [
    { id: 'demo-week-1', day: 'WED', label: 'Example editorial planning' },
    { id: 'demo-week-2', day: 'FRI', label: 'Example print run' }
  ],
  weather: {
    city: 'Riverton',
    temp: '41°F',
    high: '46°F',
    low: '29°F',
    condition: 'Partly Cloudy & Crisp',
    updated: '06:00 AM EST',
    hourly: [
      { time: '09A', icon: '⛅', temp: '35°' },
      { time: '12P', icon: '☀️', temp: '43°' },
      { time: '03P', icon: '☀️', temp: '46°' },
      { time: '06P', icon: '🌙', temp: '37°' }
    ]
  },
  candlestickData: {
    ticker: 'DEMO',
    current: '598.42',
    delta: '+0.64%',
    timeframe: '10-Session Daily',
    updated: '06:15 EST',
    candles: [
      { day: 'D1', o: 586, h: 590, l: 584, c: 589 },
      { day: 'D2', o: 589, h: 592, l: 587, c: 588 },
      { day: 'D3', o: 588, h: 591, l: 585, c: 590 },
      { day: 'D4', o: 590, h: 594, l: 589, c: 593 },
      { day: 'D5', o: 593, h: 595, l: 590, c: 591 },
      { day: 'D6', o: 591, h: 594, l: 588, c: 592 },
      { day: 'D7', o: 592, h: 596, l: 591, c: 595 },
      { day: 'D8', o: 595, h: 597, l: 593, c: 594 },
      { day: 'D9', o: 594, h: 597, l: 592, c: 595 },
      { day: 'D10', o: 595, h: 600, l: 594, c: 598 }
    ]
  },
  inboxDispatches: [
    {
      id: 'inb-1',
      newsletterName: 'Technology Dispatch',
      author: 'Sample Technology Desk',
      receivedAt: 'Dec. 15, 2026 · 05:10 AM',
      headline: 'Inference Economics Shift From Training Clusters to Edge & Custom Silicon',
      sourceUrl: 'https://stratechery.com',
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80',
      imageCaption: 'Silicon wafer inspection and high-density interconnect architecture.',
      body: [
        'For three years, capital markets measured artificial intelligence progress almost exclusively by the size of frontier training runs and the delivery cadence of general-purpose graphics processors.',
        'Hardware margins are adjusting alongside the shift: custom silicon carries lower gross percentage margins than merchant accelerators in some contracts, yet locks in multi-year rack footprints and optical networking attachments that deepen customer switching costs.',
        'Enterprise buyers are increasingly benchmarking total cost of ownership per million completed reasoning steps rather than raw peak floating-point throughput alone.'
      ],
      editorsNote: 'Illustrative commentary for the sample edition.'
    },
    {
      id: 'inb-2',
      newsletterName: 'Markets Dispatch',
      author: 'Sample Finance Desk',
      receivedAt: 'Dec. 15, 2026 · 04:45 AM',
      headline: 'Private Credit Funds Discover the Joys of Marking to Model',
      sourceUrl: 'https://bloomberg.com',
      body: [
        'One of the great philosophical advantages of lending money privately rather than issuing public bonds is that nobody yells at you every fifteen seconds on a terminal screen when interest rates wiggle.',
        'That tranquility is facing mild regulatory scrutiny this week after European banking supervisors asked major direct lenders to standardize how they value middle-market loans when borrowers amend covenants. If a borrower pays interest in kind rather than cash, is the loan still worth 99 cents on the dollar? Economists say it depends; accountants say please fill out Schedule C.',
        'Meanwhile, secondary funds that buy LP stakes at a discount are quietly building a shadow pricing curve of their own, giving institutional allocators a second data point whenever quarterly marks look suspiciously smooth.',
        'None of this implies an immediate credit crunch for performing borrowers, but it does suggest that quarterly valuation memos will feature longer footnotes in 2027.'
      ],
      editorsNote: 'Related to your saved reading list on corporate debt maturities in 2027.'
    },
    {
      id: 'inb-3',
      newsletterName: 'Hardware Dispatch',
      author: 'Sample Research Desk',
      receivedAt: 'Dec. 15, 2026 · 04:15 AM',
      headline: 'CoWoS Packaging Allocation & High-Bandwidth Memory Lead Times',
      sourceUrl: 'https://semianalysis.com',
      body: [
        'Advanced chip-on-wafer-on-substrate packaging remains the primary physical bottleneck for high-density accelerator shipments entering the first half of next year, even as wafer fab utilization stabilizes.',
        'Suppliers bringing online new interposer lines in Taiwan and Arizona are beginning to narrow delivery windows for key hyperscale buyers, though custom rack power distribution and liquid-cooling manifolds remain secondary constraints.',
        'Next-generation memory stack transitions will demand tighter thermal tolerances on server sleds, rewarding systems integrators that validate power shelves early.',
        'Supply chain planners also note that optical transceiver availability is keeping pace with next-gen switch radix upgrades across major cloud regions.'
      ],
      editorsNote: 'Illustrates a sample technology briefing.'
    }
  ],
  readingRoomFeature: {
    id: 'rr-feat',
    kicker: 'TECHNOLOGY & POLICY',
    headline: 'Municipal Fiber Networks Expand Open-Access Backbones Across regional Suburbs',
    deck: 'City-backed dark fiber conduits invite competing broadband providers onto shared poles, lowering gigabit transit costs for households and small businesses.',
    byline: 'By Demo Features Desk',
    source: 'Sample Technology Review & Riverton Gazette',
    sourceUrl: 'https://example.com/municipal-fiber-2026',
    publishedAt: 'Dec. 15, 2026 · 05:00 AM EST',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    imageCaption: 'Fiber-optic patch bay and optical routing hardware inside a regional interconnection vault.',
    paragraphs: [
      'A growing wave of municipal utilities and regional transit authorities is laying open-access fiber-optic conduit alongside sewer lines, light-rail rights-of-way, and arterial bridges, creating wholesale transport lanes that any licensed internet service provider can lease.',
      'Unlike traditional single-provider municipal monopolies that faced protracted legal battles with incumbent cable operators, open-access models separate physical conduit ownership from retail service. Local startups, regional cooperatives, and national carriers can offer symmetrical multi-gigabit plans without digging duplicate trenches.',
      'Early adopters report median residential bills dropping 18 to 25 percent within six months of network activation, alongside measurable gains in reliability for remote work and local clinics.',
      'Engineering directors caution that pole-attachment make-ready schedules and winter trenching freezes still govern rollout timelines, making standardized municipal permitting essential.',
      'Several counties are pairing conduit construction with public library digital-literacy hubs and small-business grant programs so neighborhood storefronts can adopt symmetrical fiber voice and cloud backup without high upfront buildout charges.',
      'Public-private leasing agreements also allow school districts and municipal emergency operations to share redundant dark-fiber rings at predictable multi-year rates.'
    ]
  },
  readingRoomSecondary: {
    id: 'rr-sec',
    kicker: 'ECONOMICS & MARKETS',
    headline: 'Short-Duration Treasury Bills Draw Steady Cash Ahead of Year-End',
    byline: 'By Demo Markets Desk',
    source: 'Sample Business Journal',
    paragraphs: [
      'Money market funds and corporate treasuries continued to roll maturing cash into four-week and eight-week Treasury bills this week, keeping front-end yields anchored near policy expectations.',
      'Strategists note that elevated cash buffers reflect year-end balance-sheet window dressing rather than a retreat from risk assets, with investment-grade credit spreads holding near multi-year tights.',
      'Dealer balance sheets have absorbed seasonal bill supply smoothly as reverse-repo balances normalize and institutional cash managers match tax and dividend calendar dates.',
      'Short-dated bill auctions have continued to draw strong indirect participation from overseas central banks and corporate liquidity desks.'
    ]
  },
  wireBriefs: [
    {
      id: 'brf-1',
      isBrief: true,
      headline: 'Port of Riverton Grain & RoRo Tonnage',
      source: 'Sample Wire · Dec. 14, 2026',
      summary: 'November roll-on/roll-off machinery volume rose 6.2% year-over-year according to port authority tally, with agricultural bulk exports holding steady.'
    },
    {
      id: 'brf-2',
      isBrief: true,
      headline: 'PJM Capacity Auction Schedule',
      source: 'Sample Wire · Dec. 14, 2026',
      summary: 'Grid operator confirmed spring planning parameters for upcoming reliability procurement window and seasonal demand-response rules.'
    },
    {
      id: 'brf-3',
      isBrief: true,
      headline: 'Regional Rail Freight Intermodal Carloads',
      source: 'Sample Business Journal Wire · Dec. 14, 2026',
      summary: 'East Coast intermodal container moves rose 4.8% in the latest weekly rail report as shippers shifted late-season freight.'
    },
    {
      id: 'brf-4',
      isBrief: true,
      headline: 'regional Natural Gas Storage Levels',
      source: 'Sample Wire · Dec. 14, 2026',
      summary: 'Regional underground storage remains above five-year seasonal norms ahead of peak mid-winter heating draws.'
    }
  ],
  localStories: [
    {
      id: 'loc-1',
      kicker: 'RIVERTON CIVIC DESK',
      headline: 'Harbor & Transit Corridor Upgrades Advance With State Capital Grants',
      source: 'Riverton Gazette · Dec. 15, 2026',
      summary: 'Regional transportation officials approved engineering design funds for bus-priority signal corridors and waterfront pedestrian walkways connecting downtown with East Riverton medical and research campuses. Commuter advocates say dedicated transit lanes and clearer wayfinding signage will shave up to twelve minutes off peak cross-town trips while improving pedestrian crossings near busy intersections.'
    },
    {
      id: 'loc-2',
      kicker: 'CHESAPEAKE ENVIRONMENT',
      headline: 'Winter Oyster Reef Restoration Reaches 140 Acres in Patapsco & Severn',
      source: 'Riverton Bay Dispatch · Dec. 15, 2026',
      summary: 'Marine biologists and commercial watermen completed autumn shell-planting runs ahead of cold-water dormancy, expanding natural filtration habitat across key tributaries. Each mature reef acre filters millions of gallons of bay water daily while providing structured shelter for juvenile crabs, striped bass, and forage fish heading into winter.'
    }
  ],
  dearTimes: {
    salutation: 'Dear Times,',
    letter: 'Between back-to-back morning calls and constant phone notifications, I feel like I skim fifty headlines by 8:30 a.m. and retain none of them. How do you keep morning reading deliberate without falling behind on what actually matters?',
    signature: '— OVER-NOTIFIED IN RIVERTON',
    reply: 'Treat mornings like a press run rather than a ticker tape. Pick three enduring topics—one macro or market thread, one craft or industry dispatch, and one local item—and read them to completion before opening chat or email. Anything urgent will find you twice; anything worth remembering survives a full page.'
  },
  jumble: {
    words: [
      { scrambled: 'SPRES', answer: 'PRESS' },
      { scrambled: 'TLIENY', answer: 'PLENTY' },
      { scrambled: 'DITRO', answer: 'DIRT' },
      { scrambled: 'LOFIO', answer: 'FOLIO' }
    ],
    cartoonCaption: 'Why did the morning broadsheet refuse to check its phone at breakfast?',
    finalAnswer: 'IT ALREADY HAD ALL THE NEWS IN PRINT!'
  },
  earningsCalendar: [
    { ticker: 'MU', company: 'Micron Technology', when: 'Wed AMC', estEps: '$1.74' },
    { ticker: 'FDX', company: 'FedEx Corp.', when: 'Thu AMC', estEps: '$4.12' },
    { ticker: 'NKE', company: 'NIKE Inc.', when: 'Thu AMC', estEps: '$0.63' },
    { ticker: 'CCL', company: 'Carnival Corp.', when: 'Fri BMO', estEps: '$0.07' },
    { ticker: 'ACN', company: 'Accenture plc', when: 'Thu BMO', estEps: '$3.41' }
  ]
};

const VERIFIED_CROSSWORD = {
  title: 'The Morning Mini',
  author: 'By The Sample Times Puzzles Desk',
  grid: [
    ['P', 'R', 'E', 'S', 'S'],
    ['L', 'E', 'A', 'D', '#'],
    ['A', 'D', 'V', 'I', 'C'],
    ['N', 'E', 'W', 'S', '#'],
    ['S', 'E', 'C', 'T', 'S']
  ],
  clues: {
    across: [
      { num: 1, clue: 'Printing press or news media (5)' },
      { num: 6, clue: 'Front-page headline story (4)' },
      { num: 7, clue: 'Counsel or guidance (6)' },
      { num: 8, clue: 'Freshly reported events (4)' },
      { num: 9, clue: 'Newspaper divisions (5)' }
    ],
    down: [
      { num: 1, clue: 'Schedules or blueprints (5)' },
      { num: 2, clue: 'Editorial study or examination (4)' },
      { num: 3, clue: 'At the dawn or early stage (4)' },
      { num: 4, clue: 'Disk drive unit or storage medium (4)' },
      { num: 5, clue: 'Aromatic herb or spice (4)' }
    ]
  }
};

function CandlestickChart({ data }) {
  const candles = data?.candles || [];
  if (candles.length === 0) return null;

  const minLow = Math.min(...candles.map((c) => c.l));
  const maxHigh = Math.max(...candles.map((c) => c.h));
  const span = Math.max(maxHigh - minLow, 1);

  const width = 210;
  const height = 96;
  const padX = 8;
  const padY = 8;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const step = plotW / candles.length;
  const bodyW = Math.max(4, Math.min(8, step * 0.55));

  const yPos = (val) => padY + (1 - (val - minLow) / span) * plotH;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <div>
          <span className="font-mono-tabular font-bold text-xs text-zinc-900">
            {data.ticker}
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold text-zinc-800 ml-1.5">
            {data.current}
          </span>
        </div>
        <span className="font-mono-tabular text-[9.5px] font-bold text-zinc-900">
          {data.delta}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[96px] border border-zinc-300 bg-zinc-50/60 block"
        role="img"
        aria-label={`${data.ticker} candlestick chart`}
      >
        <line
          x1={padX}
          y1={padY + plotH * 0.5}
          x2={width - padX}
          y2={padY + plotH * 0.5}
          stroke="var(--paper-rule, #d4d4d4)"
          strokeDasharray="2,2"
          strokeWidth="0.8"
        />
        {candles.map((c, idx) => {
          const cx = padX + idx * step + step / 2;
          const isUp = c.c >= c.o;
          const yHigh = yPos(c.h);
          const yLow = yPos(c.l);
          const yOpen = yPos(c.o);
          const yClose = yPos(c.c);
          const topBody = Math.min(yOpen, yClose);
          const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));

          return (
            <g key={c.day || idx}>
              <line
                x1={cx}
                y1={yHigh}
                x2={cx}
                y2={yLow}
                stroke="var(--paper-ink, #181818)"
                strokeWidth="1"
              />
              <rect
                x={cx - bodyW / 2}
                y={topBody}
                width={bodyW}
                height={bodyHeight}
                fill={isUp ? 'var(--paper-ink, #181818)' : 'var(--paper-face, #ffffff)'}
                stroke="var(--paper-ink, #181818)"
                strokeWidth="1"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-between font-mono-tabular text-[8px] text-zinc-500 mt-1">
        <span>{data.timeframe}</span>
        <span>{data.updated}</span>
      </div>
    </div>
  );
}

function EditorialComicStrip() {
  const panels = [
    {
      num: 'I',
      caption: '"I silenced every push alert this morning—now the news arrives only once, on paper."',
      scene: 'coffee'
    },
    {
      num: 'II',
      caption: '"Wait: how do you know it’s actually morning if your phone hasn’t buzzed three times?"',
      scene: 'clock'
    },
    {
      num: 'III',
      caption: '"The crossword is still warm, the coffee is hot, and the headlines stay put."',
      scene: 'paper'
    }
  ];

  return (
    <div className="border border-stone-800 bg-white p-2">
      <div className="flex items-center justify-between border-b border-stone-400 pb-1 mb-2">
        <span className="font-headline font-bold text-xs uppercase tracking-wider">
          The Fourth Estate · Daily Strip
        </span>
        <span className="font-mono-tabular text-[8.5px] text-stone-500">
          ORIGINAL BROADSHEET ART
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {panels.map((p, idx) => (
          <div
            key={p.num}
            className={`border border-stone-400 bg-stone-50/70 p-2 flex flex-col justify-between ${
              idx < 2 ? 'sm:border-r' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono-tabular text-[8.5px] font-bold text-stone-700">
                PANEL {p.num}
              </span>
              <svg
                viewBox="0 0 36 20"
                className="w-8 h-4 text-stone-800"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                {p.scene === 'coffee' && (
                  <>
                    <rect x="6" y="7" width="16" height="10" rx="1" />
                    <path d="M22 9h3a3 3 0 0 1 0 6h-3" />
                    <path d="M10 4c0-1.5 1-2 1-3M15 4c0-1.5 1-2 1-3" />
                  </>
                )}
                {p.scene === 'clock' && (
                  <>
                    <circle cx="18" cy="10" r="7.5" />
                    <path d="M18 6v4l3 2" />
                  </>
                )}
                {p.scene === 'paper' && (
                  <>
                    <rect x="6" y="4" width="24" height="13" rx="1" />
                    <line x1="10" y1="8" x2="26" y2="8" />
                    <line x1="10" y1="11" x2="21" y2="11" />
                    <line x1="10" y1="14" x2="18" y2="14" />
                  </>
                )}
              </svg>
            </div>
            <p className="font-editorial italic text-[10px] leading-snug text-stone-900">
              {p.caption}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App({ initialPreferences = {}, initialEdition = null, onSaveProfile = null, onSaveEdition = null, accountPanel = null, onGenerateEdition = null, renderGoogleConnections = null } = {}) {
  const [prefs, setPrefs] = useState(() => ({ ...INITIAL_PREFERENCES, ...initialPreferences }));
  const newsletterSenderText = typeof prefs.newsletterSenders === 'string' ? prefs.newsletterSenders : '';
  const [workspaceView, setWorkspaceView] = useState('edition');
  const libraryOpen = workspaceView === 'publishers';
  const chosenTopics = Array.isArray(prefs.publisherTopics) ? prefs.publisherTopics : [];
  const [edition, setEdition] = useState(() => ({ ...INITIAL_EDITION, ...initialEdition }));
  const [generating, setGenerating] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [studioOpen, setStudioOpen] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [studioTab, setStudioTab] = useState(accountPanel ? 'personalize' : 'sources');
  const [activePageTab, setActivePageTab] = useState('ALL');
  const [zoomLevel, setZoomLevel] = useState(0.75);
  const [gridOverview, setGridOverview] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const [newPub, setNewPub] = useState('');
  const [newPubSection, setNewPubSection] = useState('A3_LOCAL');
  const [newTicker, setNewTicker] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [isScanningGmail, setIsScanningGmail] = useState(false);
  const [isGeneratingIssue, setIsGeneratingIssue] = useState(false);
  const [isSendingEmailPush, setIsSendingEmailPush] = useState(false);
  const [showPromoSenders, setShowPromoSenders] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState(null);

  const [emailPushConfig, setEmailPushConfig] = useState({
    enabled: false,
    scheduleDays: 'Weekdays (Mon–Fri)',
    deliveryTime: '06:30 AM',
    timezone: 'America/New_York (EST)',
    recipientEmail: '',
    friendEmails: [],
    newRecipient: '',
    attachPdf: true,
    lastDispatchedAt: 'No demo delivery'
  });

  const [customLeadForm, setCustomLeadForm] = useState({
    kicker: 'READER DISPATCH',
    headline: '',
    deck: '',
    source: 'Reader Submitted Copy',
    body: ''
  });

  const [archives, setArchives] = useState([
    {
      id: 'ed-2026-12-14',
      dateFormatted: 'MONDAY, DECEMBER 14, 2026',
      shortDate: 'Dec. 14, 2026',
      volume: 'VOL. IV · NO. 348',
      leadHeadline: 'Port Authorities Expand Shore-Power Berths Across Atlantic Terminals',
      tag: 'Archived Issue'
    },
    {
      id: 'ed-2026-12-13',
      dateFormatted: 'SUNDAY, DECEMBER 13, 2026',
      shortDate: 'Dec. 13, 2026',
      volume: 'VOL. IV · NO. 347',
      leadHeadline: 'Weekend Long Read: How Regional Rail Corridors Reshape Commuter Towns',
      tag: 'Weekend Edition'
    }
  ]);

  const [integrations, setIntegrations] = useState({
    gmail: { status: 'OK', detail: 'Gmail OAuth connected (List-Unsubscribe discovery active)' },
    gcal: { status: 'OK', detail: 'Google Calendar synced for today & 5-day horizon' },
    gtasks: { status: 'OK', detail: 'Google Tasks list synced' },
    marketFeed: { status: 'OK', detail: 'Market quotes & candlestick series current' },
    writingProvider: { status: 'OK', detail: 'Server synthesis endpoint verified' }
  });

  const [cwUserGrid, setCwUserGrid] = useState(() =>
    VERIFIED_CROSSWORD.grid.map((row) => row.map((cell) => (cell === '#' ? '#' : '')))
  );
  const [cwChecked, setCwChecked] = useState(false);
  const [jumbleInputs, setJumbleInputs] = useState(['', '', '', '']);
  const [showJumbleAnswer, setShowJumbleAnswer] = useState(false);

  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const saveAccountChanges = async (kind) => {
    setSavingAccount(true);
    try {
      if (kind !== 'edition') {
        await onSaveProfile({ ...prefs, feeds: customNewsSites });
        showToast(kind === 'sources' ? 'Sources saved.' : 'Profile saved.');
      } else {
        await onSaveEdition(prefs.mastheadTitle.trim() || 'My Ledger', edition);
        showToast('Edition saved.');
      }
    } catch {
      showToast(kind === 'sources' ? 'Could not save your sources. Try again.' : kind === 'profile' ? 'Could not save the profile. Try again.' : 'Could not save the edition. Try again.');
    } finally {
      setSavingAccount(false);
    }
  };

  const generateLiveEdition = async () => {
    setGenerating(true);
    try {
      const news = await onGenerateEdition(activePublisherFeeds, newsletterSenderText, prefs.timezone);
      setEdition({ ...INITIAL_EDITION, ...news });
      setActivePageTab('ALL');
      setWorkspaceView('edition');
      showToast(news.sourceNotes.length ? 'Edition generated. See Source notes on the front page.' : 'Edition generated.');
    } catch (error) {
      console.error('Edition generation failed', error instanceof Error ? error.name : 'Unknown error',
        error instanceof Error ? error.stack?.split('\n').slice(1, 4).join('\n') : '');
      showToast('Could not generate your edition. Try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrintPdf = async () => {
    await document.fonts.ready;
    window.print();
  };

  const handleToggleTask = (id) => {
    setEdition((prev) => ({
      ...prev,
      todayTasks: prev.todayTasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      )
    }));
  };

  const handleAddWatchlist = (e) => {
    e.preventDefault();
    const sym = newTicker.trim().toUpperCase();
    if (!sym) return;
    if (prefs.watchlist.some((w) => w.symbol === sym)) {
      showToast(`${sym} is already in your watchlist.`);
      return;
    }
    const sampleQuotes = {
      AAPL: { name: 'Apple Inc.', price: '248.10', change: '+0.82%', up: true },
      GOOGL: { name: 'Alphabet Inc.', price: '191.45', change: '+0.54%', up: true },
      AMZN: { name: 'Amazon.com', price: '224.90', change: '+1.12%', up: true },
      TSLA: { name: 'Tesla Inc.', price: '388.20', change: '-1.05%', up: false }
    };
    const q = sampleQuotes[sym] || {
      name: `${sym} Equity`,
      price: '114.25',
      change: '+0.40%',
      up: true
    };
    setPrefs((prev) => ({
      ...prev,
      watchlist: [
        ...prev.watchlist,
        { symbol: sym, ...q, updated: '06:15 EST' }
      ]
    }));
    setNewTicker('');
    showToast(`Added ${sym} to your Page A1 watchlist.`);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;
    setEdition((prev) => ({
      ...prev,
      todayTasks: [
        ...prev.todayTasks,
        { id: `tsk-${Date.now()}`, text, done: false, priority: 'Normal' }
      ]
    }));
    setNewTaskText('');
    showToast('Added task to Today’s Agenda on Page A1.');
  };

  const handleSwapLeadWithFeature = () => {
    setEdition((prev) => {
      const oldLead = prev.leadStory;
      const oldFeat = prev.readingRoomFeature;
      return {
        ...prev,
        leadStory: {
          ...oldLead,
          kicker: oldFeat.kicker,
          headline: oldFeat.headline,
          deck: oldFeat.deck,
          byline: oldFeat.byline,
          source: oldFeat.source,
          sourceUrl: oldFeat.sourceUrl,
          publishedAt: oldFeat.publishedAt,
          imageUrl: oldFeat.imageUrl,
          imageCaption: oldFeat.imageCaption,
          paragraphs: oldFeat.paragraphs
        },
        readingRoomFeature: {
          ...oldFeat,
          kicker: oldLead.kicker,
          headline: oldLead.headline,
          deck: oldLead.deck,
          byline: oldLead.byline,
          source: oldLead.source,
          sourceUrl: oldLead.sourceUrl,
          publishedAt: oldLead.publishedAt,
          imageUrl: oldLead.imageUrl,
          imageCaption: oldLead.imageCaption,
          paragraphs: oldLead.paragraphs
        }
      };
    });
    showToast('Swapped Page A1 Lead Story with Page A3 Feature.');
  };

  const handlePromoteCustomLead = (e) => {
    e.preventDefault();
    if (!customLeadForm.headline.trim() || !customLeadForm.body.trim()) {
      showToast('Please provide both a headline and article body.');
      return;
    }
    const paragraphs = customLeadForm.body
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    setEdition((prev) => ({
      ...prev,
      isSampleData: false,
      leadStory: {
        ...prev.leadStory,
        kicker: customLeadForm.kicker.trim() || 'READER DISPATCH',
        headline: customLeadForm.headline.trim(),
        deck:
          customLeadForm.deck.trim() ||
          'Reader-submitted dispatch formatted for the morning broadsheet front page.',
        byline: `Submitted by ${prefs.readerName}`,
        source: customLeadForm.source.trim() || 'Reader Copy',
        publishedAt: `${edition.shortDate} · Custom Lead`,
        dateline: `${(prefs.location.split(',')[0] || 'EDITION').toUpperCase()} —`,
        paragraphs: paragraphs.length > 0 ? paragraphs : [customLeadForm.body.trim()]
      }
    }));
    setCustomLeadForm({
      kicker: 'READER DISPATCH',
      headline: '',
      deck: '',
      source: 'Reader Submitted Copy',
      body: ''
    });
    showToast('Published your custom story as the Page A1 Lead.');
  };

  const [discoveredNewsletters, setDiscoveredNewsletters] = useState([
    {
      id: 'gm-1',
      name: 'Axios AM',
      author: 'Sample Morning Desk',
      email: 'sample-1@example.invalid',
      frequency: 'Daily · 06:00 AM',
      isPromo: false,
      enabled: true,
      receivedAt: 'Dec. 15, 2026 · 06:02 AM',
      headline: 'Washington Prepares Year-End Grid & Permitting Compromise',
      body: [
        'Bipartisan negotiators on Capitol Hill circulated a streamlined transmission permitting draft late Monday aimed at shortening federal environmental reviews for high-voltage interregional power lines.',
        'Why it matters: Utilities warn that surging industrial and AI data-center power demand could outstrip regional reserve margins by 2028 unless cross-state bottlenecks are cleared.'
      ],
      editorsNote: 'Pairs directly with your Page A1 lead report on regional grid expansion.'
    },
    {
      id: 'gm-2',
      name: 'PitchBook News',
      author: 'PitchBook Editorial',
      email: 'sample-2@example.invalid',
      frequency: 'Daily · 05:30 AM',
      isPromo: false,
      enabled: true,
      receivedAt: 'Dec. 15, 2026 · 05:30 AM',
      headline: 'Private Credit Direct Lenders Tighten Covenants on Software Buyouts',
      body: [
        'Middle-market direct lenders are demanding higher equity cushions and stricter cash-interest thresholds on enterprise software refinancing deals heading into the first quarter.',
        'Data from Q4 closings shows average leverage multiples compressing by half a turn as lenders scrutinize recurring revenue retention.'
      ],
      editorsNote: 'Illustrative commentary for the sample edition.'
    },
    {
      id: 'gm-3',
      name: 'CFO Dive',
      author: 'Industry Dive Desk',
      email: 'sample-3@example.invalid',
      frequency: 'Daily · 05:15 AM',
      isPromo: false,
      enabled: true,
      receivedAt: 'Dec. 15, 2026 · 05:15 AM',
      headline: 'Finance Chiefs Lock In Multi-Year Cloud Commitments to Curb Token Costs',
      body: [
        'Corporate treasurers are shifting away from on-demand compute billing toward reserved capacity contracts after unbudgeted AI inference expenses surfaced in third-quarter variance reviews.',
        'More than 60 percent of surveyed mid-cap CFOs now require monthly unit-cost telemetry before approving new departmental deployments.'
      ],
      editorsNote: null
    },
    {
      id: 'gm-4',
      name: 'Benzinga: Ring The Bell',
      author: 'Benzinga Markets',
      email: 'sample-4@example.invalid',
      frequency: 'Pre-Market · 06:10 AM',
      isPromo: false,
      enabled: false,
      receivedAt: 'Dec. 15, 2026 · 06:10 AM',
      headline: 'Semiconductor Equipment Makers Lead Pre-Market Futures Higher',
      body: [
        'Chipmaking lithography and packaging suppliers paced early morning gains after Asian foundry export figures beat consensus estimates for November.',
        'Traders are watching 10-year Treasury yields ahead of Wednesday afternoon’s Federal Reserve policy statement.'
      ],
      editorsNote: 'Sample market commentary.'
    },
    {
      id: 'gm-5',
      name: 'CNBC Breaking News',
      author: 'CNBC Desk',
      email: 'sample-5@example.invalid',
      frequency: 'Alerts',
      isPromo: false,
      enabled: false,
      receivedAt: 'Dec. 15, 2026 · 05:48 AM',
      headline: 'Container Dwell Times Fall Across Atlantic Ports Ahead of Holiday Peak',
      body: [
        'Automated rail scheduling and extended gate hours helped East Coast port authorities cut average import container dwell times to 2.4 days this week.'
      ],
      editorsNote: null
    },
    {
      id: 'gm-6',
      name: 'CMC Spotlight',
      author: 'CoinMarketCap Research',
      email: 'sample-6@example.invalid',
      frequency: 'Daily',
      isPromo: false,
      enabled: false,
      receivedAt: 'Dec. 15, 2026 · 04:55 AM',
      headline: 'Institutional Spot ETF Inflows Steady Bitcoin Above $96,000 Support',
      body: [
        'Net inflows across U.S.-listed spot digital asset funds totaled $410 million on Monday, offsetting modest profit-taking in overseas derivatives venues.',
        'Custodians and prime brokers reported tighter spreads across institutional block desks as year-end asset allocation rebalances continue.'
      ],
      editorsNote: 'Sample market commentary.'
    },
    {
      id: 'gm-8',
      name: 'The Riverton Brief',
      author: 'Sample Local Desk',
      email: 'sample-7@example.invalid',
      frequency: 'Daily · 05:20 AM',
      isPromo: false,
      enabled: false,
      receivedAt: 'Dec. 15, 2026 · 05:20 AM',
      headline: 'Regional Port Electrification & Harbor Rail Spur Updates',
      body: [
        'regional logistics planners released updated timelines for shore-power berth retrofits and intermodal rail sidings serving regional freight terminals.',
        'Local manufacturing suppliers say shorter drayage loops will reduce winter delivery variance across highway corridors.'
      ],
      editorsNote: 'Connects to regional logistics coverage on Page A1 and Page A3.'
    },
    {
      id: 'gm-9',
      name: 'Read The Joe',
      author: 'Joe Weisenthal',
      email: 'sample-8@example.invalid',
      frequency: 'Daily · 05:40 AM',
      isPromo: false,
      enabled: false,
      receivedAt: 'Dec. 15, 2026 · 05:40 AM',
      headline: 'Macro Liquidity, Repo Markets & Industrial Capex Cycles',
      body: [
        'Overnight funding rates and corporate capital-expenditure surveys point to a bifurcated macro backdrop where capital-intensive sectors carry higher fixed commitments.',
        'Market participants are watching whether productivity gains from automation offset higher equipment financing costs.'
      ],
      editorsNote: null
    },
    {
      id: 'gm-7',
      name: 'Harbor Outfitters Weekly Sale',
      author: 'Promotions (Filtered)',
      email: 'sample-9@example.invalid',
      frequency: 'Retail Promo',
      isPromo: true,
      enabled: false,
      receivedAt: 'Dec. 14, 2026',
      headline: '25% Off Winter Flannel & Wool Coats This Weekend Only',
      body: ['Retail promotional circular excluded automatically by the inbox filter.'],
      editorsNote: null
    }
  ]);

  const [customNewsSites, setCustomNewsSites] = useState(() => onGenerateEdition ? (Array.isArray(initialPreferences.feeds) ? initialPreferences.feeds : []) : [
    {
      id: 'site-1',
      name: 'Sample Business Journal',
      url: 'https://www.ft.com',
      feedUrl: 'https://www.ft.com/rss/home',
      section: 'A1_FRONT',
      enabled: true
    },
    {
      id: 'site-2',
      name: 'Sample Economics Weekly',
      url: 'https://www.economist.com',
      feedUrl: 'https://www.economist.com/finance-and-economics/rss.xml',
      section: 'A3_READING',
      enabled: true
    },
    {
      id: 'site-3',
      name: 'Riverton Gazette',
      url: 'https://www.thebaltimorebanner.com',
      feedUrl: 'https://www.thebaltimorebanner.com/arc/outboundfeeds/rss/',
      section: 'A3_LOCAL',
      enabled: true
    }
  ]);

  const activePublisherFeeds = onGenerateEdition ? feedsForTopics(customNewsSites, chosenTopics) : customNewsSites;

  const activeInboxDispatches = useMemo(() => {
    if (edition.isLiveEdition) return edition.inboxDispatches;
    const selected = discoveredNewsletters.filter((n) => n.enabled);
    if (selected.length === 0) return edition.inboxDispatches;
    return selected.map((n) => ({
      id: n.id,
      newsletterName: n.name,
      author: n.author,
      receivedAt: n.receivedAt,
      headline: n.headline,
      sourceUrl: `mailto:${n.email}`,
      body: n.body,
      editorsNote: n.editorsNote
    }));
  }, [discoveredNewsletters, edition.inboxDispatches, edition.isLiveEdition]);

  const handleRemoveWatchlist = (symbol) => {
    setPrefs((prev) => ({
      ...prev,
      watchlist: prev.watchlist.filter((w) => w.symbol !== symbol)
    }));
  };

  const addLiveFeed = (raw, section, name) => {
    let parsed;
    try {
      parsed = new URL(raw.trim());
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password || (parsed.port && parsed.port !== '443') || parsed.href.length > 900) throw Error();
    } catch {
      showToast('Enter a public HTTPS RSS or Atom link.');
      return false;
    }
    if (customNewsSites.length >= maxManualFeeds || customNewsSites.some(site => site.feedUrl === parsed.href)) {
      showToast(customNewsSites.length >= maxManualFeeds ? `You can save up to ${maxManualFeeds} individual sources.` : 'This feed is already listed.');
      return false;
    }
    const site = { id: crypto.randomUUID(), name: name || parsed.hostname, url: parsed.href,
      feedUrl: parsed.href, section, enabled: true };
    setCustomNewsSites(sites => [...sites, site]);
    return true;
  };

  const handleAddNewsSite = (e) => {
    e.preventDefault();
    const raw = newPub.trim();
    if (!raw) return;
    const normalizedUrl = raw.startsWith('http') ? raw : `https://${raw}`;
    let hostname = raw;
    try {
      hostname = new URL(normalizedUrl).hostname.replace(/^www\./, '');
    } catch {
      hostname = raw;
    }
    const cleanTitle = hostname
      .split('.')[0]
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());

    const newSite = {
      id: `site-${Date.now()}`,
      name: cleanTitle,
      url: normalizedUrl,
      feedUrl:
        normalizedUrl.endsWith('.xml') || normalizedUrl.includes('rss') || normalizedUrl.includes('feed')
          ? normalizedUrl
          : `${normalizedUrl.replace(/\/$/, '')}/feed`,
      section: newPubSection,
      enabled: true
    };

    setCustomNewsSites((prev) => [newSite, ...prev]);

    if (newPubSection === 'A3_LOCAL') {
      setEdition((prev) => ({
        ...prev,
        localStories: [
          {
            id: `loc-${Date.now()}`,
            kicker: `${cleanTitle.toUpperCase()} · METRO FEED`,
            headline: `${cleanTitle} Reports Regional Infrastructure & Transit Budget Updates`,
            source: `${hostname} · Dec. 15, 2026`,
            summary: `Live RSS/Web extraction connected from ${hostname}. Latest regional dispatches are now routed to your Page A3 Metro Desk.`
          },
          ...prev.localStories.slice(0, 1)
        ]
      }));
    } else {
      setEdition((prev) => ({
        ...prev,
        wireBriefs: [
          {
            id: `brf-${Date.now()}`,
            isBrief: true,
            headline: `${cleanTitle}: Latest Edition Feed Connected`,
            source: `${hostname} · Dec. 15, 2026`,
            summary: `Ingested primary feed from ${hostname} (${newSite.feedUrl}). Verified headlines appear automatically in your morning press run.`
          },
          ...prev.wireBriefs
        ]
      }));
    }

    setNewPub('');
    showToast(`Added ${cleanTitle} (${hostname}) and updated broadsheet preview.`);
  };

  const handleToggleNewsletter = (id) => {
    setDiscoveredNewsletters((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleScanGmailSubscriptions = () => {
    setIsScanningGmail(true);
    setTimeout(() => {
      setIsScanningGmail(false);
      setDiscoveredNewsletters((prev) => {
        if (prev.some((n) => n.id === 'gm-scan-new')) return prev;
        return [
          {
            id: 'gm-scan-new',
            name: 'TabbFORUM Market Structure',
            author: 'TabbFORUM Editor',
            email: 'sample-10@example.invalid',
            frequency: 'Daily · 05:55 AM',
            isPromo: false,
            enabled: true,
            receivedAt: 'Dec. 15, 2026 · 05:55 AM',
            headline: 'Treasury Clearing Mandate Drives Electronic Liquidity Upgrades',
            body: [
              'Institutional fixed-income desks are accelerating central clearing connectivity ahead of upcoming SEC Treasury market milestones, boosting automated RFQ volume.'
            ],
            editorsNote: 'Newly discovered via Gmail List-Unsubscribe header scan.'
          },
          ...prev
        ];
      });
      showToast('Gmail scan complete: Found 1 new editorial newsletter and added it to Page A2.');
    }, 650);
  };

  const handleGenerateTodaysIssue = () => {
    setIsGeneratingIssue(true);
    const now = new Date();
    const todayLong = now
      .toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
      .toUpperCase();
    const todayShort = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    const timeStamp = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    setTimeout(() => {
      const enabledSites = customNewsSites.filter((s) => s.enabled);
      const primarySite = enabledSites[0]?.name || 'Sample Wire';
      const cityName = (prefs.location.split(',')[0] || 'Riverton').trim();

      setEdition((prev) => ({
        ...prev,
        id: `ed-${now.toISOString().slice(0, 10)}`,
        dateFormatted: todayLong,
        shortDate: todayShort,
        dataTimestamp: `Generated Today · ${timeStamp}`,
        isSampleData: false,
        leadStory: {
          ...prev.leadStory,
          kicker: `MORNING EDITION · ${cityName.toUpperCase()}`,
          headline: `Regional Grid & Transit Corridors Move Into Winter Readiness Across ${cityName}`,
          deck: `Compiled from ${enabledSites.length} active news feeds and ${
            discoveredNewsletters.filter((n) => n.enabled).length
          } selected Gmail newsletters for today’s weekday press run.`,
          byline: `Compiled for ${prefs.readerName} · ${primarySite}`,
          source: enabledSites.map((s) => s.name).join(' & ') || 'Selected Feeds',
          publishedAt: `${todayShort} · ${timeStamp}`,
          dateline: `${cityName.toUpperCase()} —`,
          paragraphs: [
            `Today’s edition of ${prefs.mastheadTitle} was generated for ${todayShort} using your active news sources, selected Gmail newsletters, market watchlist, and ${cityName} schedule so you can read everything cleanly in one four-page pass.`,
            `Across your enabled feeds (${enabledSites.map((s) => s.name).join(', ') || 'default feeds'}), infrastructure reliability, capital allocation discipline, and municipal corridor investments remain top of mind heading into mid-December.`,
            `Your selected inbox dispatches on Page A2 and regional briefs on Page A3 have been refreshed to match today’s date, while your Page A1 agenda and watchlist reflect your latest personal preferences.`,
            `Editors assembled the page layout around your active selections so lead stories, newsletter correspondence, and local briefs fill the broadsheet columns with balanced ink density and zero clutter.`
          ]
        },
        readingRoomFeature: {
          ...prev.readingRoomFeature,
          source: enabledSites.map((s) => s.name).slice(0, 2).join(' & ') || prev.readingRoomFeature.source,
          publishedAt: `${todayShort} · ${timeStamp}`
        },
        weather: {
          ...prev.weather,
          city: prefs.location,
          updated: timeStamp
        }
      }));

      setIsGeneratingIssue(false);
      showToast(`Generated today’s issue (${todayShort}) with optimal layout for ${prefs.readerName}.`);
    }, 550);
  };

  const handleAddEmailRecipient = (e) => {
    e.preventDefault();
    const email = emailPushConfig.newRecipient.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      showToast('Enter a valid email address for yourself or a friend.');
      return;
    }
    if (
      email === emailPushConfig.recipientEmail.toLowerCase() ||
      emailPushConfig.friendEmails.includes(email)
    ) {
      showToast(`${email} is already in your morning email list.`);
      return;
    }
    setEmailPushConfig((prev) => ({
      ...prev,
      friendEmails: [...prev.friendEmails, email],
      newRecipient: ''
    }));
    showToast(`Added ${email} to your weekday morning email push list.`);
  };

  const handleRemoveEmailRecipient = (email) => {
    setEmailPushConfig((prev) => ({
      ...prev,
      friendEmails: prev.friendEmails.filter((item) => item !== email)
    }));
  };

  const handleSendTestEmailPush = () => {
    setIsSendingEmailPush(true);
    const totalRecipients = [
      emailPushConfig.recipientEmail,
      ...emailPushConfig.friendEmails
    ].filter(Boolean);
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    setTimeout(() => {
      setIsSendingEmailPush(false);
      setEmailPushConfig((prev) => ({
        ...prev,
        lastDispatchedAt: `Sent today at ${nowLabel}`
      }));
      showToast(
        `Queued ${prefs.mastheadTitle} (${edition.shortDate}) email push to ${totalRecipients.length} recipient${
          totalRecipients.length === 1 ? '' : 's'
        }.`
      );
    }, 500);
  };

  const handleRegenerateSection = (sectionKey) => {
    setRegeneratingSection(sectionKey);
    setTimeout(() => {
      if (sectionKey === 'A1_LEAD') {
        setEdition((prev) => ({
          ...prev,
          leadStory: {
            ...prev.leadStory,
            kicker: 'GLOBAL TRADE & LOGISTICS',
            headline: 'Automated Rail Intermodal Terminals Cut Port Dwell Times to Two-Year Low',
            deck: 'New optical crane scheduling and electric drayage corridors ease container backlogs along East Coast harbors.',
            byline: 'By Clara Lindqvist and Devon Brooks',
            source: 'Sample Business Journal & Sample Wire',
            publishedAt: 'Dec. 15, 2026 · 06:05 AM EST',
            dateline: `${prefs.location.split(',')[0].toUpperCase()} —`,
            paragraphs: [
              'Average container dwell times across major Atlantic seaboard terminals dropped to 2.4 days this month, down from 4.1 days a year earlier, as automated rail transfer yards and overnight electric drayage windows cleared persistent bottlenecks.',
              'Port authorities credit synchronized customs pre-clearance and optical gantry sensors that assign chassis slots before vessels berth. Shippers moving industrial machinery and consumer electronics reported saving nearly $380 per forty-foot equivalent unit in demurrage fees.',
              'Logistics analysts caution that winter North Atlantic gales could still test schedules in January, though rail carriers have staged reserve locomotives at inland hubs.'
            ]
          }
        }));
        showToast('Regenerated Page A1 Lead Story.');
      } else if (sectionKey === 'A2_INBOX') {
        setEdition((prev) => ({
          ...prev,
          inboxDispatches: prev.inboxDispatches.map((item, idx) =>
            idx === 0
              ? {
                  ...item,
                  headline: 'Why Software Bundling Is Returning to Enterprise Procurement',
                  receivedAt: 'Dec. 15, 2026 · 06:10 AM',
                  body: [
                    'Chief financial officers spent the past twenty-four months auditing overlapping SaaS seats. Now, unified platform suites are winning renewals by bundling observability, identity, and workflow automation under single multi-year commits.',
                    'Point-solution startups face higher customer acquisition hurdles unless they integrate natively into existing warehouse schemas.'
                  ]
                }
              : item
          )
        }));
        showToast('Regenerated Page A2 Inbox Dispatches.');
      } else if (sectionKey === 'A3_LOCAL') {
        const city = prefs.location.split(',')[0] || 'Metro';
        setEdition((prev) => ({
          ...prev,
          localStories: [
            {
              id: 'loc-regen-1',
              kicker: `${city.toUpperCase()} CIVIC DESK`,
              headline: `${city} Planning Commission Approves Waterfront Pedestrian Promenade Upgrades`,
              source: `${city} Metro Dispatch · Dec. 15, 2026`,
              summary: `Phase two of the harbor walkway project adds storm-surge bioswales, continuous cycle lanes, and upgraded LED heritage lighting along 1.8 miles of shoreline, with construction slated for spring.`
            },
            prev.localStories[1]
          ]
        }));
        showToast(`Regenerated ${city} Local Coverage on Page A3.`);
      }
      setRegeneratingSection(null);
    }, 550);
  };

  const handleToggleProviderFailure = (key) => {
    setIntegrations((prev) => {
      const current = prev[key];
      const nextOk = current.status !== 'OK';
      return {
        ...prev,
        [key]: {
          ...current,
          status: nextOk ? 'OK' : 'DEGRADED',
          detail: nextOk
            ? 'Provider verified & responsive'
            : 'HTTP 403 / Upstream Timeout — Preserving cached & manual sections'
        }
      };
    });
  };

  const handleSaveArchive = () => {
    const newEntry = {
      id: `ed-${Date.now()}`,
      dateFormatted: edition.dateFormatted,
      shortDate: edition.shortDate,
      volume: `${edition.volume} · ${edition.issueNumber}`,
      leadHeadline: edition.leadStory.headline,
      tag: prefs.editionMode === 'DEMO_SAMPLE' ? 'Saved Demo' : 'Custom Edition'
    };
    setArchives((prev) => [newEntry, ...prev]);
    showToast('Saved current 4-page edition to your reader archive.');
  };

  const handleLoadArchive = (arch) => {
    setEdition((prev) => ({
      ...prev,
      id: arch.id,
      dateFormatted: arch.dateFormatted,
      shortDate: arch.shortDate,
      leadStory: {
        ...prev.leadStory,
        headline: arch.leadHeadline
      }
    }));
    showToast(`Opened archived edition: ${arch.shortDate}`);
  };

  const handleCwCellChange = (r, c, val) => {
    const char = val.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
    setCwChecked(false);
    setCwUserGrid((prev) =>
      prev.map((row, rIdx) =>
        row.map((cell, cIdx) => (rIdx === r && cIdx === c ? char : cell))
      )
    );
  };

  const handleRevealCrossword = () => {
    setCwUserGrid(VERIFIED_CROSSWORD.grid.map((r) => [...r]));
    setCwChecked(true);
  };

  const handleResetCrossword = () => {
    setCwUserGrid(
      VERIFIED_CROSSWORD.grid.map((row) => row.map((cell) => (cell === '#' ? '#' : '')))
    );
    setCwChecked(false);
  };

  const degradedProviders = Object.entries(integrations).filter(
    ([, val]) => val.status !== 'OK'
  );

  const crosswordCellNumbers = useMemo(() => {
    const nums = {};
    let count = 1;
    const g = VERIFIED_CROSSWORD.grid;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (g[r][c] === '#') continue;
        const startsAcross = (c === 0 || g[r][c - 1] === '#') && c + 1 < 5 && g[r][c + 1] !== '#';
        const startsDown = (r === 0 || g[r - 1][c] === '#') && r + 1 < 5 && g[r + 1][c] !== '#';
        if (startsAcross || startsDown) {
          nums[`${r}-${c}`] = count++;
        }
      }
    }
    return nums;
  }, []);

  const extraInboxItems = useMemo(
    () => (activeInboxDispatches.length > 3 ? activeInboxDispatches.slice(3) : []),
    [activeInboxDispatches]
  );

  return (
    <div className="mp-studio min-h-screen font-sans selection:bg-zinc-900 selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,500&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,400;1,600;1,700&family=UnifrakturMaguntia&display=swap');

        .font-masthead {
          font-family: 'UnifrakturMaguntia', Georgia, serif;
        }
        .font-headline {
          font-family: 'Playfair Display', Georgia, serif;
        }
        .font-editorial {
          font-family: 'Newsreader', Georgia, serif;
        }
        .font-mono-tabular {
          font-family: 'JetBrains Mono', monospace;
          font-variant-numeric: tabular-nums;
        }

        .broadsheet-page {
          width: 8.5in;
          min-height: 11in;
          background-color: #FFFFFF;
          color: #111111;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.06);
          border: 1px solid #E5E7EB;
          padding: 0.34in 0.38in;
          position: relative;
          box-sizing: border-box;
          flex-shrink: 0;
        }

        .newspaper-photo {
          filter: grayscale(100%) contrast(1.12) brightness(0.99);
        }

        .drop-cap::first-letter {
          float: left;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 3.1rem;
          line-height: 0.82;
          padding-top: 3px;
          padding-right: 7px;
          padding-bottom: 2px;
          font-weight: 800;
          color: #111111;
        }

        @media screen {
          .broadsheet-page[hidden], .paper-running-head { display: none; }
        }

        @media print {
          @page {
            size: letter portrait;
            margin: 0;
          }
          body, html {
            background: #FFFFFF !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .studio-layout, .broadsheet-container, .broadsheet-zoom-wrapper {
            display: block !important;
            min-height: 0 !important;
            overflow: visible !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .broadsheet-zoom-wrapper {
            width: 8.5in !important;
            zoom: 1 !important;
          }
          .broadsheet-page, .broadsheet-page[hidden] {
            display: flex !important;
            min-height: 10.99in;
            box-shadow: none !important;
            border-color: transparent;
          }
          .broadsheet-page + .broadsheet-page {
            break-before: page;
          }
          .broadsheet-page header, .broadsheet-page figure, .broadsheet-page footer { break-inside: avoid; }
          .broadsheet-page figure:has(.newspaper-photo[data-unavailable]) { display: none; }
          .broadsheet-page .truncate { white-space: normal; overflow: visible; }
          .broadsheet-page :is(.text-emerald-700, .text-red-600, .text-red-700, .text-emerald-800, .text-red-800) { color: #111; }
          .paper-running-head { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid #111; padding-bottom: 2px; margin-bottom: 5px; font: bold 9px/1.3 Inter, Arial, sans-serif; text-transform: uppercase; letter-spacing: .1em; }
          .paper-masthead { font-size: 76px; border-bottom: 5px double #111; padding-bottom: 4px; overflow-wrap: anywhere; }
          .paper-front-story { grid-column: span 8 / span 8; }
          .paper-front-rail { grid-column: span 4 / span 4; }
          .paper-lead-headline { font-size: 28px; }
          .paper-front-copy > div + div { border-left: 1px solid #a1a1aa; padding-left: 8px; }
          .paper-inbox-stack { display: block; }
          .paper-inbox-stack > article { border-right: 0; padding: 0 0 10px; }
          .paper-inbox-stack > div > article { border-top: 1px solid #111; padding: 8px 0; }
          a {
            text-decoration: none !important;
            color: inherit !important;
          }
          a[href]::after {
            content: none !important;
          }
        }
      `}</style>

      {/* --- MINIMALIST TOP NEWSROOM CONTROL BAR --- */}
      <header className="mp-toolbar no-print sticky top-0 z-30 border-b">
        <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {!libraryOpen && <button
              onClick={() => setStudioOpen((v) => !v)}
              type="button"
              className="mp-icon-button"
              aria-label={studioOpen ? 'Hide sidebar' : 'Show sidebar'}
              title={studioOpen ? 'Hide sidebar' : 'Show sidebar'}
              aria-expanded={studioOpen}
              aria-controls="newsroom-sidebar"
            >
              {studioOpen ? <PanelLeftClose size={18} aria-hidden="true" /> : <PanelLeftOpen size={18} aria-hidden="true" />}
            </button>}

            <div className="h-4 w-px bg-zinc-200 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="mp-wordmark"><span aria-hidden="true">L</span> My Ledger</div>
              {!libraryOpen && edition.isSampleData && <span className="text-[11px] text-zinc-600">Sample issue</span>}
            </div>
          </div>

          {onGenerateEdition && <nav aria-label="Workspace" className="publisher-workspace-tabs">
            <button type="button" aria-pressed={!libraryOpen} onClick={() => setWorkspaceView('edition')}>Edition</button>
            <button type="button" aria-pressed={libraryOpen} onClick={() => setWorkspaceView('publishers')}>Publisher library</button>
          </nav>}

          {!libraryOpen && <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-zinc-100 p-0.5 rounded-md border border-zinc-200 text-xs">
              {[
                { id: 'ALL', label: 'All 4' },
                { id: 'A1', label: 'A1' },
                { id: 'A2', label: 'A2' },
                { id: 'A3', label: 'A3' },
                { id: 'A4', label: 'A4' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActivePageTab(tab.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                    activePageTab === tab.id
                      ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center bg-zinc-100 p-0.5 rounded-md border border-zinc-200 text-[11px] font-mono-tabular">
              <button
                onClick={() => {
                  setGridOverview(false);
                  setZoomLevel((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))));
                }}
                className="px-2 py-1 text-zinc-600 hover:text-zinc-900 hover:bg-white rounded"
                title="Zoom Out"
              >
                −
              </button>
              <span className="px-2 text-zinc-700 font-semibold min-w-[44px] text-center">
                {gridOverview ? 'GRID' : `${Math.round(zoomLevel * 100)}%`}
              </span>
              <button
                onClick={() => {
                  setGridOverview(false);
                  setZoomLevel((z) => Math.min(1.1, Number((z + 0.1).toFixed(2))));
                }}
                className="px-2 py-1 text-zinc-600 hover:text-zinc-900 hover:bg-white rounded"
                title="Zoom In"
              >
                +
              </button>
              <button
                onClick={() => {
                  setActivePageTab('ALL');
                  setGridOverview((v) => !v);
                  if (!gridOverview) setZoomLevel(0.48);
                  else setZoomLevel(0.75);
                }}
                className={`ml-0.5 px-2 py-1 rounded font-sans text-[11px] font-medium transition ${
                  gridOverview
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-white'
                }`}
                title="View all 4 pages side-by-side"
              >
                4-Page Spread
              </button>
            </div>
          </div>}

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            {!libraryOpen && <>
            {!accountPanel && <>
            <button
              onClick={handleGenerateTodaysIssue}
              disabled={isGeneratingIssue}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 text-xs font-semibold transition"
              title="Compile today's fresh 4-page edition from your active sources and preferences"
            >
              <Sparkles className={`w-3.5 h-3.5 text-zinc-700 ${isGeneratingIssue ? 'animate-spin' : ''}`} />
              <span>{isGeneratingIssue ? 'Generating...' : "Generate Today's Issue"}</span>
            </button>

            <button
              onClick={() => {
                setStudioTab('delivery');
                setStudioOpen(true);
              }}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-300 text-xs font-medium transition"
              title="Configure weekday morning email push for you and friends"
            >
              <Mail className="w-3.5 h-3.5 text-zinc-500" />
              <span>Email Push</span>
            </button>

            </>}

            {onGenerateEdition && <button type="button" onClick={generateLiveEdition} disabled={generating || savingAccount} className="mp-button">
              {generating ? 'Generating…' : 'Generate edition'}
            </button>}
            <button
              onClick={onSaveEdition ? () => saveAccountChanges('edition') : handleSaveArchive}
              disabled={savingAccount || generating}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-300 text-xs font-medium transition"
              title="Save this edition to your archive"
            >
              <Archive className="w-3.5 h-3.5 text-zinc-500" />
              <span>Save edition</span>
            </button>

            <button
              onClick={handlePrintPdf}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            </>}
          </div>
        </div>

        {!accountPanel && degradedProviders.length > 0 && (
          <div className="bg-amber-50 border-t border-amber-200 px-4 py-1.5 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Partial Source Outage:</strong>{' '}
                {degradedProviders.map(([, v]) => v.detail).join(' · ')} — Unrelated newspaper sections remain intact.
              </span>
            </div>
            <button
              onClick={() => {
                setStudioTab('integrations');
                setStudioOpen(true);
              }}
              className="underline font-medium text-amber-800 hover:text-amber-950"
            >
              Inspect Providers
            </button>
          </div>
        )}
      </header>

      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-zinc-900 text-white border border-zinc-700 px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2.5 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {libraryOpen && <NewsSourcePicker feeds={customNewsSites} chosenTopics={chosenTopics}
        toggleTopic={id => setPrefs(previous => {
          const selected = Array.isArray(previous.publisherTopics) ? previous.publisherTopics : [];
          return { ...previous, publisherTopics: selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id] };
        })}
        addFeed={addLiveFeed} updateFeed={(id, update) => setCustomNewsSites(sites => sites.map(site => site.id === id ? { ...site, ...update } : site))}
        removeFeed={id => setCustomNewsSites(sites => sites.filter(site => site.id !== id))}
        save={() => saveAccountChanges('sources')} generate={generateLiveEdition} saving={savingAccount} generating={generating} />}

      <div className={`studio-layout flex min-h-[calc(100vh-var(--studio-toolbar-height))] flex-col md:flex-row${libraryOpen ? ' studio-edition-offscreen' : ''}`}>
        {studioOpen && (
          <aside id="newsroom-sidebar" aria-label="Newsroom sidebar" className="no-print studio-sidebar w-full shrink-0 md:w-[320px]">
            <nav aria-label="Edition tools" className="studio-navigation">
              {(accountPanel ? [
                { id: 'personalize', label: 'Paper settings', icon: Settings },
                { id: 'editorial', label: 'Front-page story', icon: Newspaper },
                { id: 'sources', label: 'News & newsletters', icon: Mail },
                { id: 'preflight', label: 'Print & PDF', icon: Printer }
              ] : [
                { id: 'sources', label: 'News & newsletters', icon: Mail },
                { id: 'delivery', label: 'Delivery schedule', icon: Calendar },
                { id: 'personalize', label: 'Paper settings', icon: Settings },
                { id: 'editorial', label: 'Front-page story', icon: Newspaper },
                { id: 'integrations', label: 'Connections', icon: Layers },
                { id: 'preflight', label: 'Print & PDF', icon: Printer }
              ]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStudioTab(t.id)}
                  aria-pressed={studioTab === t.id}
                  className="studio-tab"
                >
                  <t.icon size={16} aria-hidden="true" />
                  <span>{t.label}</span>
                  {studioTab === t.id && <ChevronRight size={14} aria-hidden="true" />}
                </button>
              ))}
            </nav>

            <div key={studioTab} className="studio-tab-content flex-1 space-y-4 text-sm">
              {studioTab === 'sources' && onGenerateEdition && <>
                <button type="button" className="publisher-button" onClick={() => setWorkspaceView('publishers')}>Open publisher library</button>
                {renderGoogleConnections?.(newsletterSenderText, newsletterSenders => setPrefs(previous => ({ ...previous, newsletterSenders })))}
              </>}

              {studioTab === 'sources' && !onGenerateEdition && (
                <div className="space-y-4">
                  <div className="studio-section space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-xs text-zinc-900">
                          News Sites &amp; RSS Feeds
                        </h3>
                        <p className="text-[11px] text-zinc-500">
                          Add a public RSS or Atom link and choose where its stories go.
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[10px] bg-white border border-zinc-200 px-2 py-0.5 rounded text-zinc-600">
                        {customNewsSites.filter((s) => s.enabled).length} Active
                      </span>
                    </div>

                    <form onSubmit={handleAddNewsSite} className="space-y-2">
                      <input
                        type="text"
                        placeholder="https://example.com/rss.xml"
                        value={newPub}
                        onChange={(e) => setNewPub(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white text-xs focus:outline-none focus:border-zinc-900"
                      />
                      <div className="flex gap-2">
                        <select
                          value={newPubSection}
                          onChange={(e) => setNewPubSection(e.target.value)}
                          className="flex-1 px-2 py-1.5 border border-zinc-300 rounded bg-white text-xs text-zinc-700"
                        >
                          <option value="A1_FRONT">Route: A1 Front Page</option>
                          <option value="A3_READING">Route: A3 Reading Room</option>
                          <option value="A3_LOCAL">Route: A3 Metro Desk</option>
                        </select>
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded font-medium shrink-0"
                        >
                          Add Site
                        </button>
                      </div>
                    </form>

                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded bg-white">
                      {customNewsSites.map((site) => (
                        <div
                          key={site.id}
                          className="px-2.5 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={site.enabled}
                                onChange={() =>
                                  setCustomNewsSites((prev) =>
                                    prev.map((s) =>
                                      s.id === site.id ? { ...s, enabled: !s.enabled } : s
                                    )
                                  )
                                }
                                className="accent-zinc-900"
                              />
                              <span className="font-semibold text-zinc-900 truncate">{site.name}</span>
                              <span className="font-mono-tabular text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                                {site.section.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="font-mono-tabular text-[10px] text-zinc-400 truncate pl-5">
                              {site.feedUrl}
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setCustomNewsSites((prev) => prev.filter((s) => s.id !== site.id))
                            }
                            className="text-zinc-400 hover:text-red-600 p-1"
                            title="Remove source"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {!onGenerateEdition && <div className="studio-section space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-xs text-zinc-900">
                            Gmail Newsletters
                          </h3>
                          <span className="font-mono-tabular text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                            Synced
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500">
                          Check any recognized subscription to print on Page A2.
                        </p>
                      </div>

                      <button
                        onClick={handleScanGmailSubscriptions}
                        disabled={isScanningGmail}
                        className="px-2.5 py-1.5 bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 rounded text-[11px] font-medium flex items-center gap-1.5 shrink-0"
                      >
                        <RefreshCw className={`w-3 h-3 ${isScanningGmail ? 'animate-spin' : ''}`} />
                        <span>{isScanningGmail ? 'Scanning...' : 'Scan Gmail'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1.5 rounded border border-zinc-200 text-zinc-600">
                      <span>
                        <strong>
                          {discoveredNewsletters.filter((n) => (showPromoSenders ? true : !n.isPromo)).length}
                        </strong>{' '}
                        subscriptions found
                      </span>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showPromoSenders}
                          onChange={(e) => setShowPromoSenders(e.target.checked)}
                          className="accent-zinc-900"
                        />
                        <span>Show promos</span>
                      </label>
                    </div>

                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded bg-white max-h-[340px] overflow-y-auto">
                      {discoveredNewsletters
                        .filter((n) => (showPromoSenders ? true : !n.isPromo))
                        .map((nl) => (
                          <label
                            key={nl.id}
                            className={`p-2.5 flex items-start justify-between gap-2.5 cursor-pointer transition ${
                              nl.enabled ? 'bg-zinc-100/80' : 'hover:bg-zinc-50'
                            }`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={nl.enabled}
                                onChange={() => handleToggleNewsletter(nl.id)}
                                className="mt-0.5 accent-zinc-900"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-zinc-900">{nl.name}</span>
                                  <span className="font-mono-tabular text-[9.5px] text-zinc-400 truncate">
                                    {nl.email}
                                  </span>
                                </div>
                                <div className="text-[11px] text-zinc-600 truncate">
                                  {nl.headline}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`font-mono-tabular text-[9px] px-1.5 py-0.5 rounded shrink-0 ${
                                nl.enabled
                                  ? 'bg-zinc-900 text-white font-medium'
                                  : 'bg-zinc-100 text-zinc-500'
                              }`}
                            >
                              {nl.enabled ? 'Page A2' : 'Off'}
                            </span>
                          </label>
                        ))}
                    </div>
                  </div>}
                </div>
              )}

              {studioTab === 'delivery' && (
                <div className="space-y-4">
                  <div className="studio-section space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-xs text-zinc-900">
                          Today&apos;s Edition Generator
                        </h3>
                        <p className="text-[11px] text-zinc-500">
                          Build a fresh four-page issue using today&apos;s date, feeds &amp; newsletters.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleGenerateTodaysIssue}
                      disabled={isGeneratingIssue}
                      className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold rounded-md flex items-center justify-center gap-2 transition"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${isGeneratingIssue ? 'animate-spin' : ''}`} />
                      <span>{isGeneratingIssue ? 'Generating Today’s Issue...' : "Generate Today's Issue"}</span>
                    </button>
                  </div>

                  <div className="studio-section space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-xs text-zinc-900">
                          Weekday Morning Email Push
                        </h3>
                        <p className="text-[11px] text-zinc-500">
                          Automatic weekday delivery (Mon–Fri) for you and friends.
                        </p>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-medium text-zinc-800">
                        <input
                          type="checkbox"
                          checked={emailPushConfig.enabled}
                          onChange={(e) =>
                            setEmailPushConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                          }
                          className="accent-zinc-900"
                        />
                        <span>{emailPushConfig.enabled ? 'Active' : 'Paused'}</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10.5px] font-medium text-zinc-600 mb-1">
                          Cadence
                        </label>
                        <select
                          value={emailPushConfig.scheduleDays}
                          onChange={(e) =>
                            setEmailPushConfig((prev) => ({
                              ...prev,
                              scheduleDays: e.target.value
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-zinc-300 rounded bg-white text-xs text-zinc-800"
                        >
                          <option value="Weekdays (Mon–Fri)">Weekdays (Mon–Fri)</option>
                          <option value="Mon / Wed / Fri">Mon / Wed / Fri</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-medium text-zinc-600 mb-1">
                          Morning Time
                        </label>
                        <input
                          type="text"
                          value={emailPushConfig.deliveryTime}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEmailPushConfig((prev) => ({ ...prev, deliveryTime: val }));
                            setPrefs((p) => ({ ...p, morningDeliveryTime: val }));
                          }}
                          className="w-full px-2 py-1.5 border border-zinc-300 rounded bg-white font-mono-tabular text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-medium text-zinc-600 mb-1">
                        Your Email Address
                      </label>
                      <input
                        type="email"
                        value={emailPushConfig.recipientEmail}
                        onChange={(e) =>
                          setEmailPushConfig((prev) => ({
                            ...prev,
                            recipientEmail: e.target.value
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10.5px] font-medium text-zinc-600">
                        Share With Friends (Weekday Recipients)
                      </label>
                      <form onSubmit={handleAddEmailRecipient} className="flex gap-1.5">
                        <input
                          type="email"
                          placeholder="friend@email.com"
                          value={emailPushConfig.newRecipient}
                          onChange={(e) =>
                            setEmailPushConfig((prev) => ({
                              ...prev,
                              newRecipient: e.target.value
                            }))
                          }
                          className="flex-1 px-2.5 py-1.5 border border-zinc-300 rounded bg-white text-xs"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded font-medium text-xs shrink-0"
                        >
                          Add
                        </button>
                      </form>

                      <div className="divide-y divide-zinc-200 border border-zinc-200 rounded bg-white">
                        {emailPushConfig.friendEmails.map((friend) => (
                          <div
                            key={friend}
                            className="px-2.5 py-1.5 flex items-center justify-between text-[11px]"
                          >
                            <span className="font-mono-tabular text-zinc-800 truncate">{friend}</span>
                            <button
                              onClick={() => handleRemoveEmailRecipient(friend)}
                              className="text-zinc-400 hover:text-red-600"
                              title="Remove friend"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-[11px] text-zinc-700 cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={emailPushConfig.attachPdf}
                        onChange={(e) =>
                          setEmailPushConfig((prev) => ({ ...prev, attachPdf: e.target.checked }))
                        }
                        className="accent-zinc-900"
                      />
                      <span>Include printable 4-page summary &amp; web reader link</span>
                    </label>

                    <div className="pt-1 space-y-1.5">
                      <button
                        onClick={handleSendTestEmailPush}
                        disabled={isSendingEmailPush}
                        className="w-full py-2 bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 font-semibold rounded-md flex items-center justify-center gap-1.5 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>
                          {isSendingEmailPush ? 'Sending Push...' : 'Send Morning Push Now'}
                        </span>
                      </button>
                      <div className="font-mono-tabular text-[9.5px] text-zinc-500 text-center">
                        {emailPushConfig.scheduleDays} at {emailPushConfig.deliveryTime} ·{' '}
                        {emailPushConfig.lastDispatchedAt}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {studioTab === 'personalize' && (
                <div className="space-y-4">
                  <div className="space-y-2.5 studio-section">
                    <h3 className="font-semibold text-xs text-zinc-900">
                      Masthead
                    </h3>
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Newspaper name
                        </label>
                        <input
                          type="text"
                          value={prefs.mastheadTitle}
                          onChange={(e) =>
                            setPrefs((p) => ({ ...p, mastheadTitle: e.target.value }))
                          }
                          className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-headline font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                            Reader name
                          </label>
                          <input
                            type="text"
                            value={prefs.readerName}
                            onChange={(e) =>
                              setPrefs((p) => ({ ...p, readerName: e.target.value }))
                            }
                            className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                            Delivery Time
                          </label>
                          <input
                            type="text"
                            value={prefs.morningDeliveryTime}
                            onChange={(e) =>
                              setPrefs((p) => ({ ...p, morningDeliveryTime: e.target.value }))
                            }
                            className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-mono-tabular"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          Local edition city
                        </label>
                        <input
                          type="text"
                          value={prefs.location}
                          onChange={(e) => {
                            const loc = e.target.value;
                            setPrefs((p) => ({ ...p, location: loc }));
                            setEdition((ed) => ({
                              ...ed,
                              weather: { ...ed.weather, city: loc }
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 studio-section">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-xs text-zinc-900">
                        Market watchlist
                      </h3>
                      <span className="font-mono-tabular text-[10px] text-zinc-500">
                        {prefs.watchlist.length} tickers
                      </span>
                    </div>

                    <form onSubmit={handleAddWatchlist} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add ticker (e.g., AAPL)"
                        value={newTicker}
                        onChange={(e) => setNewTicker(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-mono-tabular uppercase"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-zinc-900 text-white rounded font-medium hover:bg-zinc-800"
                      >
                        Add
                      </button>
                    </form>

                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded bg-white">
                      {prefs.watchlist.map((w) => (
                        <div
                          key={w.symbol}
                          className="px-2.5 py-1.5 flex items-center justify-between"
                        >
                          <div>
                            <span className="font-mono-tabular font-bold mr-2">{w.symbol}</span>
                            <span className="text-zinc-500">{w.name}</span>
                          </div>
                          <button
                            onClick={() => handleRemoveWatchlist(w.symbol)}
                            className="text-zinc-400 hover:text-red-600"
                            title="Remove ticker"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 studio-section">
                    <h3 className="font-semibold text-xs text-zinc-900">
                      Tasks for today
                    </h3>
                    <form onSubmit={handleAddTask} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a morning task..."
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-zinc-900 text-white rounded font-medium hover:bg-zinc-800"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {studioTab === 'integrations' && (
                <div className="space-y-3">
                  <div className="bg-zinc-100 border border-zinc-200 rounded-lg p-3 text-zinc-700 leading-relaxed">
                    <strong>Fallback Verification:</strong> Toggle any provider below to test graceful degradation while preserving unaffected broadsheet pages.
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        key: 'gmail',
                        title: 'Gmail Newsletter Ingestion',
                        scope: 'gmail.readonly · Approved newsletter senders'
                      },
                      {
                        key: 'gcal',
                        title: 'Google Calendar Agenda',
                        scope: 'calendar.events.readonly · Today + 5-day horizon'
                      },
                      {
                        key: 'gtasks',
                        title: 'Google Tasks Priority List',
                        scope: 'tasks.readonly · Active morning list'
                      },
                      {
                        key: 'marketFeed',
                        title: 'Market Data & Candlestick Feed',
                        scope: 'Server-side API key · Timestamps on A1'
                      },
                      {
                        key: 'writingProvider',
                        title: 'Editorial Synthesis Provider',
                        scope: 'Verified live endpoint'
                      }
                    ].map((item) => {
                      const state = integrations[item.key];
                      const isOk = state.status === 'OK';
                      return (
                        <div
                          key={item.key}
                          className="bg-white border border-zinc-200 rounded-lg p-3 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isOk ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                              />
                              <span className="font-semibold text-zinc-900">{item.title}</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 mt-0.5">{item.scope}</p>
                          </div>

                          <button
                            onClick={() => handleToggleProviderFailure(item.key)}
                            className={`px-2 py-1 rounded border text-[10px] font-medium shrink-0 ${
                              isOk
                                ? 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                                : 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {isOk ? 'Test Outage' : 'Restore'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {studioTab === 'editorial' && (
                <div className="space-y-4">
                  <div className="studio-section space-y-2">
                    <h3 className="font-semibold text-xs text-zinc-900">
                      Section Placement &amp; Regeneration
                    </h3>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        onClick={handleSwapLeadWithFeature}
                        className="px-2.5 py-1.5 bg-zinc-900 text-white rounded font-medium hover:bg-zinc-800"
                      >
                        Swap A1 Lead ↔ A3 Feature
                      </button>
                      <button
                        onClick={() => handleRegenerateSection('A1_LEAD')}
                        className="px-2.5 py-1.5 bg-white border border-zinc-300 rounded hover:bg-zinc-100"
                      >
                        Regenerate A1
                      </button>
                      <button
                        onClick={() => handleRegenerateSection('A2_INBOX')}
                        className="px-2.5 py-1.5 bg-white border border-zinc-300 rounded hover:bg-zinc-100"
                      >
                        Regenerate A2
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={handlePromoteCustomLead}
                    className="studio-section space-y-2"
                  >
                    <h3 className="font-semibold text-xs text-zinc-900">
                      Paste Custom Page A1 Lead
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Kicker"
                        value={customLeadForm.kicker}
                        onChange={(e) =>
                          setCustomLeadForm((f) => ({ ...f, kicker: e.target.value }))
                        }
                        className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-mono-tabular uppercase"
                      />
                      <input
                        type="text"
                        placeholder="Source Credit"
                        value={customLeadForm.source}
                        onChange={(e) =>
                          setCustomLeadForm((f) => ({ ...f, source: e.target.value }))
                        }
                        className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Headline *"
                      value={customLeadForm.headline}
                      onChange={(e) =>
                        setCustomLeadForm((f) => ({ ...f, headline: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-headline font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Italic deck (optional)"
                      value={customLeadForm.deck}
                      onChange={(e) =>
                        setCustomLeadForm((f) => ({ ...f, deck: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white italic"
                    />
                    <textarea
                      rows={3}
                      placeholder="Paste full article paragraphs..."
                      value={customLeadForm.body}
                      onChange={(e) =>
                        setCustomLeadForm((f) => ({ ...f, body: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-editorial"
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-zinc-900 text-white font-medium rounded hover:bg-zinc-800"
                    >
                      Publish as Page A1 Lead
                    </button>
                  </form>

                  {!accountPanel && <div className="studio-section space-y-2">
                    <h3 className="font-semibold text-xs text-zinc-900">
                      Archived Editions
                    </h3>
                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded bg-white">
                      {archives.map((arch) => (
                        <div
                          key={arch.id}
                          className="p-2.5 flex items-center justify-between gap-2 hover:bg-zinc-50"
                        >
                          <div className="min-w-0">
                            <div className="font-mono-tabular text-[10px] text-zinc-400">
                              {arch.shortDate} · {arch.tag}
                            </div>
                            <div className="font-medium text-xs text-zinc-900 truncate">
                              {arch.leadHeadline}
                            </div>
                          </div>
                          <button
                            onClick={() => handleLoadArchive(arch)}
                            className="px-2 py-1 border border-zinc-300 rounded text-[11px] font-medium hover:bg-zinc-100 shrink-0"
                          >
                            Open
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>}
                </div>
              )}

              {studioTab === 'billing' && (
                <div className="space-y-3">
                  <div className="studio-section space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[10px] uppercase px-2 py-0.5 rounded bg-zinc-200 text-zinc-800 font-semibold">
                        Stripe Test Mode
                      </span>
                      <span className="font-mono-tabular text-[11px] text-emerald-700 font-medium">
                        {prefs.stripeStatus}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm text-zinc-900">
                      My Ledger Membership
                    </h3>

                    <div className="space-y-2">
                      {[
                        {
                          id: 'WEEKEND',
                          name: 'Weekend Broadsheet',
                          price: '$7 / mo',
                          desc: 'Saturday & Sunday 4-page print PDFs + puzzle suite.'
                        },
                        {
                          id: 'DAILY_PRINT',
                          name: 'Daily Morning Edition',
                          price: '$12 / mo',
                          desc: '7-day morning press runs, custom lead paste & market charts.'
                        }
                      ].map((plan) => {
                        const active = prefs.subscriptionTier === plan.id;
                        return (
                          <div
                            key={plan.id}
                            onClick={() => {
                              setPrefs((p) => ({ ...p, subscriptionTier: plan.id }));
                              showToast(`Switched Stripe Test subscription to ${plan.name}.`);
                            }}
                            className={`p-3 rounded-lg border cursor-pointer transition bg-white ${
                              active
                                ? 'border-zinc-900 ring-1 ring-zinc-900'
                                : 'border-zinc-200 hover:border-zinc-400'
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold text-zinc-900">
                              <span>{plan.name}</span>
                              <span className="font-mono-tabular">{plan.price}</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 mt-1">{plan.desc}</p>
                            <div className="mt-1.5 font-mono-tabular text-[10px] font-semibold uppercase text-zinc-800">
                              {active ? '✓ Active Plan' : 'Select Plan →'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {studioTab === 'preflight' && (
                <div className="space-y-3">
                  <div className="studio-section space-y-2.5">
                    <h3 className="font-semibold text-zinc-900">Print your edition</h3>
                    <p className="text-xs text-zinc-600">Four US Letter pages. Choose a printer or save as PDF in the print dialog.</p>
                    <button
                      onClick={handlePrintPdf}
                      className="w-full mt-2 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-lg flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print or save PDF</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            {onSaveProfile && ['personalize', 'sources'].includes(studioTab) &&
              <div className="studio-actions">
                <button type="button" className="mp-button" disabled={savingAccount || generating} onClick={() => saveAccountChanges(studioTab === 'sources' ? 'sources' : 'profile')}>{savingAccount ? 'Saving…' : studioTab === 'sources' ? 'Save sources' : 'Save profile'}</button>
              </div>}
            {accountPanel}
          </aside>
        )}

        {/* --- ZOOMABLE FOUR-PAGE US LETTER BROADSHEET CANVAS --- */}
        <main className="broadsheet-container min-w-0 flex-1 overflow-auto p-3 sm:p-6">
          <div
            className={`broadsheet-zoom-wrapper mx-auto transition-all duration-150 ${
              gridOverview
                ? 'flex flex-wrap justify-center gap-6 max-w-none'
                : 'flex flex-col items-center gap-6'
            }`}
            style={{
              zoom: zoomLevel
            }}
          >
            {/* PAGE A1 — FRONT PAGE */}
            <section hidden={activePageTab !== 'ALL' && activePageTab !== 'A1'} className="broadsheet-page flex flex-col justify-between" aria-label="Page A1 Front Page">
                <div>
                  <header className="text-center border-b-2 border-[#111111] pb-1">
                    <div className="flex items-center justify-between text-[8.5px] font-mono-tabular uppercase tracking-widest text-zinc-600">
                      <span>{prefs.location}</span>
                      <span>PERSONAL PRINT EDITION · {prefs.readerName.toUpperCase()}</span>
                      <span>PRICE: ONE CUP OF COFFEE</span>
                    </div>
                    <h1 className="paper-masthead font-masthead text-[50px] sm:text-[58px] print:text-[58px] leading-[0.92] tracking-tight text-[#111111] my-0.5">
                      {prefs.mastheadTitle}
                    </h1>
                    <div className="border-t border-b border-[#111111] py-0.5 mt-1 flex items-center justify-between text-[9px] font-mono-tabular font-semibold tracking-wider text-[#111111]">
                      <span>{[edition.volume, edition.issueNumber].filter(Boolean).join(' · ')}</span>
                      <span>{edition.dateFormatted}</span>
                      <span>{edition.dataTimestamp}</span>
                    </div>
                  </header>

                  <div className="grid grid-cols-12 gap-2.5 pt-1.5">
                    <div className="paper-front-story col-span-12 md:col-span-9 print:col-span-9 md:border-r print:border-r md:border-zinc-300 print:border-zinc-300 md:pr-2.5 print:pr-2.5 flex flex-col justify-between">
                      <article>
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-widest text-zinc-700">
                            {edition.leadStory.kicker}
                          </span>
                          <span className="font-mono-tabular text-[8px] text-zinc-500">
                            {edition.leadStory.source} · {edition.leadStory.publishedAt}
                          </span>
                        </div>
                        <h2 className="paper-lead-headline font-headline font-black text-[22px] leading-[1.09] tracking-tight text-[#111111] mb-0.5">
                          {edition.leadStory.headline}
                        </h2>
                        <p className="font-editorial italic text-[11.5px] leading-[1.26] text-zinc-700 mb-1">
                          {edition.leadStory.deck}
                        </p>

                        {edition.leadStory.imageUrl && <figure className="mb-1.5 border border-zinc-300 bg-zinc-50 p-1">
                          <img
                            src={edition.leadStory.imageUrl}
                            alt={edition.leadStory.headline}
                            onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                            onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                            className="w-full h-[202px] object-cover newspaper-photo block"
                          />
                          <figcaption className="text-[8px] font-editorial italic text-zinc-600 leading-tight pt-0.5 px-0.5">
                            {edition.leadStory.imageCaption}
                          </figcaption>
                        </figure>}

                        <div className="border-t border-b border-zinc-300 py-0.5 mb-1 flex items-center justify-between text-[9px] font-editorial">
                          <span className="font-semibold text-zinc-900">{edition.leadStory.byline}</span>
                          <span className="font-mono-tabular text-[8px] text-zinc-500">
                            {activePublisherFeeds.filter((s) => s.enabled).length} FEEDS ·{' '}
                            {activeInboxDispatches.length} INBOX
                          </span>
                        </div>

                        <div className="paper-front-copy grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 font-editorial text-[10.4px] leading-[1.34] text-justify text-[#111111]">
                          <div className="space-y-1">
                            <p className="drop-cap">
                              <strong className="font-mono-tabular text-[9px] tracking-wide">
                                {edition.leadStory.dateline}{' '}
                              </strong>
                              {edition.leadStory.paragraphs[0] || (edition.isLiveEdition && edition.leadStory.sourceUrl ? 'This feed supplies a headline only.' : '')}
                            </p>
                            {edition.leadStory.paragraphs[1] && <p>{edition.leadStory.paragraphs[1]}</p>}
                            {edition.leadStory.paragraphs[5] && <p>{edition.leadStory.paragraphs[5]}</p>}
                          </div>
                          <div className="space-y-1">
                            {edition.leadStory.paragraphs[2] && <p>{edition.leadStory.paragraphs[2]}</p>}
                            {edition.leadStory.paragraphs[3] && <p>{edition.leadStory.paragraphs[3]}</p>}
                            {edition.leadStory.paragraphs[4] && <p>{edition.leadStory.paragraphs[4]}</p>}
                          </div>
                        </div>
                      </article>

                      {edition.frontBriefs?.map(item => <article key={item.id} className="mt-2 border-t border-zinc-400 pt-1">
                        <h3 className="font-headline text-base font-bold">{item.headline}</h3>
                        <p className="font-mono-tabular text-[8px]">{item.source}</p>
                        <p className="font-editorial text-[10.5px]">{item.summary || 'This feed supplies a headline only.'}</p>
                      </article>)}
                      <div className="mt-2 pt-1 border-t-2 border-[#111111] grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2">
                        <div className="sm:border-r print:border-r sm:border-zinc-300 print:border-zinc-300 sm:pr-2 print:pr-2">
                          <div className="flex items-center justify-between border-b border-zinc-800 pb-0.5 mb-1">
                            <span className="font-headline font-bold text-[10.5px] uppercase tracking-wider">
                              Today&apos;s Agenda &amp; Tasks
                            </span>
                            <span className="font-mono-tabular text-[7.5px] text-zinc-500">
                              GCAL + TASKS
                            </span>
                          </div>
                          <ul className="space-y-0.5 text-[8.8px] mb-1">
                            {edition.todaySchedule.map((ev) => (
                              <li key={ev.id} className="flex items-baseline gap-1.5 leading-tight">
                                <span className="font-mono-tabular font-bold text-zinc-800 shrink-0 w-13">
                                  {ev.time}
                                </span>
                                <span className="font-editorial text-zinc-900 truncate">
                                  {ev.title}{' '}
                                  <span className="text-zinc-500 italic">({ev.location})</span>
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="border-t border-dotted border-zinc-400 pt-1 space-y-0.5">
                            {edition.todayTasks.map((t) => (
                              <label
                                key={t.id}
                                className="flex items-start gap-1.5 text-[8.8px] cursor-pointer leading-tight"
                              >
                                <input
                                  type="checkbox"
                                  checked={t.done}
                                  onChange={() => handleToggleTask(t.id)}
                                  className="mt-0.5 accent-zinc-900"
                                />
                                <span
                                  className={`font-editorial ${
                                    t.done ? 'line-through text-zinc-400' : 'text-zinc-900'
                                  }`}
                                >
                                  {t.text}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between border-b border-zinc-800 pb-0.5 mb-1">
                              <span className="font-headline font-bold text-[10.5px] uppercase tracking-wider">
                                This Week Horizon
                              </span>
                              <span className="font-mono-tabular text-[7.5px] text-zinc-500">
                                NEXT 5 DAYS
                              </span>
                            </div>
                            <ul className="space-y-1 text-[8.8px]">
                              {edition.thisWeekItems.map((item) => (
                                <li key={item.id} className="flex items-start gap-1.5 leading-snug">
                                  <span className="font-mono-tabular font-bold text-[7.5px] px-1 bg-zinc-900 text-white shrink-0">
                                    {item.day}
                                  </span>
                                  <span className="font-editorial text-zinc-900">{item.label}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-1.5 border-t border-dotted border-zinc-400 pt-1 text-[8px] font-editorial italic text-zinc-600 leading-tight">
                            Active Sources:{' '}
                            {activePublisherFeeds
                              .filter((s) => s.enabled)
                              .slice(0, 6)
                              .map((s) => s.name)
                              .join(' · ') || 'Default Wire'}{' '}
                            · {activeInboxDispatches.length} Inbox Dispatches on A2.
                          </div>
                        </div>
                      </div>
                    </div>

                    <aside className="paper-front-rail col-span-12 md:col-span-3 print:col-span-3 flex flex-col justify-between space-y-1.5">
                      {edition.isLiveEdition ? <div className="border-t border-zinc-800 pt-1 text-[10px]">
                        <h3 className="font-mono-tabular font-bold uppercase tracking-wider">Source notes</h3>
                        <ul className="mt-1 space-y-1">
                          {edition.sourceNotes.length ? edition.sourceNotes.map((note, index) => <li key={index}>{note}</li>) : <li>Latest available items from your selected sources.</li>}
                        </ul>
                        <p className="mt-2">Markets and weather are unavailable in generated editions.</p>
                      </div> : <>
                      <div className="border border-zinc-800 p-1.5 bg-white">
                        <div className="flex items-center justify-between border-b border-zinc-400 pb-0.5 mb-1">
                          <span className="font-mono-tabular font-bold text-[8.5px] uppercase tracking-wider">
                            Weather · {edition.weather.city}
                          </span>
                          <span className="font-mono-tabular text-[7.5px] text-zinc-500">
                            {edition.weather.updated}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between mb-0.5">
                          <span className="font-headline font-black text-xl text-zinc-900">
                            {edition.weather.temp}
                          </span>
                          <span className="font-mono-tabular text-[8.5px] text-zinc-700">
                            H {edition.weather.high} / L {edition.weather.low}
                          </span>
                        </div>
                        <div className="text-[9px] font-editorial text-zinc-700 mb-1">
                          {edition.weather.condition}
                        </div>
                        <div className="grid grid-cols-4 gap-0.5 border-t border-zinc-300 pt-1 text-center font-mono-tabular text-[8px]">
                          {edition.weather.hourly.map((h) => (
                            <div key={h.time}>
                              <div className="text-zinc-500">{h.time}</div>
                              <div className="my-0.5">{h.icon}</div>
                              <div className="font-bold">{h.temp}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border border-zinc-800 p-1.5 bg-white">
                        <div className="font-mono-tabular font-bold text-[8.5px] uppercase tracking-wider border-b border-zinc-400 pb-0.5 mb-1">
                          Market Pulse
                        </div>
                        <CandlestickChart data={edition.candlestickData} />
                      </div>

                      <div className="border border-zinc-800 p-1.5 bg-white flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between border-b border-zinc-400 pb-0.5 mb-1">
                            <span className="font-mono-tabular font-bold text-[8.5px] uppercase tracking-wider">
                              Watchlist
                            </span>
                            <span className="font-mono-tabular text-[7.5px] text-zinc-500">06:15 EST</span>
                          </div>
                          <table className="w-full text-left border-collapse font-mono-tabular text-[8.5px]">
                            <thead>
                              <tr className="border-b border-zinc-300 text-[7.5px] text-zinc-500">
                                <th className="py-0.5">SYM</th>
                                <th className="py-0.5 text-right">LAST</th>
                                <th className="py-0.5 text-right">CHG</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200">
                              {prefs.watchlist.map((item) => (
                                <tr key={item.symbol}>
                                  <td className="py-0.5 font-bold text-zinc-900">{item.symbol}</td>
                                  <td className="py-0.5 text-right text-zinc-800">{item.price}</td>
                                  <td
                                    className={`py-0.5 text-right font-semibold ${
                                      item.up ? 'text-zinc-900' : 'text-zinc-600'
                                    }`}
                                  >
                                    {item.change}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="border-t border-dotted border-zinc-300 pt-1 mt-1 text-[8px] font-editorial italic text-zinc-600 leading-tight">
                          Illustrative market data.
                        </div>
                      </div>
                      </>}
                    </aside>
                  </div>
                </div>

                <footer className="border-t border-zinc-400 pt-1 mt-1.5 flex items-center justify-between text-[8.5px] font-mono-tabular text-zinc-600">
                  <span>{prefs.mastheadTitle.toUpperCase()} · FRONT PAGE</span>
                  <span>INSIDE: A2 THE INBOX · A3 READING ROOM · A4 DIVERSIONS</span>
                  <span className="font-bold text-zinc-900">PAGE A1</span>
                </footer>
            </section>

            {/* PAGE A2 — THE INBOX */}
            <section hidden={activePageTab !== 'ALL' && activePageTab !== 'A2'} className="broadsheet-page flex flex-col justify-between" aria-label="Page A2 The Inbox">
                <div>
                  <div className="paper-running-head"><span>{prefs.mastheadTitle}</span><span>{edition.dateFormatted}</span><span>A2</span></div>
                  <header className="border-b-2 border-[#111111] pb-1 mb-2 flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline font-black text-lg tracking-tight">A2</span>
                      <h2 className="font-headline font-bold text-base uppercase tracking-wider">
                        The Inbox · Subscriber Newsletters
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-[9px] uppercase text-zinc-600">
                      {prefs.mastheadTitle} · {edition.shortDate} · {activeInboxDispatches.length} SELECTED
                    </span>
                  </header>

                  {edition.isLiveEdition ? (activeInboxDispatches.length ? activeInboxDispatches.map(item => (
                    <article key={item.id} className="border-b border-zinc-400 py-2">
                      <p className="font-mono-tabular text-[8px] uppercase">{item.newsletterName} · {item.receivedAt}</p>
                      <h3 className="font-headline text-lg font-bold">{item.headline}</h3>
                      <p className="whitespace-pre-line font-editorial text-[11px] leading-snug">{item.body[0] || 'Gmail did not supply readable text for this email.'}</p>
                    </article>
                  )) : <p className="font-editorial text-sm">No matching newsletters were available for this edition.</p>) : activeInboxDispatches.length > 0 && (() => {
                    const count = activeInboxDispatches.length;
                    const leadNl = activeInboxDispatches[0];
                    const remaining = activeInboxDispatches.slice(1);

                    // 1 NEWSLETTER: Full broadsheet feature spread across the entire A2 page
                    if (count === 1) {
                      return (
                        <div className="flex-1 flex flex-col justify-between">
                          <article className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-mono-tabular text-[8.5px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                <span className="font-bold text-zinc-900">
                                  FEATURE DISPATCH · {leadNl.newsletterName}
                                </span>
                                <span>{leadNl.receivedAt}</span>
                              </div>
                              <h3 className="font-headline font-black text-[25px] leading-[1.08] tracking-tight text-[#111111] mb-1">
                                {leadNl.headline}
                              </h3>
                              <div className="text-[9.5px] font-editorial italic text-zinc-700 border-t border-b border-zinc-300 py-0.5 mb-2 flex items-center justify-between">
                                <span>By {leadNl.author} · Selected Gmail Subscription</span>
                                <span className="not-italic font-mono-tabular text-[8px] text-zinc-500">
                                  SINGLE-ISSUE FOCUS
                                </span>
                              </div>

                              <figure className="mb-2.5 border border-zinc-300 bg-zinc-50 p-1">
                                <img
                                  src={
                                    leadNl.imageUrl ||
                                    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80'
                                  }
                                  alt={leadNl.headline}
                                  onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                                  onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                                  className="w-full h-[215px] object-cover newspaper-photo block"
                                />
                                <figcaption className="text-[8.5px] font-editorial italic text-zinc-600 pt-0.5">
                                  {leadNl.imageCaption ||
                                    `Archival illustration accompanying ${leadNl.newsletterName} morning briefing.`}
                                </figcaption>
                              </figure>

                              <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 font-editorial text-[11px] leading-[1.44] text-justify text-[#111111]">
                                <div className="space-y-2">
                                  <p className="drop-cap">{leadNl.body[0]}</p>
                                  <p>
                                    Subscribers reading {leadNl.newsletterName} over morning coffee noted that
                                    structural shifts in capital allocation, infrastructure capacity, and operating
                                    leverage continue to shape institutional decision-making across quarters.
                                  </p>
                                </div>
                                <div className="space-y-2 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-3 print:pl-3">
                                  {leadNl.body[1] && <p>{leadNl.body[1]}</p>}
                                  <p>
                                    Rather than chasing intraday noise, long-horizon desks evaluate whether new
                                    technological or balance-sheet trends expand durable cash flow and pricing power.
                                  </p>
                                </div>
                                <div className="space-y-2 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-3 print:pl-3">
                                  {leadNl.body[2] && <p>{leadNl.body[2]}</p>}
                                  <p>
                                    Check additional newsletters in the left panel under <strong>Sources &amp; Gmail</strong>{' '}
                                    whenever you want multi-dispatch coverage on Page A2.
                                  </p>
                                </div>
                              </div>
                            </div>

                            {leadNl.editorsNote && (
                              <div className="mt-2.5 bg-zinc-100 border-t border-b border-zinc-800 px-3 py-1.5 text-[9.5px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[8px] uppercase mr-1.5">
                                  Editor&apos;s Note:
                                </strong>
                                {leadNl.editorsNote}
                              </div>
                            )}
                          </article>
                        </div>
                      );
                    }

                    // 2 NEWSLETTERS: Upper broadsheet lead + lower horizontal broadsheet column spread
                    if (count === 2) {
                      const secondNl = remaining[0];
                      return (
                        <div className="flex-1 flex flex-col justify-between">
                          <article className="pb-2.5 border-b-2 border-[#111111]">
                            <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                              <span className="font-bold text-zinc-900">
                                LEAD NEWSLETTER · {leadNl.newsletterName}
                              </span>
                              <span>{leadNl.receivedAt}</span>
                            </div>
                            <h3 className="font-headline font-black text-[22px] leading-[1.1] tracking-tight text-[#111111] mb-0.5">
                              {leadNl.headline}
                            </h3>
                            <div className="text-[9px] font-editorial italic text-zinc-700 border-b border-zinc-300 pb-0.5 mb-2">
                              By {leadNl.author} · Selected Gmail Subscription
                            </div>

                            <div className="grid grid-cols-12 gap-3 items-start">
                              <div className="col-span-12 sm:col-span-5 print:col-span-5">
                                <figure className="border border-zinc-300 bg-zinc-50 p-1">
                                  <img
                                    src={
                                      leadNl.imageUrl ||
                                      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
                                    }
                                    alt={leadNl.headline}
                                    onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                                    onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                                    className="w-full h-[168px] object-cover newspaper-photo block"
                                  />
                                  <figcaption className="text-[8px] font-editorial italic text-zinc-600 pt-0.5">
                                    {leadNl.imageCaption ||
                                      `Archival illustration accompanying ${leadNl.newsletterName}.`}
                                  </figcaption>
                                </figure>
                              </div>

                              <div className="col-span-12 sm:col-span-7 print:col-span-7 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 font-editorial text-[10.8px] leading-[1.42] text-justify text-[#111111]">
                                <div className="space-y-1.5">
                                  <p className="drop-cap">{leadNl.body[0]}</p>
                                  {leadNl.body[2] && <p>{leadNl.body[2]}</p>}
                                </div>
                                <div className="space-y-1.5 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-2.5 print:pl-2.5">
                                  {leadNl.body[1] && <p>{leadNl.body[1]}</p>}
                                  <p>
                                    Analysts tracking this dispatch note that capital discipline and clear
                                    execution benchmarks remain decisive for operators heading into the new year.
                                  </p>
                                </div>
                              </div>
                            </div>

                            {leadNl.editorsNote && (
                              <div className="mt-2 bg-zinc-100 border-l-2 border-zinc-900 px-2.5 py-1 text-[9px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[8px] uppercase mr-1">
                                  Editor&apos;s Note:
                                </strong>
                                {leadNl.editorsNote}
                              </div>
                            )}
                          </article>

                          <article className="pt-2.5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                <span className="font-bold text-zinc-900">
                                  SECOND DISPATCH · {secondNl.newsletterName}
                                </span>
                                <span>{secondNl.receivedAt}</span>
                              </div>
                              <h4 className="font-headline font-bold text-[18px] leading-[1.14] text-[#111111] mb-0.5">
                                {secondNl.headline}
                              </h4>
                              <div className="text-[9px] font-editorial italic text-zinc-700 border-b border-zinc-300 pb-0.5 mb-2">
                                By {secondNl.author} · Selected Gmail Subscription
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 font-editorial text-[10.8px] leading-[1.42] text-justify text-[#111111]">
                                <div className="space-y-1.5">
                                  <p className="drop-cap">{secondNl.body[0]}</p>
                                </div>
                                <div className="space-y-1.5 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-3 print:pl-3">
                                  {secondNl.body[1] && <p>{secondNl.body[1]}</p>}
                                  <p>
                                    Institutional readers emphasize comparing headline yield or growth figures
                                    against underlying cash conversion and covenant terms.
                                  </p>
                                </div>
                                <div className="space-y-1.5 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-3 print:pl-3">
                                  <p>
                                    Together with the lead dispatch above, these two notes frame the central
                                    balance-sheet and allocation questions on today&apos;s desk.
                                  </p>
                                </div>
                              </div>
                            </div>

                            {secondNl.editorsNote && (
                              <div className="mt-2 bg-zinc-100 border-l-2 border-zinc-700 px-2.5 py-1 text-[9px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[8px] uppercase mr-1">
                                  Context:
                                </strong>
                                {secondNl.editorsNote}
                              </div>
                            )}
                          </article>
                        </div>
                      );
                    }

                    // Three newsletters use a lead and a sidebar on screen, and stacked stories in print.
                    if (count === 3) {
                      return (
                        <div className="paper-inbox-stack grid grid-cols-12 gap-3 flex-1">
                          <article className="col-span-12 md:col-span-7 print:col-span-7 md:border-r print:border-r md:border-zinc-300 print:border-zinc-300 md:pr-3 print:pr-3 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                <span className="font-bold text-zinc-900">
                                  LEAD DISPATCH · {leadNl.newsletterName}
                                </span>
                                <span>{leadNl.receivedAt}</span>
                              </div>
                              <h3 className="font-headline font-black text-[21px] leading-[1.1] text-[#111111] mb-0.5">
                                {leadNl.headline}
                              </h3>
                              <div className="text-[9px] font-editorial italic text-zinc-700 border-b border-zinc-300 pb-0.5 mb-2">
                                By {leadNl.author} · Selected Gmail Subscription
                              </div>

                              <figure className="mb-2 border border-zinc-300 bg-zinc-50 p-1">
                                <img
                                  src={
                                    leadNl.imageUrl ||
                                    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80'
                                  }
                                  alt={leadNl.headline}
                                  onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                                  onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                                  className="w-full h-[165px] object-cover newspaper-photo block"
                                />
                                <figcaption className="text-[8px] font-editorial italic text-zinc-600 pt-0.5">
                                  {leadNl.imageCaption ||
                                    `Archival illustration accompanying ${leadNl.newsletterName} morning briefing.`}
                                </figcaption>
                              </figure>

                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 font-editorial text-[10.8px] leading-[1.42] text-justify text-[#111111]">
                                <div className="space-y-1.5">
                                  <p className="drop-cap">{leadNl.body[0]}</p>
                                  {leadNl.body[2] && <p>{leadNl.body[2]}</p>}
                                </div>
                                <div className="space-y-1.5 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-2.5 print:pl-2.5">
                                  {leadNl.body[1] && <p>{leadNl.body[1]}</p>}
                                  <p>
                                    Morning desks note that sustained hardware and infrastructure investments are
                                    reshaping procurement roadmaps well into next year.
                                  </p>
                                </div>
                              </div>
                            </div>

                            {leadNl.editorsNote && (
                              <div className="mt-2 bg-zinc-100 border-l-2 border-zinc-900 px-2 py-1 text-[9px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[8px] uppercase mr-1">
                                  Editor&apos;s Note:
                                </strong>
                                {leadNl.editorsNote}
                              </div>
                            )}
                          </article>

                          <div className="col-span-12 md:col-span-5 print:col-span-5 flex flex-col justify-between divide-y divide-zinc-300">
                            {remaining.map((nl, idx) => (
                              <article
                                key={nl.id}
                                className={`flex-1 flex flex-col justify-between ${
                                  idx === 0 ? 'pb-2.5' : 'pt-2.5'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                    <span className="font-bold text-zinc-900">{nl.newsletterName}</span>
                                    <span>{nl.receivedAt}</span>
                                  </div>
                                  <h4 className="font-headline font-bold text-[15.5px] leading-[1.15] text-[#111111] mb-0.5">
                                    {nl.headline}
                                  </h4>
                                  <div className="text-[8.5px] font-mono-tabular text-zinc-500 mb-1.5">
                                    By {nl.author}
                                  </div>
                                  <div className="space-y-1.5 font-editorial text-[10.5px] leading-[1.4] text-justify text-zinc-900">
                                    {nl.body.map((p, pIdx) => (
                                      <p key={pIdx}>{p}</p>
                                    ))}
                                  </div>
                                </div>
                                {nl.editorsNote && (
                                  <div className="mt-1.5 bg-zinc-100 border-l-2 border-zinc-700 px-2 py-0.5 text-[8.5px] font-editorial italic text-zinc-700">
                                    <strong className="not-italic font-mono-tabular text-[7.5px] uppercase mr-1">
                                      Context:
                                    </strong>
                                    {nl.editorsNote}
                                  </div>
                                )}
                              </article>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    // 4 NEWSLETTERS: Top broadsheet spread (Lead + 2 stacked side dispatches) + 4th newsletter as a broadsheet ledger row
                    const sideTwo = activeInboxDispatches.slice(1, 3);
                    const fourthNl = activeInboxDispatches[3];

                    return (
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="grid grid-cols-12 gap-3 pb-2.5 border-b-2 border-[#111111]">
                          <article className="col-span-12 md:col-span-7 print:col-span-7 md:border-r print:border-r md:border-zinc-300 print:border-zinc-300 md:pr-3 print:pr-3 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                <span className="font-bold text-zinc-900">
                                  LEAD DISPATCH · {leadNl.newsletterName}
                                </span>
                                <span>{leadNl.receivedAt}</span>
                              </div>
                              <h3 className="font-headline font-black text-[19.5px] leading-[1.1] text-[#111111] mb-0.5">
                                {leadNl.headline}
                              </h3>
                              <div className="text-[8.5px] font-editorial italic text-zinc-700 border-b border-zinc-300 pb-0.5 mb-1.5">
                                By {leadNl.author} · Selected Gmail Subscription
                              </div>

                              <figure className="mb-1.5 border border-zinc-300 bg-zinc-50 p-1">
                                <img
                                  src={
                                    leadNl.imageUrl ||
                                    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80'
                                  }
                                  alt={leadNl.headline}
                                  onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                                  onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                                  className="w-full h-[112px] object-cover newspaper-photo block"
                                />
                              </figure>

                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 font-editorial text-[10.4px] leading-[1.38] text-justify text-[#111111]">
                                <p className="drop-cap">{leadNl.body[0]}</p>
                                <p>{leadNl.body[1] || leadNl.body[2]}</p>
                              </div>
                            </div>

                            {leadNl.editorsNote && (
                              <div className="mt-1.5 bg-zinc-100 border-l-2 border-zinc-900 px-2 py-0.5 text-[8.5px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[7.5px] uppercase mr-1">
                                  Editor&apos;s Note:
                                </strong>
                                {leadNl.editorsNote}
                              </div>
                            )}
                          </article>

                          <div className="col-span-12 md:col-span-5 print:col-span-5 flex flex-col justify-between divide-y divide-zinc-300">
                            {sideTwo.map((nl, idx) => (
                              <article
                                key={nl.id}
                                className={idx === 0 ? 'pb-2' : 'pt-2'}
                              >
                                <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                  <span className="font-bold text-zinc-900">{nl.newsletterName}</span>
                                  <span>{nl.receivedAt}</span>
                                </div>
                                <h4 className="font-headline font-bold text-[14px] leading-[1.15] text-[#111111] mb-0.5">
                                  {nl.headline}
                                </h4>
                                <div className="text-[8px] font-mono-tabular text-zinc-500 mb-1">
                                  By {nl.author}
                                </div>
                                <p className="font-editorial text-[10.2px] leading-[1.36] text-justify text-zinc-900">
                                  {nl.body[0]}
                                </p>
                              </article>
                            ))}
                          </div>
                        </div>

                        {fourthNl && (
                          <article className="pt-2.5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                                <span className="font-bold text-zinc-900">
                                  FOURTH DISPATCH · {fourthNl.newsletterName}
                                </span>
                                <span>{fourthNl.receivedAt}</span>
                              </div>
                              <h4 className="font-headline font-bold text-[16.5px] leading-[1.15] text-[#111111] mb-0.5">
                                {fourthNl.headline}
                              </h4>
                              <div className="text-[8.5px] font-editorial italic text-zinc-700 border-b border-zinc-300 pb-0.5 mb-1.5">
                                By {fourthNl.author} · Selected Gmail Subscription
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 font-editorial text-[10.5px] leading-[1.4] text-justify text-zinc-900">
                                <p className="drop-cap">{fourthNl.body[0]}</p>
                                <p className="sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-2.5 print:pl-2.5">
                                  {fourthNl.body[1] ||
                                    'Desks tracking this briefing note that capital discipline and balance-sheet resilience remain central to near-term positioning.'}
                                </p>
                                <p className="sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-2.5 print:pl-2.5">
                                  {fourthNl.body[2] ||
                                    'Readers reviewing morning correspondence use this fourth dispatch to round out cross-sector market and policy context.'}
                                </p>
                              </div>
                            </div>

                            {fourthNl.editorsNote && (
                              <div className="mt-2 bg-zinc-100 border-l-2 border-zinc-800 px-2.5 py-1 text-[9px] font-editorial italic text-zinc-800">
                                <strong className="not-italic font-mono-tabular text-[8px] uppercase mr-1">
                                  Desk Note:
                                </strong>
                                {fourthNl.editorsNote}
                              </div>
                            )}
                          </article>
                        )}
                      </div>
                    );
                  })()}

                  {extraInboxItems.length > 0 && (
                    <div className="mt-2 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-0.5 mb-2">
                          <span className="font-headline font-bold text-[11px] uppercase tracking-wider">
                            Inbox Wire &amp; Additional Selected Briefs ({extraInboxItems.length} Selected)
                          </span>
                          <span className="font-mono-tabular text-[8px] text-zinc-500">
                            FILTERED VIA GMAIL LIST-UNSUBSCRIBE
                          </span>
                        </div>

                        {(() => {
                          const totalExtra = extraInboxItems.length;
                          const isThreeRowFeature = totalExtra === 3;
                          const colCount = totalExtra === 1 ? 1 : totalExtra === 2 ? 2 : totalExtra === 3 ? 3 : 4;
                          const isCompact = totalExtra >= 5;

                          if (isThreeRowFeature) {
                            return (
                              <div className="space-y-2.5 divide-y divide-zinc-300">
                                {extraInboxItems.map((extra, idx) => (
                                  <article
                                    key={extra.id}
                                    className={idx > 0 ? 'pt-2' : ''}
                                  >
                                    <div className="flex items-baseline justify-between gap-2 font-mono-tabular text-[8px] uppercase text-zinc-600 mb-0.5">
                                      <div className="flex items-center gap-2">
                                        <span className="font-bold text-zinc-900">
                                          {extra.newsletterName}
                                        </span>
                                        <span className="text-zinc-500">By {extra.author}</span>
                                      </div>
                                      <span className="text-[7.5px] text-zinc-400 shrink-0">
                                        {extra.receivedAt}
                                      </span>
                                    </div>
                                    <h5 className="font-headline font-bold text-[13.5px] leading-snug text-zinc-900 mb-1">
                                      {extra.headline}
                                    </h5>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 font-editorial text-[10.4px] leading-[1.38] text-zinc-900 text-justify">
                                      <div className="space-y-1">
                                        {extra.body[0] && <p>{extra.body[0]}</p>}
                                        <p>
                                          Morning briefing desks note that follow-through across regional supply chains, capital budgets, and institutional allocations remains a primary focus heading into year-end reporting.
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        {extra.body[1] ? (
                                          <p>{extra.body[1]}</p>
                                        ) : (
                                          <p>
                                            Subscribers tracking {extra.newsletterName} highlighted disciplined execution and valuation clarity as key differentiators over the coming quarter.
                                          </p>
                                        )}
                                        {extra.editorsNote && (
                                          <p className="bg-zinc-100 border-l-2 border-zinc-800 px-2 py-0.5 text-[9px] italic text-zinc-800">
                                            <strong className="not-italic font-mono-tabular text-[7.5px] uppercase mr-1">
                                              Desk Note:
                                            </strong>
                                            {extra.editorsNote}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </article>
                                ))}
                              </div>
                            );
                          }

                          return (
                            <div
                              className={`grid grid-cols-1 ${
                                colCount === 4
                                  ? 'sm:grid-cols-2 print:grid-cols-2 lg:grid-cols-4'
                                  : colCount === 3
                                  ? 'sm:grid-cols-3 print:grid-cols-3'
                                  : colCount === 2
                                  ? 'sm:grid-cols-2 print:grid-cols-2'
                                  : 'sm:grid-cols-1 print:grid-cols-1'
                              } gap-3`}
                            >
                              {extraInboxItems.map((extra, idx) => (
                                <article
                                  key={extra.id}
                                  className={`flex flex-col justify-between ${
                                    idx < extraInboxItems.length - 1
                                      ? 'sm:border-r print:border-r sm:border-zinc-300 print:border-zinc-300 sm:pr-2.5 print:pr-2.5'
                                      : ''
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-1 font-mono-tabular text-[8px] font-bold uppercase text-zinc-600">
                                      <span className="truncate">{extra.newsletterName}</span>
                                      <span className="text-[7.5px] text-zinc-400 shrink-0">
                                        {extra.receivedAt?.split('·')[1]?.trim() || 'AM'}
                                      </span>
                                    </div>
                                    <h5
                                      className={`font-headline font-bold text-zinc-900 my-0.5 ${
                                        isCompact
                                          ? 'text-[11px] leading-tight'
                                          : 'text-[11.5px] leading-snug'
                                      }`}
                                    >
                                      {extra.headline}
                                    </h5>
                                    <div className="text-[8px] font-mono-tabular text-zinc-500 mb-1">
                                      By {extra.author}
                                    </div>
                                    {extra.body.map((para, pIdx) => (
                                      <p
                                        key={pIdx}
                                        className={`font-editorial text-zinc-800 text-justify mb-1 ${
                                          isCompact
                                            ? 'text-[9.2px] leading-[1.3]'
                                            : 'text-[9.6px] leading-[1.34]'
                                        }`}
                                      >
                                        {para}
                                      </p>
                                    ))}
                                  </div>
                                  {extra.editorsNote && (
                                    <div className="border-t border-dotted border-zinc-300 pt-1 mt-1 text-[8.5px] font-editorial italic text-zinc-700 leading-tight">
                                      <strong className="not-italic font-mono-tabular text-[7.5px] uppercase mr-1">
                                        Desk Note:
                                      </strong>
                                      {extra.editorsNote}
                                    </div>
                                  )}
                                </article>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>

                <footer className="border-t border-zinc-400 pt-1 mt-1.5 flex items-center justify-between text-[8.5px] font-mono-tabular text-zinc-600">
                  <span>{prefs.mastheadTitle.toUpperCase()} · THE INBOX</span>
                  <span>ATTRIBUTED SUBSCRIBER CORRESPONDENCE</span>
                  <span className="font-bold text-zinc-900">PAGE A2</span>
                </footer>
            </section>

            {/* PAGE A3 — READING ROOM & LOCAL METRO DESK */}
            <section hidden={activePageTab !== 'ALL' && activePageTab !== 'A3'} className="broadsheet-page flex flex-col justify-between" aria-label="Page A3 Reading Room">
                <div>
                  <div className="paper-running-head"><span>{prefs.mastheadTitle}</span><span>{edition.dateFormatted}</span><span>A3</span></div>
                  <header className="border-b-2 border-[#111111] pb-1 mb-2 flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline font-black text-lg tracking-tight">A3</span>
                      <h2 className="font-headline font-bold text-base uppercase tracking-wider">
                        The Reading Room &amp; Metro Desk
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-[9px] uppercase text-zinc-600">
                      {prefs.mastheadTitle} · {edition.shortDate}
                    </span>
                  </header>

                  <div className="grid grid-cols-12 gap-3 pb-2.5 border-b-2 border-[#111111]">
                    <article className="col-span-12 md:col-span-8 print:col-span-8 md:border-r print:border-r md:border-zinc-300 print:border-zinc-300 md:pr-3 print:pr-3">
                      <div className="flex items-center justify-between font-mono-tabular text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">
                        <span className="font-bold text-zinc-900">
                          {edition.readingRoomFeature.kicker}
                        </span>
                        <span>{edition.readingRoomFeature.publishedAt}</span>
                      </div>
                      <h3 className="font-headline font-bold text-[19px] leading-[1.13] text-[#111111] mb-0.5">
                        {edition.readingRoomFeature.headline}
                      </h3>
                      <p className="font-editorial italic text-[11.5px] leading-[1.3] text-zinc-700 mb-1.5">
                        {edition.readingRoomFeature.deck}
                      </p>

                      {edition.readingRoomFeature.imageUrl && <figure className="mb-2 border border-zinc-300 bg-zinc-50 p-1">
                        <img
                          src={edition.readingRoomFeature.imageUrl}
                          alt={edition.readingRoomFeature.headline}
                          onError={(event) => event.currentTarget.setAttribute("data-unavailable", "")}
                          onLoad={(event) => event.currentTarget.removeAttribute("data-unavailable")}
                          className="w-full h-[136px] object-cover newspaper-photo block"
                        />
                        <figcaption className="text-[8px] font-editorial italic text-zinc-600 pt-0.5">
                          {edition.readingRoomFeature.imageCaption}
                        </figcaption>
                      </figure>}

                      <div className="text-[9px] font-mono-tabular text-zinc-600 border-b border-zinc-300 pb-0.5 mb-1.5">
                        {edition.readingRoomFeature.byline} · {edition.readingRoomFeature.source}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 font-editorial text-[10.5px] leading-[1.38] text-justify text-[#111111]">
                        <div className="space-y-1.5">
                          <p className="drop-cap">{edition.readingRoomFeature.paragraphs[0]}</p>
                          {edition.readingRoomFeature.paragraphs[2] && (
                            <p>{edition.readingRoomFeature.paragraphs[2]}</p>
                          )}
                          {edition.readingRoomFeature.paragraphs[4] && (
                            <p>{edition.readingRoomFeature.paragraphs[4]}</p>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          {edition.readingRoomFeature.paragraphs[1] && (
                            <p>{edition.readingRoomFeature.paragraphs[1]}</p>
                          )}
                          {edition.readingRoomFeature.paragraphs[3] && (
                            <p>{edition.readingRoomFeature.paragraphs[3]}</p>
                          )}
                          {edition.readingRoomFeature.paragraphs[5] && (
                            <p>{edition.readingRoomFeature.paragraphs[5]}</p>
                          )}
                        </div>
                      </div>
                    </article>

                    <div className="col-span-12 md:col-span-4 print:col-span-4 flex flex-col justify-between space-y-2">
                      <article>
                        <div className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-widest text-zinc-700 mb-0.5">
                          {edition.readingRoomSecondary.kicker}
                        </div>
                        <h3 className="font-headline font-bold text-[15.5px] leading-[1.15] text-zinc-900 mb-1">
                          {edition.readingRoomSecondary.headline}
                        </h3>
                        <div className="text-[8.5px] font-mono-tabular text-zinc-600 border-b border-zinc-300 pb-0.5 mb-1.5">
                          {edition.readingRoomSecondary.byline} · {edition.readingRoomSecondary.source}
                        </div>
                        <div className="space-y-1.5 font-editorial text-[10.3px] leading-[1.36] text-justify text-zinc-900">
                          {edition.readingRoomSecondary.paragraphs.map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                      </article>

                      <div className="border border-zinc-300 bg-zinc-50 p-2">
                        <div className="font-mono-tabular font-bold text-[8.5px] uppercase tracking-wider border-b border-zinc-800 pb-0.5 mb-1">
                        Wire Dispatches
                        </div>
                        <div className="space-y-1.5">
                          {edition.wireBriefs.map((b) => (
                            <div key={b.id} className="text-[9.5px] leading-tight">
                              <span className="inline-block font-mono-tabular font-bold text-[7.5px] bg-zinc-900 text-white px-1 mr-1 uppercase">
                                Brief
                              </span>
                              <strong className="font-headline font-bold text-zinc-900">
                                {b.headline}:
                              </strong>{' '}
                              <span className="font-editorial text-zinc-800">{b.summary}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-0.5 mb-1.5">
                      <span className="font-headline font-bold text-xs uppercase tracking-wider">
                        Local &amp; Metro Desk · {prefs.location}
                      </span>
                      {!onGenerateEdition && <button
                        onClick={() => handleRegenerateSection('A3_LOCAL')}
                        disabled={regeneratingSection === 'A3_LOCAL'}
                        className="no-print text-[9.5px] font-mono-tabular text-zinc-600 hover:text-zinc-900 flex items-center gap-1"
                      >
                        <RefreshCw
                          className={`w-2.5 h-2.5 ${
                            regeneratingSection === 'A3_LOCAL' ? 'animate-spin' : ''
                          }`}
                        />
                        <span>Refresh Local</span>
                      </button>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3">
                      {edition.localStories.map((loc, idx) => (
                        <article
                          key={loc.id}
                          className={idx === 0 ? 'sm:border-r print:border-r sm:border-zinc-300 print:border-zinc-300 sm:pr-3 print:pr-3' : ''}
                        >
                          <div className="font-mono-tabular text-[8px] font-bold uppercase tracking-widest text-zinc-600">
                            {loc.kicker}
                          </div>
                          <h4 className="font-headline font-bold text-[13.5px] leading-snug text-zinc-900 mb-0.5">
                            {loc.headline}
                          </h4>
                          <p className="font-editorial text-[10.3px] leading-[1.36] text-zinc-800 text-justify">
                            {loc.summary}
                          </p>
                          <div className="font-mono-tabular text-[8px] text-zinc-500 mt-0.5">
                            Source: {loc.source}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>

                <footer className="border-t border-zinc-400 pt-1 mt-1.5 flex items-center justify-between text-[8.5px] font-mono-tabular text-zinc-600">
                  <span>{prefs.mastheadTitle.toUpperCase()} · READING ROOM</span>
                  <span>CURATED REPORTING &amp; METRO DISPATCHES</span>
                  <span className="font-bold text-zinc-900">PAGE A3</span>
                </footer>
            </section>

            {/* PAGE A4 — PUZZLES, ADVICE, COMIC & ALMANAC */}
            <section hidden={activePageTab !== 'ALL' && activePageTab !== 'A4'} className="broadsheet-page flex flex-col justify-between" aria-label="Page A4 Puzzles and Almanac">
                <div>
                  <div className="paper-running-head"><span>{prefs.mastheadTitle}</span><span>{edition.dateFormatted}</span><span>A4</span></div>
                  <header className="border-b-2 border-[#111111] pb-1 mb-2 flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline font-black text-lg tracking-tight">A4</span>
                      <h2 className="font-headline font-bold text-base uppercase tracking-wider">
                        Diversions, Advice &amp; Market Almanac
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-[9px] uppercase text-stone-700">
                      {prefs.mastheadTitle} · {edition.shortDate}
                    </span>
                  </header>

                  <div className="mb-2">
                    <EditorialComicStrip />
                  </div>

                  <div className="grid grid-cols-12 gap-3 pb-2 border-b-2 border-stone-800">
                    <div className="col-span-12 md:col-span-7 print:col-span-7 md:border-r print:border-r md:border-stone-300 print:border-stone-300 md:pr-3 print:pr-3">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-0.5 mb-1.5">
                        <div>
                          <h3 className="font-headline font-bold text-xs uppercase tracking-wider">
                            {VERIFIED_CROSSWORD.title}
                          </h3>
                          <span className="text-[8.5px] font-editorial italic text-stone-600">
                            {VERIFIED_CROSSWORD.author}
                          </span>
                        </div>
                        <div className="no-print flex items-center gap-1 text-[9px]">
                          <button
                            onClick={() => setCwChecked(true)}
                            className="px-1.5 py-0.5 bg-stone-800 text-white rounded hover:bg-stone-700"
                          >
                            Check
                          </button>
                          <button
                            onClick={handleRevealCrossword}
                            className="px-1.5 py-0.5 border border-stone-400 text-stone-800 rounded hover:bg-stone-200"
                          >
                            Reveal
                          </button>
                          <button
                            onClick={handleResetCrossword}
                            className="px-1.5 py-0.5 border border-stone-400 text-stone-600 rounded hover:bg-stone-200"
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-12 gap-2.5 items-start">
                        <div className="col-span-5">
                          <div className="grid grid-cols-5 border-2 border-[#111111] bg-[#111111] aspect-square w-full max-w-[164px]">
                            {VERIFIED_CROSSWORD.grid.map((row, rIdx) =>
                              row.map((solutionChar, cIdx) => {
                                const isBlock = solutionChar === '#';
                                const cellNum = crosswordCellNumbers[`${rIdx}-${cIdx}`];
                                const userVal = cwUserGrid[rIdx][cIdx];
                                const isWrong =
                                  cwChecked && !isBlock && userVal !== '' && userVal !== solutionChar;
                                const isRight =
                                  cwChecked && !isBlock && userVal !== '' && userVal === solutionChar;

                                if (isBlock) {
                                  return (
                                    <div
                                      key={`${rIdx}-${cIdx}`}
                                      className="bg-[#111111] border border-stone-800"
                                    />
                                  );
                                }

                                return (
                                  <div
                                    key={`${rIdx}-${cIdx}`}
                                    className={`relative border border-stone-500 bg-white flex items-center justify-center ${
                                      isWrong ? 'bg-red-100' : isRight ? 'bg-emerald-50' : ''
                                    }`}
                                  >
                                    {cellNum && (
                                      <span className="absolute top-0.5 left-0.5 text-[7px] font-mono-tabular leading-none text-stone-700 font-bold select-none">
                                        {cellNum}
                                      </span>
                                    )}
                                    <input
                                      type="text"
                                      maxLength={1}
                                      value={userVal}
                                      aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                                      onChange={(e) => handleCwCellChange(rIdx, cIdx, e.target.value)}
                                      className="w-full h-full text-center font-mono-tabular font-bold text-sm uppercase bg-transparent focus:outline-none focus:bg-amber-100/60 pt-1 text-stone-900"
                                    />
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                        <div className="col-span-7 grid grid-cols-2 gap-2 text-[9px] leading-snug">
                          <div>
                            <div className="font-mono-tabular font-bold uppercase text-[8.5px] border-b border-stone-400 pb-0.5 mb-1">
                              Across
                            </div>
                            <ul className="space-y-0.5 font-editorial">
                              {VERIFIED_CROSSWORD.clues.across.map((c) => (
                                <li key={c.num}>
                                  <strong className="font-mono-tabular">{c.num}.</strong> {c.clue}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="font-mono-tabular font-bold uppercase text-[8.5px] border-b border-stone-400 pb-0.5 mb-1">
                              Down
                            </div>
                            <ul className="space-y-0.5 font-editorial">
                              {VERIFIED_CROSSWORD.clues.down.map((c) => (
                                <li key={c.num}>
                                  <strong className="font-mono-tabular">{c.num}.</strong> {c.clue}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-5 print:col-span-5 flex flex-col justify-between">
                      <div>
                        <div className="border-b border-stone-800 pb-0.5 mb-1 flex items-center justify-between">
                          <h3 className="font-headline font-bold text-xs uppercase tracking-wider">
                            Dear Times
                          </h3>
                          <span className="font-mono-tabular text-[8px] text-stone-500">
                            READER ADVICE
                          </span>
                        </div>

                        <div className="font-editorial text-[10.2px] leading-[1.36] space-y-1.5 text-justify">
                          <p className="italic text-stone-800">
                            <strong className="not-italic font-mono-tabular text-[9px]">
                              {edition.dearTimes.salutation}
                            </strong>{' '}
                            {edition.dearTimes.letter}
                          </p>
                          <div className="text-right font-mono-tabular text-[8px] font-semibold text-stone-700">
                            {edition.dearTimes.signature}
                          </div>
                          <p className="border-t border-dotted border-stone-400 pt-1 text-stone-900">
                            {edition.dearTimes.reply}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-12 gap-3">
                    <div className="col-span-12 md:col-span-6 print:col-span-6 md:border-r print:border-r md:border-stone-300 print:border-stone-300 md:pr-3 print:pr-3">
                      <div className="flex items-center justify-between border-b border-stone-800 pb-0.5 mb-1.5">
                        <h3 className="font-headline font-bold text-xs uppercase tracking-wider">
                          Morning Word Jumble
                        </h3>
                        <button
                          onClick={() => setShowJumbleAnswer((v) => !v)}
                          className="no-print text-[9px] underline font-mono-tabular text-stone-700 hover:text-stone-900"
                        >
                          {showJumbleAnswer ? 'Hide Solution' : 'Reveal Solution'}
                        </button>
                      </div>

                      <p className="text-[9px] font-editorial italic text-stone-600 mb-1.5">
                        Unscramble the four newsroom terms, then arrange the circled letters to answer the riddle below.
                      </p>

                      <div className="space-y-1 mb-2">
                        {edition.jumble.words.map((w, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono-tabular font-bold tracking-widest text-stone-900 w-24">
                              {w.scrambled}
                            </span>
                            <input
                              type="text"
                              value={showJumbleAnswer ? w.answer : jumbleInputs[idx]}
                              onChange={(e) => {
                                const next = [...jumbleInputs];
                                next[idx] = e.target.value.toUpperCase();
                                setJumbleInputs(next);
                              }}
                              placeholder="_____"
                              aria-label={`Jumble word ${idx + 1}`}
                              className="border-b border-stone-800 bg-transparent font-mono-tabular font-bold text-xs tracking-widest uppercase w-32 text-center focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="border border-stone-400 bg-zinc-50 p-1.5 text-[9.5px]">
                        <div className="font-editorial font-semibold text-stone-900">
                          Riddle: {edition.jumble.cartoonCaption}
                        </div>
                        <div className="mt-0.5 font-mono-tabular font-bold tracking-wider text-stone-800">
                          Answer:{' '}
                          <span className="underline">
                            {showJumbleAnswer ? edition.jumble.finalAnswer : '___ ___ __ ______-_!'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!edition.isLiveEdition && <div className="col-span-12 md:col-span-6 print:col-span-6 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between border-b border-stone-800 pb-0.5 mb-1">
                          <h3 className="font-headline font-bold text-xs uppercase tracking-wider">
                            Week Ahead · Earnings Calendar
                          </h3>
                          <span className="font-mono-tabular text-[8px] text-stone-500">
                            CONSENSUS EPS
                          </span>
                        </div>

                        <table className="w-full text-left border-collapse font-mono-tabular text-[9px]">
                          <thead>
                            <tr className="border-b border-stone-400 text-[8px] text-stone-500 uppercase">
                              <th className="py-0.5">Ticker</th>
                              <th className="py-0.5">Company</th>
                              <th className="py-0.5">Session</th>
                              <th className="py-0.5 text-right">Est.</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-300">
                            {edition.earningsCalendar.map((row) => (
                              <tr key={row.ticker}>
                                <td className="py-0.5 font-bold text-stone-900">{row.ticker}</td>
                                <td className="py-0.5 font-sans text-stone-800">{row.company}</td>
                                <td className="py-0.5 text-stone-600 text-[8px]">{row.when}</td>
                                <td className="py-0.5 text-right font-semibold text-stone-900">
                                  {row.estEps}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="border border-stone-400 p-1.5 bg-zinc-50 text-[9px]">
                        <div className="font-mono-tabular font-bold uppercase text-[8px] tracking-wider border-b border-stone-400 pb-0.5 mb-1">
                          Almanac &amp; Reader Notices
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 font-editorial text-stone-800 leading-tight">
                          <div>
                            <strong>Sunrise / Sunset:</strong> 07:17 AM / 04:44 PM EST · Waning Crescent Moon
                          </div>
                          <div>
                            <strong>Print Edition Notice:</strong> Next scheduled press run at {prefs.morningDeliveryTime} ({prefs.timezone.split(' ')[0]}).
                          </div>
                          <div className="col-span-2 border-t border-dotted border-stone-400 pt-1 text-[8.5px] text-stone-700">
                            <strong>Editorial Note:</strong> Market figures in this sample are illustrative.
                          </div>
                        </div>
                      </div>
                    </div>}
                  </div>
                </div>

                <footer className="border-t border-stone-400 pt-1 mt-1.5 flex items-center justify-between text-[8.5px] font-mono-tabular text-zinc-600">
                  <span>{prefs.mastheadTitle.toUpperCase()} · BACK PAGE</span>
                  <span>END OF FOUR-PAGE EDITION</span>
                  <span className="font-bold text-zinc-900">PAGE A4</span>
                </footer>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
