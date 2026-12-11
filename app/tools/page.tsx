import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, SITE_URL } from "../../lib/seo";
import "../content.css";

export const metadata: Metadata = pageMetadata({
  title: "Free Disney Doorables Collector Tools",
  description:
    "Free tools for Disney Doorables collectors: a completion and pull odds calculator, a sortable series and rarity explorer, every checklist and a free collection tracker.",
  path: "/tools",
});

const TOOLS = [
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
          The most common question new collectors ask is some version of “how many more boxes until I finish?” The honest
          answer depends on how big the series is, how its figures split across rarity tiers, and how many you already
          have. The <Link href="/tools/completion-calculator">completion calculator</Link> does that math for you with the
          real checklist, and it is upfront about what nobody outside the factory knows: the exact packing ratios.
        </p>
        <p>
          The <Link href="/tools/series-explorer">series explorer</Link> answers the next question: which series should I
          collect? Some main series have twice as many figures as others, and some hide far more chase figures. Seeing
          them side by side makes it easier to pick a goal that fits your budget.
        </p>
        <h2 id="learn">Learn the background</h2>
        <ul>
          <li><Link href="/guides/doorables-completion-math">The math of finishing a Doorables series</Link></li>
          <li><Link href="/guides/doorables-series-timeline">Doorables series timeline and buying guide</Link></li>
          <li><Link href="/guides/doorables-checklists-and-box-codes">Reading checklists, box labels and codes</Link></li>
          <li><Link href="/guides/series-16-ticket-to-fun">Series 16: Ticket to Fun deep dive</Link></li>
        </ul>
      </div>

      <p className="cvFine">
        Adorable Vault is fan-made and free, and not affiliated with Disney or Just Play. Questions or ideas for a new tool?
        Email mydoorables@gmail.com.
      </p>
    </div>
  );
}
