import type { Metadata } from "next";
import Link from "next/link";
import Prose from "../../components/Prose";
import { getCatalog, summarizeSeries } from "../../lib/catalog";
import { pageMetadata, SITE_URL } from "../../lib/seo";
import "../content.css";

// Catalog counts in the answers refresh at most once an hour.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Disney Doorables FAQ",
  description:
    "Answers to common Disney Doorables questions: what they are, who makes them, rarity, Special and Limited Editions, mystery packs, fakes, care, trading, and how the free Adorable Vault tracker works.",
  path: "/faq",
});

type QA = { q: string; a: string };
type Section = { id: string; title: string; items: QA[] };

function sections(stats: { figures: number; series: number; mainSeries: number; withPhotos: number }): Section[] {
  const figures = stats.figures ? stats.figures.toLocaleString("en-US") : "well over two thousand";
  const series = stats.series ? String(stats.series) : "dozens of";
  return [
    {
      id: "about-doorables",
      title: "About Doorables",
      items: [
        {
          q: "What are Disney Doorables?",
          a: "Disney Doorables are tiny collectible figures of Disney and Pixar characters, about 1.5 inches tall, with a rounded style and glittery eyes. Most are sold in blind, door-shaped packaging, so you find out who is inside when you open it. Read the full [beginner's guide](/guides/what-are-disney-doorables).",
        },
        {
          q: "Who makes Doorables?",
          a: "Doorables were launched by Moose Toys in 2018. Since 2019 they have been made by Just Play under an official license from Disney. Collectors often call Series 1 and 2 the Moose era for that reason.",
        },
        {
          q: "How many Doorables are there?",
          a: `The Adorable Vault catalog currently tracks ${figures} figures across ${series} series, lines and sets, including ${
            stats.mainSeries || "all of the"
          } main numbered series. New figures are added as reliable checklists are published, so the number keeps growing. Browse them all on the [series list](/series).`,
        },
        {
          q: "What is the newest Doorables series?",
          a: "The newest main numbered series is Series 16, Ticket to Fun, a festival and amusement-park theme that reached stores in July 2026. See the [Series 16 checklist](/series/series-16). Spin-off lines and sets are released throughout the year, and new ones are added to the catalog when they are confirmed.",
        },
        {
          q: "What age are Doorables for?",
          a: "Doorables are toys with small parts, so follow the age guidance printed on the packaging and keep them away from babies, toddlers and pets. Plenty of older kids, teens and adults collect them too. The [parents' guide](/guides/doorables-for-parents) has more on age, budgets and keeping it fun.",
        },
      ],
    },
    {
      id: "rarity",
      title: "Rarity and finishes",
      items: [
        {
          q: "What do Common, Rare and Ultra Rare mean?",
          a: "They describe how often a figure is packed in blind boxes. Commons are the easiest to find, Rares are less frequent and Ultra Rares are the hardest of the standard tiers. The manufacturer does not publish exact ratios. Details and real catalog counts are in [Doorables rarity explained](/guides/doorables-rarity-explained).",
        },
        {
          q: "What is a Special Edition Doorable?",
          a: "Special Editions are a small number of figures in a series with a distinctive finish. Examples include the platinum figures in Series 10, the rainbow technicolor figures in Series 11, the pixelated figures in Series 12, and the iridescent, scented, flocked and glow-in-the-dark chases in Series 16. They are among the hardest figures to find in a series.",
        },
        {
          q: "What is a Limited Edition Doorable?",
          a: "Limited Edition figures are the rarest chases in some series, sometimes produced in a stated small quantity. For example, collector checklists list a platinum Mickey Mouse Limited Edition in Series 10, reported to be limited to 100 pieces. Not every series has one.",
        },
        {
          q: "What do Exclusive and Bonus mean?",
          a: "Those labels are used for fixed sets, like Collection Peeks, advent calendars and store exclusives, where you can see or are told which figures are inside. Exclusive figures are only available in that set, and Bonus usually marks an extra or harder-to-find figure included with it.",
        },
        {
          q: "Why do some figures say Unknown rarity?",
          a: "When a manufacturer has named figures but not confirmed which ones are rare, Adorable Vault marks them Unknown rather than guessing. The rarity is updated once a reliable checklist is published.",
        },
        {
          q: "What does flocked, color reveal or blacklight mean?",
          a: "Those are finishes. Flocked figures have a soft, fuzzy coating. Color reveal figures, introduced as Special Editions in Series 7, change color in cold water. Blacklight figures are designed to react to ultraviolet light. The [glossary](/guides/doorables-glossary) explains these and many other terms.",
        },
      ],
    },
    {
      id: "buying",
      title: "Buying, mystery packs and fakes",
      items: [
        {
          q: "How do Doorables mystery packs work?",
          a: "Blind boxes such as Mini Peeks and Multi Peeks hide which figures are inside until you open them, and each comes with a checklist showing every figure in the series. Fixed sets show you the lineup. The [mystery packs guide](/guides/how-doorables-mystery-packs-work) explains the formats and the math behind duplicates.",
        },
        {
          q: "Can you tell which figure is in a sealed box?",
          a: "Not reliably. Tips about squeezing, weighing or reading codes on boxes do not work consistently, and handling boxes in a store damages products other shoppers will buy. If you want a specific figure, the dependable way is to trade or buy that figure.",
        },
        {
          q: "Why do I keep getting duplicates?",
          a: "Because of how blind boxes work. Once you own about half of a series, roughly every other figure you open is one you already have, and the share keeps rising as you get closer to finishing. That is normal. Duplicates become your trading stock.",
        },
        {
          q: "How many boxes does it take to finish a series?",
          a: "More than most people expect. Even if every figure were equally likely, finishing a 50-figure series from scratch takes about 225 figures on average, and rarer tiers push that higher. The free [completion calculator](/tools/completion-calculator) works it out for any series from what you already own, and [the math of finishing a series](/guides/doorables-completion-math) explains why.",
        },
        {
          q: "Where can I buy Doorables?",
          a: "Doorables are sold by major toy retailers and online stores, and some sets are store exclusives. For older or rare figures, collectors buy from other collectors and resellers. See [where to buy Doorables and how to find rare figures](/guides/finding-rare-doorables).",
        },
        {
          q: "How can I tell if a Doorable is fake?",
          a: "Counterfeits often have sloppy paint, dull or missing glitter in the eyes, the wrong finish for the version they claim to be, odd colors or a lighter, cheaper-feeling plastic. Be especially careful with rare figures sold far below typical prices. The full checklist is in [how to spot fake and damaged Doorables](/guides/spot-fake-damaged-doorables).",
        },
        {
          q: "How do I collect without spending too much?",
          a: "Pick a focused goal, set a monthly budget, open blind boxes early in a series, trade duplicates in the middle, and buy single figures for the last few. More ideas are in [collecting Doorables on a budget](/guides/doorables-collecting-on-a-budget).",
        },
      ],
    },
    {
      id: "care",
      title: "Care, display and trading",
      items: [
        {
          q: "How do I clean Doorables?",
          a: "Dust them with a soft brush. Standard figures can be wiped with lukewarm water and a drop of mild soap, then dried. Keep flocked figures dry, keep color reveal figures out of cold water, and avoid solvents and hot water. See [how to clean, store and care for Doorables](/guides/caring-for-doorables).",
        },
        {
          q: "What is the best way to display Doorables?",
          a: "Popular options include small shelves and ledges, shadow boxes, acrylic cases, compartment organizers and playsets. Enclosed displays need much less dusting, and keeping figures out of direct sunlight prevents fading. The [display guide](/guides/organize-and-display-doorables) has ideas for every space.",
        },
        {
          q: "How do I trade Doorables safely?",
          a: "Agree on condition and shipping before you send anything, use clear photos, pack figures so they cannot rattle around, and use payment methods with buyer protection when dealing with strangers. Read [trading and selling Doorables safely](/guides/trading-and-selling-doorables).",
        },
      ],
    },
    {
      id: "adorable-vault",
      title: "About Adorable Vault",
      items: [
        {
          q: "Is Adorable Vault free?",
          a: "Yes. Every feature is free for every collector, with no paid plans, trials or paywalls. The site is supported by ads.",
        },
        {
          q: "What can I do with Adorable Vault?",
          a: "Track how many of each figure you own, and the tracker automatically shows each one as Need, Have or Extra. You can filter by series, rarity and movie, see a progress bar for every series, share a public collector page, list extras on the [marketplace](/marketplace), and submit photos for figures that need one. Try the [free demo](/demo) or read the [step-by-step walkthrough](/guides/how-to-use-adorable-vault).",
        },
        {
          q: "Do I need an account?",
          a: "You can browse every [series checklist](/series) and the [demo](/demo) without an account. To save your own collection, you create a free account with an email address and a username.",
        },
        {
          q: "Who can see my collection?",
          a: "You choose. Collections can be Private, show only your Wishlist and Extras, or show your Full Collection. You can change the setting at any time. See the [privacy policy](/privacy) for what is stored.",
        },
        {
          q: "A figure is missing or a photo is wrong. How do I report it?",
          a: `Use the [feedback page](/feedback) and include the figure name, the series and where the correct information comes from. ${
            stats.withPhotos && stats.figures
              ? `Right now ${stats.withPhotos.toLocaleString("en-US")} of the ${figures} figures in the catalog have a photo, and `
              : ""
          }signed-in collectors can submit photos for figures that do not have one yet. Every photo is reviewed before it appears, and photos that cannot be confirmed are left off rather than guessed.`,
        },
        {
          q: "Is Adorable Vault affiliated with Disney or Just Play?",
          a: "No. Adorable Vault is an independent, fan-made site run by a collector. It is not affiliated with, sponsored by or endorsed by Disney or Just Play. For problems with a product you bought, contact the manufacturer or the retailer. To reach the site, see the [contact page](/contact) or read more [about Adorable Vault](/about).",
        },
      ],
    },
  ];
}

