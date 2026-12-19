// Server-side catalog helpers for the public, indexable series pages and the series guide.
// Uses the public anon key only and never throws, so pages still render if Supabase is down.

export type CatalogFigure = {
  id: string;
  name: string;
  series: string;
  subcategory: string;
  rarity: string;
  movie: string;
  image: string | null;
};

export type SeriesSummary = {
  name: string;
  slug: string;
  group: SeriesGroup;
  count: number;
  subcategories: string[];
  rarityCounts: { rarity: string; count: number }[];
  topMovies: { movie: string; count: number }[];
  movieCount: number;
  image: string | null;
};

export type SeriesGroup = "main" | "starwars-marvel" | "lines" | "sets";

export function seriesSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mainSeriesNumber(name: string) {
  const match = /^series\s+(\d+)$/i.exec(name.trim());
  return match ? Number(match[1]) : null;
}

const RARITY_ORDER = [
  "Common",
  "Rare",
  "Super Rare",
  "Ultra Rare",
  "Special Edition",
  "Limited Edition",
  "Exclusive",
  "Bonus",
  "Unknown",
];

export function rarityRank(rarity: string) {
  const i = RARITY_ORDER.indexOf(rarity);
  return i === -1 ? RARITY_ORDER.length : i;
}

function groupFor(name: string, figures: CatalogFigure[]): SeriesGroup {
  if (mainSeriesNumber(name) !== null) return "main";
  if (/star wars|galactic|ewok|marvel|spider|fantastic four/i.test(name)) return "starwars-marvel";
  // Blind-box style lines have Common/Rare tiers; fixed sets are all Exclusive/Bonus.
  const blind = figures.some((f) => /common|rare/i.test(f.rarity));
  return blind ? "lines" : "sets";
}

function clean(value: unknown) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

type Row = {
  id: string;
  name: string | null;
  series: string | null;
  subcategory: string | null;
  rarity: string | null;
  movie: string | null;
  image_url: string | null;
};

export async function getCatalog(): Promise<CatalogFigure[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !key) return [];

  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const pages = await Promise.all(
    Array.from({ length: 5 }, async (_, i) => {
      try {
        const res = await fetch(
          `${url}/rest/v1/doorables?select=id,name,series,subcategory,rarity,movie,image_url&order=id.asc&limit=1000&offset=${i * 1000}`,
          { headers, next: { revalidate: 3600, tags: ["catalog"] } }
        );
        if (!res.ok) return [] as Row[];
        return (await res.json()) as Row[];
      } catch {
        return [] as Row[];
      }
    })
  );

  return pages.flat().map((r) => {
    const image = clean(r.image_url);
    return {
      id: r.id,
      name: clean(r.name),
      series: clean(r.series) || "Unassigned",
      subcategory: clean(r.subcategory),
      rarity: clean(r.rarity) || "Unknown",
      movie: clean(r.movie),
      image: /^https:\/\//.test(image) ? image : null,
    };
  });
}

export function summarizeSeries(figures: CatalogFigure[]): SeriesSummary[] {
  const bySeries = new Map<string, CatalogFigure[]>();
  for (const f of figures) {
    const list = bySeries.get(f.series) || [];
    list.push(f);
    bySeries.set(f.series, list);
  }

  const out: SeriesSummary[] = [];
  for (const [name, list] of bySeries) {
    const rarity = new Map<string, number>();
    const movies = new Map<string, number>();
    const subs = new Set<string>();
    for (const f of list) {
      rarity.set(f.rarity, (rarity.get(f.rarity) || 0) + 1);
      if (f.movie) movies.set(f.movie, (movies.get(f.movie) || 0) + 1);
      if (f.subcategory) subs.add(f.subcategory);
    }
    out.push({
      name,
      slug: seriesSlug(name),
      group: groupFor(name, list),
      count: list.length,
      subcategories: Array.from(subs).sort(),
      rarityCounts: Array.from(rarity, ([r, c]) => ({ rarity: r, count: c })).sort(
        (a, b) => rarityRank(a.rarity) - rarityRank(b.rarity)
      ),
      topMovies: Array.from(movies, ([m, c]) => ({ movie: m, count: c }))
        .sort((a, b) => b.count - a.count || a.movie.localeCompare(b.movie))
        .slice(0, 8),
      movieCount: movies.size,
      image: list.find((f) => f.image)?.image || null,
    });
  }

  return out.sort((a, b) => {
    const an = mainSeriesNumber(a.name);
    const bn = mainSeriesNumber(b.name);
    if (an !== null && bn !== null) return an - bn;
    if (an !== null) return -1;
    if (bn !== null) return 1;
    return b.count - a.count || a.name.localeCompare(b.name);
  });
}

