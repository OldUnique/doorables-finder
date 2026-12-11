import type { Metadata } from "next";
import Link from "next/link";
import CompletionCalculator from "./CompletionCalculator";
import { getCatalog, toolSeries } from "../../../lib/catalog";
import { harmonicCompletion } from "../../../lib/tools/odds";
import { pageMetadata, SITE_NAME, SITE_URL } from "../../../lib/seo";
import "../../content.css";
import "../tools.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Doorables Completion & Pull Odds Calculator",
  description:
    "Free Disney Doorables calculator: pick a series, enter the figures you own, and see how many more figures and blind boxes it should take to finish it, plus your odds of pulling a chase figure.",
  path: "/tools/completion-calculator",
});

const FAQ = [
  {
    q: "Are these the official Doorables odds?",
    a: "No. Just Play does not publish packing ratios for Doorables. The calculator uses the real checklist size and rarity tiers from our catalog, then applies either equal odds (the best case) or rarity weights that you can edit yourself.",
  },
  {
    q: "Why does finishing a series take so many more figures than the checklist has?",
    a: "Each new figure is less likely to be one you need, because most of what you pull is something you already have. Mathematicians call this the coupon collector's problem. For a checklist of n equally likely figures, the expected number of pulls is n times the nth harmonic number, roughly n × (ln n + 0.58).",
  },
  {
    q: "What does the 50% to 90% range mean?",
    a: "The average hides a lot of luck. The range shows how many boxes give you an even chance of finishing, and how many make finishing very likely (9 times out of 10). Some collectors finish well before the average, and some need far more.",
  },
  {
    q: "Do duplicates count as owned figures?",
    a: "No. Enter only the number of different figures you own in each tier. Duplicates do not help you finish, but they are great trading stock.",
  },
];

