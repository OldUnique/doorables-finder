import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata, SITE_URL } from "../../../lib/seo";
import {
  getCatalog,
  mainSeriesNumber,
  isIndexableSeries,
  rarityRank,
  summarizeSeries,
  SERIES_GROUP_LABELS,
  SERIES_NOTES,
  type CatalogFigure,
  type SeriesSummary,
} from "../../../lib/catalog";
import "../../content.css";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const series = summarizeSeries(await getCatalog());
  return series.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const figures = await getCatalog();
  const all = summarizeSeries(figures);
  const summary = all.find((s) => s.slug === slug) || null;
  const list = summary ? figures.filter((f) => f.series === summary.name) : [];
  return { all, summary, list };
}

function seriesTitle(s: SeriesSummary) {
  const theme = mainSeriesNumber(s.name) !== null && s.subcategories.length === 1 ? ` (${s.subcategories[0]})` : "";
  return `Doorables ${s.name}${theme} Checklist`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { summary } = await load(slug);
  if (!summary) return { title: "Series not found", robots: { index: false } };
  const top = summary.topMovies.slice(0, 3).map((m) => m.movie).join(", ");
  return pageMetadata({
    noIndex: !isIndexableSeries(summary),
    title: seriesTitle(summary),
    description: `Full Disney Doorables ${summary.name} checklist: all ${summary.count} figures with rarity${
      top ? `, featuring ${top}` : ""
    }. Track what you have and need free on Adorable Vault.`,
    path: `/series/${summary.slug}`,
  });
}

function joinList(items: string[]) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function describe(s: SeriesSummary, list: CatalogFigure[]) {
  const paras: string[] = [];
  const isMain = mainSeriesNumber(s.name) !== null;

  let first = `${s.name} has ${s.count} figure${s.count === 1 ? "" : "s"} in the Adorable Vault catalog.`;
  if (isMain && s.subcategories.length === 1) first += ` Its theme is ${s.subcategories[0]}.`;
  else if (s.subcategories.length > 1) first += ` The catalog groups them as ${joinList(s.subcategories)}.`;

  const known = s.rarityCounts.filter((r) => r.rarity !== "Unknown");
  if (known.length) {
    first += ` The checklist breaks down as ${joinList(known.map((r) => `${r.count} ${r.rarity}`))}.`;
  }
  const unknown = s.rarityCounts.find((r) => r.rarity === "Unknown");
  if (unknown) {
    first += ` ${unknown.count} figure${unknown.count === 1 ? " has" : "s have"} no confirmed rarity yet, so ${
      unknown.count === 1 ? "it shows" : "they show"
    } as Unknown until a reliable checklist is published.`;
  }
  paras.push(first);

  if (s.topMovies.length) {
    const lead = s.topMovies.slice(0, 4).map((m) => `${m.movie} (${m.count})`);
    paras.push(
      `Characters come from ${s.movieCount} different ${s.movieCount === 1 ? "movie or franchise" : "movies and franchises"}${
        s.movieCount > 1 ? `, led by ${joinList(lead)}` : `: ${s.topMovies[0].movie}`
      }.`
    );
  }

  const groupText: Record<SeriesSummary["group"], string> = {
    main: `As one of the main numbered series, ${s.name} was sold in blind packaging, so most collectors complete it through a mix of opening boxes and trading duplicates for the figures they still need. The rarest figures, usually the Ultra Rares, Special Editions and any Limited Edition, tend to be the last ones missing.`,
    "starwars-marvel": `${s.name} is part of the Star Wars and Marvel side of Doorables, which uses its own series numbering separate from the main Doorables series.`,
    lines: `${s.name} is a themed line with its own checklist and rarity tiers, separate from the main numbered series. Smaller lines like this are a popular way to complete a full set without the cost of a large main series.`,
    sets: `Its figures are labeled ${joinList(
      s.rarityCounts.map((r) => r.rarity)
    )}, which in Doorables checklists usually means they came in a fixed set, such as a Collection Peek, calendar or store exclusive, rather than regular blind boxes. Fixed sets can be hard to find once they leave stores.`,
  };
  paras.push(groupText[s.group]);

  return paras;
}