function plain(markdown: string) {
  return markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
}

export default async function FaqPage() {
  const catalog = await getCatalog();
  const all = summarizeSeries(catalog);
  const stats = {
    figures: catalog.length,
    series: all.length,
    mainSeries: all.filter((s) => s.group === "main").length,
    withPhotos: catalog.filter((f) => f.image).length,
  };
  const list = sections(stats);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${SITE_URL}/faq`,
    mainEntity: list.flatMap((s) =>
      s.items.map((it) => ({
        "@type": "Question",
        name: it.q,
        acceptedAnswer: { "@type": "Answer", text: plain(it.a) },
      }))
    ),
  };

  return (
    <div className="cvPage" style={{ maxWidth: 960 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="cvCrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span>FAQ</span>
      </nav>

      <header className="cvHero">
        <div className="cvEyebrow">❓ Frequently asked questions</div>
        <h1 className="cvTitle">Disney Doorables FAQ</h1>
        <p className="cvLead">
          Quick answers to the questions collectors ask most, about Doorables themselves, rarity and finishes, mystery
          packs, fakes, care and trading, and how the free Adorable Vault tracker works. Each answer links to a longer
          guide if you want the details.
        </p>
        <div className="cvMeta">
          {list.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="cvPill" style={{ textDecoration: "none" }}>
              {s.title}
            </a>
          ))}
        </div>
      </header>

      <article className="cvArticle" style={{ marginTop: 24 }}>
        <div className="cvProse">
          {list.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id}>{s.title}</h2>
              {s.items.map((it) => (
                <div key={it.q}>
                  <h3>{it.q}</h3>
                  <Prose source={it.a} />
                </div>
              ))}
            </section>
          ))}
          <h2 id="more">Still have a question?</h2>
          <p>
            Browse the <Link href="/guides">collector guides</Link>, look up any release on the{" "}
            <Link href="/series">series list</Link>, or ask on the <Link href="/feedback">feedback page</Link>. Questions
            that come up often get added here.
          </p>
        </div>
      </article>
    </div>
  );
}
