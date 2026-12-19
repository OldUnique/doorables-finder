import type { Metadata } from "next";
import Link from "next/link";
import FigureIdentifier, { type IdentifierItem } from "./FigureIdentifier";
import { getCatalog, rarityRank, seriesSlug, summarizeSeries } from "../../../lib/catalog";
import { pageMetadata, SITE_NAME, SITE_URL } from "../../../lib/seo";
import "../../content.css";
import "../tools.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Disney Doorables Figure Identifier: Search by Character, Movie & Rarity",
  description:
    "Identify loose or mystery Disney Doorables figures in seconds. Search our entire catalog by character, movie, series and rarity tier, with verified collector photos.",
  path: "/tools/figure-identifier",
});

const FAQ = [
  {
    q: "How do I tell which series my loose Doorable is from?",
    a: "Search the character name above to see every release of that character side by side. Compare the outfit, pose, finish (flocked, metallic, pearlized, pixelated or translucent) and base against the verified photos and series themes.",
  },
  {
    q: "Why do some figures show a purple heart instead of a photo?",
    a: "We follow a strict accuracy rule: we only display a photo when we can verify it is the exact figure from that series. Leaving unverified slots blank keeps collectors from misidentifying a figure.",
  },
  {
    q: "Does this cover Star Wars and Marvel Doorables too?",
    a: "Yes. Every figure in the Adorable Vault catalog — main Disney series, themed lines like Let's Go and Academy, Star Wars Galaxy Peek, Marvel and fixed collector sets — is searchable here.",
  },
];

export default async function FigureIdentifierPage() {
  const figures = await getCatalog();
  const summaries = summarizeSeries(figures);
  const seriesNames = summaries.map((s) => s.name);
  const movies = Array.from(new Set(figures.map((f) => f.movie).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  const rarities = Array.from(new Set(figures.map((f) => f.rarity).filter(Boolean))).sort(
    (a, b) => rarityRank(a) - rarityRank(b)
  );

  const items: IdentifierItem[] = figures
    .map((f) => ({
      id: f.id,
      name: f.name,
      series: f.series,
      slug: seriesSlug(f.series),
      sub: f.subcategory,
      rarity: f.rarity,
      movie: f.movie,
      image: f.image,
    }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.series.localeCompare(b.series));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Disney Doorables Figure Identifier",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      url: `${SITE_URL}/tools/figure-identifier`,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
        { "@type": "ListItem", position: 3, name: "Figure identifier", item: `${SITE_URL}/tools/figure-identifier` },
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
        <span>Figure identifier</span>
      </nav>

      <header className="cvHero">
        <div className="cvEyebrow">🔎 Collector tool</div>
        <h1 className="cvTitle">Doorables figure identifier</h1>
        <p className="cvLead">
          Found a loose Doorable in a lot, thrift bag or trade pile? Search all {items.length.toLocaleString()} figures across{" "}
          {seriesNames.length} series by character, movie, wave or rarity to pinpoint which release it belongs to.
        </p>
      </header>

      <FigureIdentifier items={items} seriesNames={seriesNames} movies={movies} rarities={rarities} />

      <div className="cvProse" style={{ marginTop: 28, maxWidth: 820 }}>
        <h2>Tips for identifying a loose Doorable</h2>
        <p>
          Popular characters like Stitch, Mickey Mouse, Minnie Mouse, Winnie the Pooh and Olaf appear in a dozen or more
          releases. When a figure comes out of its box, check four clues in order:
        </p>
        <ul>
          <li>
            <strong>Finish and material:</strong> Flocked fuzz, metallic paint, pearlized sheen, translucent plastic,
            blacklight neon paint or 8-bit blocky sculpting immediately narrow a figure down to a handful of Special Edition
            waves.
          </li>
          <li>
            <strong>Props and outfits:</strong> Travel gear points to <Link href="/series/lets-go">Let&apos;s Go</Link>,
            flowerpots and blooms point to <Link href="/series/series-15">Series 15 (In Full Bloom)</Link>, festival
            accessories and pop-on bases point to <Link href="/series/series-16">Series 16 (Ticket to Fun)</Link>, and food
            costumes point to <Link href="/series/costume-foodies">Costume Foodies</Link>.
          </li>
          <li>
            <strong>Eye style and sculpt age:</strong> Early Moose Toys releases (Series 1 and 2) have slightly different
            proportions and paint details than later Just Play waves.
          </li>
          <li>
            <strong>Cross-check the full series checklist:</strong> Tap any figure card above to jump straight to its full
            series checklist and see its companion characters.
          </li>
        </ul>
        <p>
          For a deeper walkthrough, read our guide on{" "}
          <Link href="/guides/how-to-identify-doorables">how to identify Disney Doorables</Link>, or print a paper sheet with
          the <Link href="/tools/printable-checklist">printable checklist generator</Link>.
        </p>

        <h2>Frequently asked questions</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