export default async function CalculatorPage() {
  const figures = await getCatalog();
  const series = toolSeries(figures).filter((s) => s.blind && s.count >= 4 && s.group !== "sets");
  const s16 = series.find((s) => s.series === "Series 16");
  const mainSizes = series.filter((s) => s.group === "main").map((s) => s.count);
  const minMain = mainSizes.length ? Math.min(...mainSizes) : 0;
  const maxMain = mainSizes.length ? Math.max(...mainSizes) : 0;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Doorables Completion & Pull Odds Calculator",
      url: `${SITE_URL}/tools/completion-calculator`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
        { "@type": "ListItem", position: 3, name: "Completion calculator", item: `${SITE_URL}/tools/completion-calculator` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
        <span>Completion calculator</span>
      </nav>

      <header className="cvHero">
        <div className="cvEyebrow">🧮 Free collector tool</div>
        <h1 className="cvTitle">Doorables completion &amp; pull odds calculator</h1>
        <p className="cvLead">
          How many more blind boxes will it really take to finish a series? Pick any blind-box series from our catalog of{" "}
          {figures.length.toLocaleString("en-US")} figures, enter what you already own, and get an honest estimate built on
          real checklist sizes and proper probability math, not guesswork.
        </p>
        <div className="cvMeta">
          <span className="cvPill">📦 {series.length} series and waves</span>
          <span className="cvPill">📱 Works on your phone in the store</span>
          <span className="cvPill">💜 Free, no sign-up</span>
        </div>
      </header>

      <CompletionCalculator series={series} />

      <div className="cvLayout">
        <article className="cvArticle">
          <div className="cvProse">
            <h2 id="how">How the calculator works</h2>
            <p>
              Every number starts from the checklist itself: how many figures the series has and how they split across
              Common, Rare, Ultra Rare, Special Edition and Limited Edition in the Adorable Vault catalog. You tell it
              which different figures you already own. The calculator then works out how many more figures you would
              expect to pull before every missing figure has turned up at least once.
            </p>
            <p>
              The core idea is the coupon collector&apos;s problem. When you are missing most of a series, almost every
              figure you open is new. As your collection fills up, each pull is more and more likely to be a repeat, so the
              last few figures take far longer than the first few. For a checklist where every figure is equally likely,
              the average number of pulls to finish is n × H(n), where H(n) = 1 + 1/2 + 1/3 + … + 1/n.
            </p>
            {s16 && (
              <p>
                For example, {s16.name} has {s16.count} figures in our catalog. Even if every one of them were packed
                equally often, a collector starting from zero would need about{" "}
                <strong>{Math.round(harmonicCompletion(s16.count))} figures</strong> on average to finish it by opening
                boxes alone, roughly {(harmonicCompletion(s16.count) / s16.count).toFixed(1)} figures for every one on the
                checklist. Main numbered series in the catalog range from {minMain} to {maxMain} figures, so the size of the
                series you pick matters a lot.
              </p>
            )}
            <h2 id="weights">Equal odds versus rarity weights</h2>
            <p>
              Real Doorables series do not pack every figure equally. Rarer tiers turn up less often, but Just Play does
              not publish exact ratios, and anyone who quotes you precise odds is guessing. So the calculator gives you two
              honest options. <strong>Equal odds</strong> is the best case: the real answer can only be the same or
              worse. <strong>Rarer tiers less often</strong> applies example weights (a Rare half as common as a Common,
              an Ultra Rare a quarter as common, and so on) that you can change to match your own experience.
            </p>
            <p>
              The expected number of pulls uses the exact formula for unequal odds, E = ∫ (1 − Π(1 − e<sup>−p·t</sup>)) dt,
              integrated numerically in your browser. The 50% and 90% figures come from the same model, so they show how
              much luck is involved, not just the average.
            </p>
            <h2 id="use">Turning the numbers into a plan</h2>
            <ul>
              <li>
                <strong>Open boxes while most pulls are new.</strong> When the chance your next figure is new is above
                about 50%, blind boxes are still good value.
              </li>
              <li>
                <strong>Switch to trading when repeats take over.</strong> Once the expected duplicates dwarf the figures
                you still need, your extras are worth more as trades. See{" "}
                <Link href="/guides/trading-and-selling-doorables">how to trade safely</Link>.
              </li>
              <li>
                <strong>Buy single chase figures.</strong> If one Limited Edition is all you are missing, the
                “chasing one specific figure” box shows why buying it outright is usually cheaper. Check{" "}
                <Link href="/guides/spot-fake-damaged-doorables">how to spot fakes</Link> first.
              </li>
              <li>
                <strong>Decide what finished means.</strong> Try “Skip the chase tiers” to see how much cheaper a
                Commons-and-Rares goal is.
              </li>
            </ul>
            <h2 id="faq">Calculator FAQ</h2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </article>
        <aside className="cvSide">
          <div className="cvBox">
            <div className="cvBoxTitle">More free tools</div>
            <ul className="cvToc">
              <li><Link href="/tools/series-explorer">Series &amp; rarity explorer</Link></li>
              <li><Link href="/tools">All collector tools</Link></li>
            </ul>
          </div>
          <div className="cvBox">
            <div className="cvBoxTitle">Read next</div>
            <ul className="cvToc">
              <li><Link href="/guides/doorables-completion-math">The math of finishing a series</Link></li>
              <li><Link href="/guides/how-doorables-mystery-packs-work">How mystery packs work</Link></li>
              <li><Link href="/guides/doorables-rarity-explained">Rarity explained</Link></li>
              <li><Link href="/guides/doorables-collecting-on-a-budget">Collecting on a budget</Link></li>
            </ul>
          </div>
          <div className="cvBox">
            <div className="cvBoxTitle">Track as you go</div>
            <div className="cvBoxText">Mark Have, Need and Extra for every figure so you always know what to trade.</div>
            <div className="cvBtnRow">
              <Link href="/demo" className="cvBtn">Try the free demo</Link>
            </div>
          </div>
        </aside>
      </div>

      <p className="cvFine">
        Results are estimates from a probability model, not guarantees. Checklist data comes from the Adorable Vault
        catalog. Adorable Vault is fan-made and not affiliated with Disney or Just Play.
      </p>
    </div>
  );
}