export const SERIES_GROUP_LABELS: Record<SeriesGroup, { title: string; text: string }> = {
  main: {
    title: "Main numbered series",
    text: "The core blind-box waves, from the original 2018 release through the newest numbered series.",
  },
  "starwars-marvel": {
    title: "Star Wars and Marvel",
    text: "Galaxy Peek, Galactic Cruisers, Marvel and other non-princess-and-Pixar lines.",
  },
  lines: {
    title: "Themed blind-box lines",
    text: "Spin-off lines with their own Common, Rare and Ultra Rare checklists, like Let's Go, Academy, Costume Cuties and seasonal releases.",
  },
  sets: {
    title: "Collection Peeks and fixed sets",
    text: "Sets where every figure is in the box, often store exclusives, advent calendars and anniversary releases.",
  },
};

// Short, sourced notes for well-documented series. Everything else on a series page is generated from the catalog.
export const SERIES_NOTES: Record<string, string> = {
  "Series 1":
    "Series 1 is where Doorables began. The line was launched by Moose Toys in August 2018, built around tiny figures with glittery eyes hidden behind door-shaped packaging. Series 1 and 2 are the only main series made by Moose Toys before Just Play relaunched the brand in 2019, which is why collectors often call them the Moose series.",
  "Series 2":
    "Series 2 was the second and final main wave from Moose Toys, adding more characters to the original 2018 launch before Just Play took over the brand and relaunched it in 2019.",
  "Series 3":
    "Series 3 was the first main series after Just Play relaunched Doorables in 2019. Collector checklists describe it as bringing back favorites from the first two series, including glitter variants.",
  "Series 6":
    "Series 6 introduced the Magic Key, a packaging feature where you count Hidden Mickeys behind the door to learn how many figures are in the box. Just Play's description highlights jeweled princesses, pearlized Little Mermaid figures and flocked Winnie the Pooh characters.",
  "Series 7":
    "Series 7 is known for its Special Edition Color Reveal figures, which change to one of two possible designs when dipped in cold water. Just Play's listing also calls out metallic Incredibles figures and pearlized translucent Inside Out figures.",
  "Series 10":
    "Series 10 celebrated Disney's 100th anniversary in 2023, which is why its theme is Celebrate 100 Years. Its Special Edition figures have a platinum finish, and collector checklists list a platinum Mickey Mouse Limited Edition reported to be limited to 100 pieces.",
  "Series 11":
    "Series 11, Technicolor Takeover, gives its Special Edition figures a full rainbow of colors.",
  "Series 12":
    "Series 12, Pixel Perfect, gave its Special Edition figures a pixelated look, a first for the line. Collector checklists date it to August 2024.",
  "Series 13":
    "Series 13, Remember When, pairs grown-up versions of characters with younger versions of themselves.",
  "Series 14":
    "Series 14, Let's Party, spreads its figures across several party themes, from pool parties to tea parties.",
  "Series 15":
    "Series 15, In Full Bloom, is a garden theme with figures in flowerpots, topiaries and blooms.",
  "Series 16":
    "Series 16, Ticket to Fun, is a festival and amusement-park theme released in July 2026. Just Play splits it into five zones: Perfect Prizes, Amazing Amusements, All Fun & Games, Enchanted Entertainers and Festival Foodies. Every figure comes with a pop-on base, and some connect, like the Stitch, Angel and Leroy coaster cars. The Special Edition chases have iridescent, scented, flocked or glow-in-the-dark finishes.",
  "Star Wars":
    "Star Wars Doorables launched in 2024 with Galaxy Peek capsules from Just Play. Each numbered Galaxy Peek series has 25 figures packed 4 per capsule across iconic Star Wars films and Disney+ series. In this catalog all five numbered Galaxy Peek waves (125 figures total) are grouped under Star Wars with each series listed as a subcategory.",
  "Marvel":
    "Marvel Doorables from Just Play span three 25-figure blind waves in this catalog (75 figures total): Series 1 Wave 1, Series 2, and the 2026 Marvel Doorables Action Peek capsules. Action Peek packs 4 action-posed figures per interdimensional-portal capsule and includes 5 Vibranium Special Edition chases.",
  "Let's Go":
    "Disney Doorables Let's Go Around the World is Just Play's travel-themed blind-box line, packaged behind airplane doors with getaway themes including camping, tropical, international, amusement, and snow vacations. The catalog tracks 80 figures across Series 1 (40 figures) and Series 2 (40 figures).",
  "Academy":
    "Disney Doorables Academy is Just Play's back-to-school spin-off line, featuring classroom, locker, and school-spirit styling. The catalog tracks 67 figures across the 45-figure main blind-box wave, 15 Surprise Locker figures, and the 7-figure Pep Rally exclusive set.",
  "Costume Foodies":
    "Costume Foodies is a 36-figure line of characters dressed as food. Only the figures that Just Play and Disney Store have officially named are in the catalog so far; the rest will be added when a full list is published.",
};

