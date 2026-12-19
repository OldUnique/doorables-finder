import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, SITE_URL } from "../../lib/seo";
import "../content.css";

export const metadata: Metadata = pageMetadata({
  title: "Free Disney Doorables Collector Tools",
  description:
    "Free tools for Disney Doorables collectors: a figure identifier, printable checklist generator, completion and pull odds calculator, sortable series explorer and free collection tracker.",
  path: "/tools",
});

const TOOLS = [
  {
    href: "/tools/figure-identifier",
    emoji: "🔎",
    title: "Doorables figure identifier",
    text: "Identify loose or mystery figures in seconds. Search the entire catalog by character, movie, series or rarity tier and compare verified photos side by side.",
    cta: "Identify a figure",
  },
  {
    href: "/tools/printable-checklist",
    emoji: "🖨️",
    title: "Printable checklist generator",
    text: "Build a clean, ink-saving black-and-white printable checklist or PDF for any series or wave, grouped by rarity, movie or A–Z.",
    cta: "Print a checklist",
  },
  {
    href: "/tools/completion-calculator",
    emoji: "🧮",
    title: "Completion & pull odds calculator",
    text: "Pick a series, enter what you own, and see how many more figures and boxes finishing it should take, plus your chances of pulling a specific chase figure.",
    cta: "Open the calculator",
  },
  {
    href: "/tools/series-explorer",
    emoji: "📊",
    title: "Series & rarity explorer",
    text: "Compare every series, wave and set side by side: checklist size, chase figures, movie variety and how hard each one is to finish.",
    cta: "Compare series",
  },
  {
    href: "/help-add-photos",
    emoji: "📷",
    title: "Help add missing photos",
    text: "Browse Doorables figures that still need a catalog photo and snap one from your phone in seconds. No account required — Josh reviews every photo.",
    cta: "Add a missing photo",
  },
  {
    href: "/series",
    emoji: "🗂️",
    title: "Every checklist",
    text: "Full checklists for every Doorables series and set in our catalog, with rarities, movies, chase figures and verified photos.",
    cta: "Browse checklists",
  },
  {
    href: "/demo",
    emoji: "💜",
    title: "Collection tracker",
    text: "Mark every figure as Have, Need or Extra, watch each series fill up, and keep a ready-made trade list. Free for every collector.",
    cta: "Try the free demo",
  },
];

export default function ToolsHub() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free Disney Doorables Collector Tools",
    url: `${SITE_URL}/tools`,
    hasPart: TOOLS.map((t) => ({ "@type": "WebPage", name: t.title, url: `${SITE_URL}${t.href}` })),
  };
  return (
    <div className="cvPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="cvCrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span>Tools</span>
      </nav>
      <header className="cvHero">
        <div className="cvEyebrow">🛠️ Collector tools</div>
        <h1 className="cvTitle">Free tools for Doorables collectors</h1>
        <p className="cvLead">
          Spreadsheets and guesswork are no fun in a toy aisle. These tools run on the same catalog that powers the Adorable
          Vault tracker, work on your phone, and are free with no sign-up.
        </p>
      </header>

      <div className="cvGrid" style={{ marginTop: 22 }}>
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="cvCard">
            <span className="cvCardEmoji" aria-hidden="true">{t.emoji}</span>
            <span className="cvCardTitle">{t.title}</span>
            <span className="cvCardText">{t.text}</span>
            <span className="cvCardMeta">{t.cta} →</span>
          </Link>
        ))}
      </div>

      <div className="cvProse" style={{ marginTop: 28, maxWidth: 780 }}>
        <h2 id="why">Why we built these</h2>
        <p>
          Whether you are sorting a thrift-store bag of loose figures with the{" "}
          <Link href="/tools/figure-identifier">figure identifier</Link>, printing a binder sheet with the{" "}
          <Link href="/tools/printable-checklist">printable checklist generator</Link>, or estimating how many blind boxes a
          series takes in the <Link href="/tools/completion-calculator">completion calculator</Link>, every tool here uses the
          real Adorable Vault catalog.
        </p>
        <p>
          The <Link href="/tools/series-explorer">series explorer</Link> answers the next question: which series should I
          collect? Some main series have twice as many figures as others, and some hide far more chase figures. Seeing every
          wave side by side makes it easy to pick a set that fits your budget.
        </p>
      </div>
    </div>
  );
}
