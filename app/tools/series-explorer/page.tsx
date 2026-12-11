import type { Metadata } from "next";
import Link from "next/link";
import SeriesExplorer from "./SeriesExplorer";
import { getCatalog, toolSeries } from "../../../lib/catalog";
import { pageMetadata, SITE_URL } from "../../../lib/seo";
import "../../content.css";
import "../tools.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Doorables Series & Rarity Explorer: Compare Every Series",
  description:
    "Compare every Disney Doorables series, wave and set side by side: checklist size, chase figures, Special and Limited Editions, movie variety and how hard each one is to finish.",
  path: "/tools/series-explorer",
});

const CHASE = new Set(["Ultra Rare", "Super Rare", "Special Edition", "Limited Edition"]);

export default async function ExplorerPage() {
  const figures = await getCatalog();
  const series = toolSeries(figures);
  const main = series.filter((s) => s.group === "main");
  const chaseOf = (s: (typeof series)[number]) => s.tiers.filter((t) => CHASE.has(t.rarity)).reduce((a, t) => a + t.count, 0);
  const biggest = [...main].sort((a, b) => b.count - a.count)[0];
  const smallest = [...main].sort((a, b) => a.count - b.count)[0];
  const chasiest = [...main].sort((a, b) => chaseOf(b) / b.count - chaseOf(a) / a.count)[0];
  const leSeries = main.filter((s) => s.tiers.some((t) => t.rarity === "Limited Edition"));
  const fixed = series.filter((s) => !s.blind);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: "Disney Doorables series comparison",
      description: "Checklist size, rarity tiers and movie variety for every Doorables series and set in the Adorable Vault catalog.",
      url: `${SITE_URL}/tools/series-explorer`,
      isAccessibleForFree: true,
      creator: { "@type": "Organization", name: "Adorable Vault", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
        { "@type": "ListItem", position: 3, name: "Series explorer", item: `${SITE_URL}/tools/series-explorer` },
      ],
    },
  ];

  return (
    <div className="cvPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="cvCrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/tools">Tools</Link>
        <span aria-hidden="true">›</span>
        <span>Series explorer</span>
      </nav>
      <header className="cvHero">
        <div className="cvEyebrow">📊 Free collector tool</div>
        <h1 className="cvTitle">Doorables series &amp; rarity explorer</h1>
        <p className="cvLead">
          Every Doorables series, wave and set in one sortable table. Compare checklist sizes, how many chase figures each
          one hides, how many movies it covers and how hard it is to finish, then jump straight to the checklist or the
          completion calculator.
        </p>
      </header>

      {main.length > 0 && biggest && smallest && chasiest && (
        <div className="cvStats" style={{ marginTop: 18 }}>
          <div className="cvStat"><strong>{series.length}</strong><span>Series &amp; waves</span></div>
          <div className="cvStat"><strong>{biggest.count}</strong><span>Largest main series ({biggest.name})</span></div>
          <div className="cvStat"><strong>{smallest.count}</strong><span>Smallest main series ({smallest.name})</span></div>
          <div className="cvStat"><strong>{Math.round((chaseOf(chasiest) / chasiest.count) * 100)}%</strong><span>Highest chase share ({chasiest.name})</span></div>
        </div>
      )}

      <SeriesExplorer series={series} />

      <div className="cvProse" style={{ marginTop: 26, maxWidth: 780 }}>
        <h2 id="reading">How to read the table</h2>
        <p>
          <strong>Figures</strong> is the full checklist count in our catalog. <strong>Chase</strong> counts the figures
          labeled Ultra Rare or rarer (Super Rare, Special Edition and Limited Edition), the ones most collectors end up
          trading or buying for. <strong>Chase %</strong> tells you how much of a checklist is made up of those harder
          figures, which is often a better guide to difficulty than size alone.
        </p>
        <p>
          <strong>Pulls to finish</strong> is the average number of figures it would take to complete the checklist from
          zero if every figure were equally likely. It is a best-case floor: rarer tiers are packed less often, so the
          real number is higher. Fixed sets show “fixed set” because you can see every figure on the box.
          <strong> Photos</strong> shows how much of the checklist has a verified photo. We only add photos we can confirm
          show the right figure.
        </p>
        <h2 id="patterns">Patterns worth knowing</h2>
        <ul>
          {biggest && smallest && (
            <li>
              Main series sizes vary a lot, from {smallest.count} figures in {smallest.name} to {biggest.count} in {biggest.name}.
              A smaller series is a far cheaper goal if you want the satisfaction of a complete set.
            </li>
          )}
          {leSeries.length > 0 && (
            <li>
              {leSeries.length} of the {main.length} main series in the catalog include at least one Limited Edition:{" "}
              {leSeries.map((s) => s.name).join(", ")}.
            </li>
          )}
          {fixed.length > 0 && (
            <li>
              {fixed.length} entries are fixed sets, such as Collection Peeks, advent calendars and store exclusives, where
              there is no luck involved, only availability.
            </li>
          )}
          <li>
            Star Wars, Marvel and lines with several waves are split into one row per wave, because each wave has its own
            checklist.
          </li>
        </ul>
        <p>
          Want to understand the tiers themselves? Read <Link href="/guides/doorables-rarity-explained">Doorables rarity explained</Link>{" "}
          or the <Link href="/guides/doorables-series-timeline">series timeline and buying guide</Link>.
        </p>
      </div>

      <p className="cvFine">
        Data comes from the Adorable Vault catalog and updates hourly. Spot a mistake? Tell us on the{" "}
        <Link className="cvLink" href="/feedback">feedback page</Link> or email mydoorables@gmail.com. Adorable Vault is
        fan-made and not affiliated with Disney or Just Play.
      </p>
    </div>
  );
}
