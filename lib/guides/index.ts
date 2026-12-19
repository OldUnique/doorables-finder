// Guide metadata only (safe to import from client components; article bodies live in ./content).

export type GuideMeta = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
  category: "Getting started" | "Collecting" | "Buying & trading" | "Using the vault";
  readMinutes: number;
  updated: string; // ISO date
  published?: string; // ISO date, defaults to the site launch of guides
};

export const GUIDES: GuideMeta[] = [
  {
    slug: "what-are-disney-doorables",
    title: "What Are Disney Doorables? A Beginner's Guide",
    shortTitle: "What are Doorables?",
    description:
      "New to Disney Doorables? Learn what they are, who makes them, how the door-shaped blind boxes work, and how to start a collection without overspending.",
    emoji: "🚪",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "how-doorables-mystery-packs-work",
    published: "2026-11-26",
    title: "How Doorables Mystery Packs Work (and Why the Last Figure Is So Hard)",
    shortTitle: "How mystery packs work",
    description:
      "How Doorables blind boxes, Mini Peeks, Multi Peeks and fixed sets work, the real math behind duplicates, and when to stop opening boxes and start trading.",
    emoji: "🎁",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-11-26",
  },
  {
    slug: "doorables-glossary",
    published: "2026-11-26",
    title: "Doorables Glossary: Collector Terms and Abbreviations",
    shortTitle: "Collector glossary",
    description:
      "Plain-English definitions of Doorables collector terms: Peek, Mini Peek, SE, LE, UR, chase, flocked, color reveal, ISO, NFT, lot, NIB and more.",
    emoji: "🔤",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-11-26",
  },
  {
    slug: "how-to-identify-doorables",
    title: "How to Identify Which Doorables You Have",
    shortTitle: "Identify your figures",
    description:
      "A practical method for working out which Doorables figure, series and finish you are holding, using the checklist, packaging, bases, finishes and the catalog.",
    emoji: "🔎",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "doorables-rarity-explained",
    title: "Doorables Rarity Explained: Common to Limited Edition",
    shortTitle: "Rarity explained",
    description:
      "What Common, Rare, Ultra Rare, Special Edition, Limited Edition, Exclusive and Bonus mean on a Doorables checklist, with real counts from the Adorable Vault catalog.",
    emoji: "💎",
    category: "Collecting",
    readMinutes: 7,
    updated: "2026-11-14",
  },
  {
    slug: "doorables-series-list",
    title: "Every Doorables Series and Set: A Complete Overview",
    shortTitle: "Every series and set",
    description:
      "A complete, catalog-backed overview of Disney Doorables series: the main numbered series 1 to 16, Star Wars and Marvel, themed lines, and Collection Peek sets.",
    emoji: "📚",
    category: "Collecting",
    readMinutes: 8,
    updated: "2026-11-14",
  },
  {
    slug: "doorables-series-timeline",
    published: "2026-12-11",
    title: "Disney Doorables Series Timeline and Buying Guide (Series 1 to 16)",
    shortTitle: "Series timeline & buying guide",
    description:
      "Every main Doorables series in order, from the 2018 Moose Toys launch to Series 16 Ticket to Fun: sizes, themes, chase figures and which series to collect at each stage.",
    emoji: "🗓️",
    category: "Collecting",
    readMinutes: 10,
    updated: "2026-12-11",
  },
  {
    slug: "series-15-in-full-bloom",
    published: "2026-12-19",
    title: "Disney Doorables Series 15 (In Full Bloom) Guide",
    shortTitle: "Series 15 guide",
    description:
      "Complete guide to Disney Doorables Series 15 (In Full Bloom): all 30 garden-themed figures, rarity split, the 3 Special Editions, movie variety and why it is the easiest modern wave to finish.",
    emoji: "🌸",
    category: "Getting started",
    readMinutes: 5,
    updated: "2026-12-19",
  },
  {
    slug: "series-12-pixel-perfect",
    published: "2026-12-19",
    title: "Disney Doorables Series 12 (Pixel Perfect) Guide",
    shortTitle: "Series 12 guide",
    description:
      "Deep dive into Disney Doorables Series 12 (Pixel Perfect): all 65 figures, the 8 pixelated Special Editions, 2 Limited Editions, 15 Exclusives and smart collecting tips.",
    emoji: "👾",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-12-19",
  },
  {
    slug: "star-wars-galaxy-peek-guide",
    published: "2026-12-19",
    title: "Star Wars Doorables Galaxy Peek Guide (Series 1–5)",
    shortTitle: "Star Wars Galaxy Peek",
    description:
      "Everything to know about Star Wars Doorables Galaxy Peek Series 1 through 5: all 125 figures, 4-per-capsule format, how rarity tiers changed in Series 4 and 5, and completion tips.",
    emoji: "🌌",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-12-19",
  },
  {
    slug: "series-16-ticket-to-fun",
    published: "2026-12-11",
    title: "Doorables Series 16 Ticket to Fun: Complete Collector's Deep Dive",
    shortTitle: "Series 16 deep dive",
    description:
      "Everything about Doorables Series 16 Ticket to Fun: all 50 figures by rarity, the chase figures, split pairs to know before trading, completion odds and a plan to finish it.",
    emoji: "🎪",
    category: "Collecting",
    readMinutes: 9,
    updated: "2026-12-11",
  },
  {
    slug: "doorables-completion-math",
    published: "2026-12-11",
    title: "How Many Boxes to Finish a Doorables Series? The Math Explained",
    shortTitle: "The math of finishing",
    description:
      "The coupon collector's problem in plain English, with real Doorables checklist sizes: why the last figures cost the most, how rarity changes everything, and when to trade instead.",
    emoji: "🧮",
    category: "Buying & trading",
    readMinutes: 9,
    updated: "2026-12-11",
  },
  {
    slug: "doorables-checklists-and-box-codes",
    published: "2026-12-11",
    title: "Doorables Checklists, Box Labels and Codes: What They Really Tell You",
    shortTitle: "Checklists & box codes",
    description:
      "How to read a Doorables box and checklist: series, format, figure counts, rarity keys and figure numbers, what barcodes and batch codes mean, and why coded boxes are a myth.",
    emoji: "🏷️",
    category: "Getting started",
    readMinutes: 8,
    updated: "2026-12-11",
  },
  {
    slug: "organize-and-display-doorables",
    title: "How to Organize and Display Your Doorables Collection",
    shortTitle: "Organize & display",
    description:
      "Shelf, case and storage ideas for tiny figures, plus how to sort by series, movie or color, protect finishes from dust and sunlight, and keep extras separate.",
    emoji: "🗂️",
    category: "Collecting",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "caring-for-doorables",
    published: "2026-11-26",
    title: "How to Clean, Store and Care for Doorables",
    shortTitle: "Clean & care",
    description:
      "How to dust, wash and store Doorables safely, with care tips for flocked, metallic, glitter, color reveal and glow figures, plus how to avoid sun and heat damage.",
    emoji: "🧼",
    category: "Collecting",
    readMinutes: 6,
    updated: "2026-11-26",
  },
  {
    slug: "trading-and-selling-doorables",
    title: "Trading and Selling Doorables Safely",
    shortTitle: "Trade & sell safely",
    description:
      "How to trade and sell Doorables without getting burned: pricing extras fairly, clear photos and descriptions, safe payment and shipping, and red flags to watch for.",
    emoji: "🤝",
    category: "Buying & trading",
    readMinutes: 7,
    updated: "2026-11-14",
  },
  {
    slug: "finding-rare-doorables",
    title: "Where to Buy Doorables and How to Find Rare Figures",
    shortTitle: "Where to buy & hunt",
    description:
      "Where Doorables are sold, how pack sizes compare, and realistic strategies for finding rare, Special Edition and chase figures without wasting money.",
    emoji: "🛒",
    category: "Buying & trading",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "doorables-collecting-on-a-budget",
    published: "2026-11-26",
    title: "Collecting Doorables on a Budget",
    shortTitle: "Collect on a budget",
    description:
      "Practical ways to keep Doorables affordable: focused collecting goals, monthly budgets, cost per figure, making duplicates pay, and buying singles without overpaying.",
    emoji: "💰",
    category: "Buying & trading",
    readMinutes: 5,
    updated: "2026-11-26",
  },
  {
    slug: "spot-fake-damaged-doorables",
    title: "How to Spot Fake and Damaged Doorables",
    shortTitle: "Spot fakes & damage",
    description:
      "How to tell a counterfeit or damaged Doorable from a normal factory variation, what to check before buying second-hand, and what to do if you receive a fake.",
    emoji: "🕵️",
    category: "Buying & trading",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "doorables-for-parents",
    title: "Doorables for Parents: Kids, Collecting and Keeping It Fun",
    shortTitle: "A guide for parents",
    description:
      "A parent's guide to Disney Doorables: age labels and small parts, budgets, handling duplicates and disappointment, and turning collecting into reading, sorting and trading skills.",
    emoji: "👨‍👩‍👧",
    category: "Getting started",
    readMinutes: 6,
    updated: "2026-11-14",
  },
  {
    slug: "how-to-use-adorable-vault",
    title: "How to Use Adorable Vault to Track Your Collection",
    shortTitle: "Using Adorable Vault",
    description:
      "A step-by-step walkthrough of Adorable Vault: tracking quantities as Have, Need and Extra, filters, series progress, your public collector page, and listing extras.",
    emoji: "💜",
    category: "Using the vault",
    readMinutes: 6,
    updated: "2026-11-14",
  },
];

export function getGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
