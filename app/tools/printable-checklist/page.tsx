import type { Metadata } from "next";
import Link from "next/link";
import PrintableChecklist, { type PrintableFigure, type PrintableSeriesOption } from "./PrintableChecklist";
import { getCatalog, seriesSlug, summarizeSeries } from "../../../lib/catalog";
import { pageMetadata, SITE_NAME, SITE_URL } from "../../../lib/seo";
import "../../content.css";
import "../tools.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Printable Disney Doorables Checklists (PDF & Print Generator)",
  description:
    "Generate clean, ink-saving printable checklists for any Disney Doorables series, Star Wars Galaxy Peek or Marvel wave. Group by rarity, movie or A–Z and print or save as PDF free.",
  path: "/tools/printable-checklist",
});

const FAQ = [
  {
    q: "How do I save a checklist as a PDF on my phone or computer?",
    a: "Click the Print / Save as PDF button above, then choose “Save as PDF” as your destination in the print dialog. The site navigation and dark background automatically hide so you get a clean white page.",
  },
  {
    q: "Will this waste colored ink?",
    a: "No. The print stylesheet switches the sheet to crisp black text and light gray dividers on a plain white background, with no dark fills or heavy graphics.",
  },
  {
    q: "Can I print just one wave of Star Wars or Marvel Doorables?",
    a: "Yes. When you select a multi-wave line like Star Wars, Marvel or Let's Go, a Wave dropdown appears so you can print a single 25- or 40-figure wave on one sheet.",
  },
];

export default async function PrintableChecklistPage() {
  const figures = await getCatalog();
  const summaries = summarizeSeries(figures);

  const seriesOptions: PrintableSeriesOption[] = summaries.map((s) => ({
    name: s.name,
    slug: s.slug,
    count: s.count,
    subcategories: s.subcategories,
  }));

  const items: PrintableFigure[] = figures.map((f) => ({
    id: f.id,
    name: f.name,
    series: f.series,
    slug: seriesSlug(f.series),
    sub: f.subcategory,
    rarity: f.rarity,
    movie: f.movie,
  }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Printable Disney Doorables Checklist Generator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      url: `${SITE_URL}/tools/printable-checklist`,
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
        { "@type": "ListItem", position: 3, name: "Printable checklists", item: `${SITE_URL}/tools/printable-checklist` },
      ],
    },
  ];

  return (
    <div className="cvPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="cvCrumbs tlNoPrint" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/tools">Tools</Link>
        <span aria-hidden="true">›</span>
        <span>Printable checklists</span>
      </nav>

      <header className="cvHero tlNoPrint">
        <div className="cvEyebrow">🖨️ Collector tool</div>
        <h1 className="cvTitle">Printable Doorables checklists</h1>
        <p className="cvLead">
          Need a paper checklist for a binder, toy-aisle run, kids&apos; gift list or local trade meetup? Build a clean,
          ink-friendly printable sheet for any of our {seriesOptions.length} Doorables series in seconds.
        </p>
      </header>

      <PrintableChecklist seriesOptions={seriesOptions} figures={items} />

      <div className="cvProse tlNoPrint" style={{ marginTop: 28, maxWidth: 820 }}>
        <h2>When paper checklists beat a phone</h2>
        <p>
          Digital tracking in <Link href="/demo">Adorable Vault</Link> is unbeatable for totals and trade lists, but paper
          checklists still shine for younger collectors, binder sleeves, and quick pen-and-paper swaps where you do not want to
          hand over your phone. Slip a 2-column sheet into a clear sheet protector and use a dry-erase marker if you want to
          reuse it.
        </p>
        <p>
          Want to know how many boxes a series usually takes before you print? Try the{" "}
          <Link href="/tools/completion-calculator">completion &amp; pull odds calculator</Link> or read our guide to{" "}
          <Link href="/guides/doorables-checklists-and-box-codes">checklists and box codes</Link>.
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