const CHASE_SET = new Set(["Ultra Rare", "Special Edition", "Limited Edition", "Super Rare"]);

function chaseCount(s: SeriesSummary) {
  return s.rarityCounts.filter((r) => CHASE_SET.has(r.rarity)).reduce((a, r) => a + r.count, 0);
}

function ordinal(n: number) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] || "th"}`;
}

// Data-driven comparison with the series' peers, so every page says something specific about its own checklist.
function compare(s: SeriesSummary, all: SeriesSummary[]) {
  const peers = all.filter((p) => p.group === s.group);
  if (peers.length < 3) return "";
  const GROUP_NOUN: Record<SeriesSummary["group"], string> = {
    main: "main numbered series",
    "starwars-marvel": "Star Wars and Marvel lines",
    lines: "themed blind-box lines",
    sets: "fixed sets",
  };
  const groupName = GROUP_NOUN[s.group];
  const bySize = [...peers].sort((a, b) => b.count - a.count);
  const rank = bySize.findIndex((p) => p.slug === s.slug) + 1;
  const sizes = peers.map((p) => p.count);
  const parts: string[] = [];
  parts.push(
    `With ${s.count} figures, ${s.name} is the ${rank === 1 ? "largest" : `${ordinal(rank)} largest`} of the ${peers.length} ${groupName} in the catalog, which range from ${Math.min(...sizes)} to ${Math.max(...sizes)} figures.`
  );
  const chase = chaseCount(s);
  const blindPeers = peers.filter((p) => chaseCount(p) > 0);
  if (chase > 0 && blindPeers.length >= 3) {
    const share = (chase / s.count) * 100;
    const avg = (blindPeers.reduce((a, p) => a + chaseCount(p) / p.count, 0) / blindPeers.length) * 100;
    const diff = share - avg;
    const verdict = Math.abs(diff) < 3 ? "close to the average" : diff > 0 ? "above the average" : "below the average";
    parts.push(
      `${chase} of its figures (${share.toFixed(0)}%) are chase tiers (Ultra Rare or rarer), ${verdict} of ${avg.toFixed(0)}% for comparable ${groupName}.`
    );
  }
  if (s.movieCount > 1) {
    const moreMovies = peers.filter((p) => p.movieCount > s.movieCount).length;
    parts.push(
      moreMovies === 0
        ? `It draws on more movies and franchises (${s.movieCount}) than any other of the ${groupName}.`
        : `Its ${s.movieCount} movies and franchises put it ${ordinal(moreMovies + 1)} for variety among the ${groupName}.`
    );
  }
  return parts.join(" ");
}

const CHASE_TIERS = ["Ultra Rare", "Special Edition", "Limited Edition", "Super Rare"];

function baseName(name: string) {
  return name.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

function namesFor(list: CatalogFigure[], limit = 12) {
  const names = list.map((f) => f.name);
  if (names.length <= limit) return joinList(names);
  return `${names.slice(0, limit).join(", ")} and ${names.length - limit} more`;
}

// Expected number of figures needed to complete an n-figure set if every figure were equally likely (n * H_n).
function equalOddsCompletion(n: number) {
  let h = 0;
  for (let k = 1; k <= n; k++) h += 1 / k;
  return Math.round(n * h);
}

function insights(s: SeriesSummary, list: CatalogFigure[]) {
  const blind = s.group !== "sets";
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
  const chaseGroups = CHASE_TIERS.map((tier) => ({ tier, figs: sorted.filter((f) => f.rarity === tier) })).filter(
    (g) => g.figs.length
  );
  const bonus = sorted.filter((f) => f.rarity === "Bonus");

  const byMovie = s.topMovies
    .filter((m) => m.count >= 2)
    .slice(0, 5)
    .map((m) => ({ movie: m.movie, figs: sorted.filter((f) => f.movie === m.movie) }));

  const versions = new Map<string, CatalogFigure[]>();
  for (const f of sorted) {
    const key = baseName(f.name);
    versions.set(key, [...(versions.get(key) || []), f]);
  }
  const repeats = Array.from(versions.values())
    .filter((v) => v.length > 1)
    .sort((a, b) => b.length - a.length || a[0].name.localeCompare(b[0].name))
    .slice(0, 8);

  const faq: { q: string; a: string }[] = [];
  faq.push({
    q: `How many figures are in Doorables ${s.name}?`,
    a: `The Adorable Vault catalog lists ${s.count} figure${s.count === 1 ? "" : "s"} in ${s.name}${
      s.rarityCounts.length ? `: ${joinList(s.rarityCounts.map((r) => `${r.count} ${r.rarity}`))}` : ""
    }.`,
  });
  if (chaseGroups.length) {
    faq.push({
      q: `What are the rarest figures in ${s.name}?`,
      a: chaseGroups
        .slice()
        .reverse()
        .map((g) => `The ${g.tier} figure${g.figs.length === 1 ? " is" : "s are"} ${namesFor(g.figs, 10)}.`)
        .join(" "),
    });
  } else if (bonus.length) {
    faq.push({
      q: `Does ${s.name} have a bonus figure?`,
      a: `Yes. The catalog lists ${namesFor(bonus)} as ${bonus.length === 1 ? "the Bonus figure" : "Bonus figures"}.`,
    });
  }
  if (s.topMovies.length) {
    faq.push({
      q: `Which movies are in ${s.name}?`,
      a:
        s.movieCount === 1
          ? `Every figure in ${s.name} is from ${s.topMovies[0].movie}.`
          : `${s.name} has characters from ${s.movieCount} movies and franchises. The biggest groups are ${joinList(
              s.topMovies.slice(0, 5).map((m) => `${m.movie} (${m.count})`)
            )}.`,
    });
  }
  faq.push({
    q: `How do I complete ${s.name}?`,
    a: blind
      ? `Open blind boxes while most of the checklist is still missing, then switch to trading your duplicates once most new boxes give you figures you already have, and buy single figures for the last few chase figures. Tracking what you own makes it easy to see what to trade.`
      : `${s.name} is a fixed set, so the simplest way to complete it is to buy the full set while it is still in stores. After it sells out, look for the set or the individual figures from other collectors, and check for fakes before you buy.`,
  });

  return { blind, chaseGroups, bonus, byMovie, repeats, faq, completion: blind && s.count >= 5 && s.subcategories.length <= 1 ? equalOddsCompletion(s.count) : 0 };
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  const { all, summary, list } = await load(slug);
  if (!summary) notFound();

  const figures = [...list].sort(
    (a, b) => rarityRank(a.rarity) - rarityRank(b.rarity) || a.movie.localeCompare(b.movie) || a.name.localeCompare(b.name)
  );
  const note = SERIES_NOTES[summary.name];
  const paras = describe(summary, list);
  const comparison = compare(summary, all);
  const withPhotos = list.filter((f) => f.image).length;
  const info = insights(summary, list);

  const groupPeers = all.filter((s) => s.group === summary.group && s.slug !== summary.slug);
  const idx = all.findIndex((s) => s.slug === summary.slug);
  const isMain = summary.group === "main";
  const prev = isMain ? all[idx - 1] && all[idx - 1].group === "main" ? all[idx - 1] : null : null;
  const next = isMain ? all[idx + 1] && all[idx + 1].group === "main" ? all[idx + 1] : null : null;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Disney Doorables ${summary.name} checklist`,
      numberOfItems: figures.length,
      itemListElement: figures.slice(0, 100).map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Series", item: `${SITE_URL}/series` },
        { "@type": "ListItem", position: 3, name: summary.name, item: `${SITE_URL}/series/${summary.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: info.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="cvPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="cvCrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/series">Series & sets</Link>
        <span aria-hidden="true">›</span>
        <span>{summary.name}</span>
      </nav>

      <header className="cvHero">
        <div className="cvEyebrow">🗂️ {SERIES_GROUP_LABELS[summary.group].title}</div>
        <h1 className="cvTitle">{seriesTitle(summary).replace(/ Checklist$/, "")}</h1>
        <div className="cvStats">
          <div className="cvStat"><strong>{summary.count}</strong><span>Figures</span></div>
          {summary.rarityCounts.slice(0, 5).map((r) => (
            <div key={r.rarity} className="cvStat"><strong>{r.count}</strong><span>{r.rarity}</span></div>
          ))}
        </div>
      </header>

      <div className="cvLayout">
        <article className="cvArticle">
          <div className="cvProse">
            {note && <p>{note}</p>}
            {paras.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {comparison && <p>{comparison}</p>}
            <p>
              Want to know what the rarity labels mean? See <Link href="/guides/doorables-rarity-explained">Doorables rarity explained</Link>.
              Not sure which version of a character you have? Try <Link href="/guides/how-to-identify-doorables">how to identify your Doorables</Link>.
            </p>

            {info.chaseGroups.length > 0 && (
              <>
                <h2 id="chase">The chase figures</h2>
                <p>
                  These are the figures most collectors end up hunting for in {summary.name}, from the hardest to find down:
                </p>
                <ul>
                  {[...info.chaseGroups].reverse().map((g) => (
                    <li key={g.tier}>
                      <strong>{g.tier}{g.figs.length === 1 ? "" : "s"} ({g.figs.length}):</strong> {namesFor(g.figs, 20)}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {info.chaseGroups.length === 0 && info.bonus.length > 0 && (
              <>
                <h2 id="bonus">The bonus figure{info.bonus.length === 1 ? "" : "s"}</h2>
                <p>
                  {summary.name} includes {namesFor(info.bonus)} as {info.bonus.length === 1 ? "a Bonus figure" : "Bonus figures"},
                  which fixed-set checklists use for an extra figure packed with the main lineup.
                </p>
              </>
            )}

            {info.byMovie.length > 1 && (
              <>
                <h2 id="characters">Characters by movie</h2>
                <ul>
                  {info.byMovie.map((m) => (
                    <li key={m.movie}>
                      <strong>{m.movie}:</strong> {namesFor(m.figs, 10)}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {info.repeats.length > 0 && (
              <>
                <h2 id="versions">Characters with more than one version</h2>
                <p>
                  Some characters appear more than once in {summary.name}, usually with a different pose, outfit, finish or
                  rarity. Check carefully which version you have before you trade:
                </p>
                <ul>
                  {info.repeats.map((v) => (
                    <li key={v[0].id}>
                      {joinList(v.map((f) => `${f.name} (${f.rarity})`))}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 id="tips">Collecting tips for {summary.name}</h2>
            {info.blind ? (
              <p>
                {info.completion > 0 && (
                  <>
                    Even if every figure were packed equally often, finishing a {summary.count}-figure blind series by
                    opening boxes alone would take about {info.completion} figures on average, and rarer tiers push that
                    higher.{" "}
                  </>
                )}
                The efficient approach is to open boxes early, track every figure you get, trade your duplicates once
                most new figures are repeats, and buy single figures for the last few chases. The{" "}
                <Link href="/guides/how-doorables-mystery-packs-work">mystery packs guide</Link> explains why.
              </p>
            ) : null}
            {info.blind ? (
              <aside className="cvCallout">
                🧮 <strong>Plan your budget:</strong> enter how many {summary.name} figures you already have in the{" "}
                <Link href={`/tools/completion-calculator?series=${summary.slug}`}>completion calculator</Link> to see how
                many more figures and boxes finishing it is likely to take, or compare it with other lines in the{" "}
                <Link href="/tools/series-explorer">series explorer</Link>.
              </aside>
            ) : (
              <p>
                Because {summary.name} is a fixed set, you know what you are getting and there are no duplicates. Sets
                like this are often sold for a limited time or by a single store, so they can be harder to find later
                than blind-box figures. If you are buying it second-hand, compare the figures against the checklist
                below and read <Link href="/guides/spot-fake-damaged-doorables">how to spot fakes</Link> first.
              </p>
            )}

            {summary.topMovies.length > 1 && (
              <>
                <h2 id="movies">Movies and franchises</h2>
                <div className="cvChips">
                  {summary.topMovies.map((m) => (
                    <span key={m.movie} className="cvChip">{m.movie} · {m.count}</span>
                  ))}
                </div>
              </>
            )}

            <h2 id="checklist">Full {summary.name} checklist</h2>
            <p>
              All {figures.length} figures, sorted by rarity and then by movie.{" "}
              {withPhotos === list.length
                ? "Every figure has a verified catalog photo."
                : withPhotos > 0
                ? `${withPhotos} have a verified catalog photo; the rest are waiting for a collector photo we can confirm.`
                : "We only show photos we can confirm are the right figure, so this checklist is names-only for now."}
            </p>
          </div>

          <div className="cvFigures">
            {figures.map((f) => (
              <div key={f.id} className="cvFigure">
                <div className="cvFigureImg">
                  {f.image ? <img src={f.image} alt={`${f.name} Doorable`} loading="lazy" decoding="async" /> : <span aria-hidden="true">💜</span>}
                </div>
                <span className="cvRarity" data-r={f.rarity}>{f.rarity}</span>
                <div className="cvFigureName">{f.name}</div>
                <div className="cvFigureMeta">
                  {[f.movie, summary.subcategories.length > 1 ? f.subcategory : ""].filter(Boolean).join(" · ") || "\u00a0"}
                </div>
              </div>
            ))}
          </div>
          <div className="cvProse" style={{ marginTop: 22 }}>
            <h2 id="faq">{summary.name} FAQ</h2>
            {info.faq.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </article>

        <aside className="cvSide">
          <div className="cvBox">
            <div className="cvBoxTitle">Track {summary.name}</div>
            <div className="cvBoxText">
              Mark what you have, need and can trade from this series, and watch your progress bar fill up. Free for every collector.
            </div>
            <div className="cvBtnRow">
              <Link href={`/collection?series=${encodeURIComponent(summary.name)}`} className="cvBtn">Open in tracker</Link>
              <Link href={`/tools/printable-checklist?series=${summary.slug}`} className="cvBtn cvBtnGhost">Print checklist</Link>
            </div>
          </div>
          {(prev || next) && (
            <div className="cvBox">
              <div className="cvBoxTitle">Main series</div>
              <div className="cvChips">
                {prev && <Link className="cvChip" href={`/series/${prev.slug}`}>← {prev.name}</Link>}
                {next && <Link className="cvChip" href={`/series/${next.slug}`}>{next.name} →</Link>}
              </div>
            </div>
          )}
          {groupPeers.length > 0 && (
            <div className="cvBox">
              <div className="cvBoxTitle">More {SERIES_GROUP_LABELS[summary.group].title.toLowerCase()}</div>
              <div className="cvChips">
                {groupPeers.slice(0, 12).map((s) => (
                  <Link key={s.slug} className="cvChip" href={`/series/${s.slug}`}>{s.name}</Link>
                ))}
              </div>
            </div>
          )}
          <div className="cvBox">
            <div className="cvBoxTitle">Helpful guides</div>
            <ul className="cvToc">
              <li><Link href="/guides/doorables-rarity-explained">Rarity explained</Link></li>
              <li><Link href="/guides/how-to-identify-doorables">Identify your figures</Link></li>
              <li><Link href="/guides/how-doorables-mystery-packs-work">How mystery packs work</Link></li>
              <li><Link href="/guides/spot-fake-damaged-doorables">Spot fakes and damage</Link></li>
              <li><Link href="/faq">Doorables FAQ</Link></li>
            </ul>
          </div>
        </aside>
      </div>

      <p className="cvFine">
        Checklist data comes from the Adorable Vault catalog and published collector checklists. Spot a mistake or a
        missing figure? Let us know on the <Link className="cvLink" href="/feedback">feedback page</Link>. Adorable Vault is
        fan-made and not affiliated with Disney or Just Play.
      </p>
    </div>
  );
}