// Indexing policy: only series pages with real depth go to search engines.
// A page is indexable when it has a sourced editorial note or a large checklist (30+ figures).
// Smaller sets stay reachable for visitors but are marked noindex and left out of the sitemap,
// so crawlers spend their time on the richest pages instead of near-identical small set pages.
export const INDEXABLE_MIN_FIGURES = 30;

export function isIndexableSeries(s: Pick<SeriesSummary, "name" | "count">) {
  return Boolean(SERIES_NOTES[s.name]) || s.count >= INDEXABLE_MIN_FIGURES;
}

// Compact, client-safe series data for the collector tools.
export type ToolTier = { rarity: string; count: number; photos: number };
export type ToolSeries = {
  key: string; // unique id: series slug, plus subcategory slug for multi-wave lines
  slug: string; // series page slug
  name: string; // display name
  series: string;
  wave: string;
  group: SeriesGroup;
  count: number;
  movieCount: number;
  photos: number;
  blind: boolean;
  tiers: ToolTier[];
};

function tiersFor(list: CatalogFigure[]): ToolTier[] {
  const m = new Map<string, ToolTier>();
  for (const f of list) {
    const t = m.get(f.rarity) || { rarity: f.rarity, count: 0, photos: 0 };
    t.count += 1;
    if (f.image) t.photos += 1;
    m.set(f.rarity, t);
  }
  return Array.from(m.values()).sort((a, b) => rarityRank(a.rarity) - rarityRank(b.rarity));
}

export function toolSeries(figures: CatalogFigure[]): ToolSeries[] {
  const summaries = summarizeSeries(figures);
  const out: ToolSeries[] = [];
  for (const s of summaries) {
    const list = figures.filter((f) => f.series === s.name);
    const make = (wave: string, items: CatalogFigure[]): ToolSeries => ({
      key: wave ? `${s.slug}--${seriesSlug(wave)}` : s.slug,
      slug: s.slug,
      name: wave ? `${s.name}: ${wave}` : s.name,
      series: s.name,
      wave,
      group: s.group,
      count: items.length,
      movieCount: new Set(items.map((f) => f.movie).filter(Boolean)).size,
      photos: items.filter((f) => f.image).length,
      blind: items.some((f) => /common|rare/i.test(f.rarity)),
      tiers: tiersFor(items),
    });
    if (s.subcategories.length > 1) {
      for (const sub of s.subcategories) {
        const items = list.filter((f) => f.subcategory === sub);
        if (items.length >= 4) out.push(make(sub, items));
      }
      const loose = list.filter((f) => !f.subcategory);
      if (loose.length >= 4) out.push(make("Main line", loose));
    } else {
      out.push(make("", list));
    }
  }
  return out;
}
