import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, rarityRank, seriesSlug } from "../../lib/catalog";
import { pageMetadata, SITE_URL } from "../../lib/seo";
import HelpAddPhotosClient, {
  type MissingFigureRow,
  type SeriesGap,
} from "../../components/HelpAddPhotosClient";
import "../content.css";
import "../tools/tools.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Help Add Missing Doorables Photos — Community Photo Guide",
  description:
    "Browse Disney Doorables figures that still need a catalog photo and submit a photo from your phone in seconds. No account needed — every photo is reviewed before going live.",
  path: "/help-add-photos",
});

export default async function HelpAddPhotosPage() {
  const catalog = await getCatalog();
  const totalFigures = catalog.length;
  const withPhotos = catalog.filter((f) => !!f.image).length;

  const seriesTotals = new Map<string, { total: number; missing: number; slug: string }>();
  const missingList: MissingFigureRow[] = [];
  const raritySet = new Set<string>();

  for (const f of catalog) {
    const entry = seriesTotals.get(f.series) || {
      total: 0,
      missing: 0,
      slug: seriesSlug(f.series),
    };
    entry.total += 1;
    if (!f.image) {
      entry.missing += 1;
      raritySet.add(f.rarity);
      missingList.push({
        id: f.id,
        name: f.name,
        series: f.series,
        slug: entry.slug,
        subcategory: f.subcategory,
        rarity: f.rarity,
        movie: f.movie,
      });
    }
    seriesTotals.set(f.series, entry);
  }

  const seriesGaps: SeriesGap[] = Array.from(seriesTotals, ([name, v]) => ({
    name,
    slug: v.slug,
    missing: v.missing,
    total: v.total,
  }))
    .filter((s) => s.missing > 0)
    .sort((a, b) => b.missing - a.missing || a.name.localeCompare(b.name));

  // Order missing figures by biggest-gap series first, then rarity & name
  const gapRank = new Map(seriesGaps.map((s, i) => [s.name, i]));
  missingList.sort(
    (a, b) =>
      (gapRank.get(a.series) ?? 999) - (gapRank.get(b.series) ?? 999) ||
      rarityRank(a.rarity) - rarityRank(b.rarity) ||
      a.name.localeCompare(b.name)
  );

  const rarities = Array.from(raritySet).sort((a, b) => rarityRank(a) - rarityRank(b));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Help Add Missing Disney Doorables Photos",
    url: `${SITE_URL}/help-add-photos`,
    description:
      "Community photo checklist of Disney Doorables figures that still need verified catalog photos.",
  };

  return (
    <div className="cvPage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="cvCrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/tools">Tools</Link>
        <span aria-hidden="true">›</span>
        <span>Help add photos</span>
      </nav>

      <header className="cvHero">
        <div className="cvEyebrow">📷 Community catalog</div>
        <h1 className="cvTitle">Help add missing Doorables photos</h1>
        <p className="cvLead">
          Adorable Vault is 100% free and built with help from collectors like you. We only show photos we know match the
          right figure — if you own any figure below, snap a quick photo from your phone to help complete the checklist.
        </p>
      </header>

      <HelpAddPhotosClient
        totalFigures={totalFigures}
        withPhotos={withPhotos}
        missingFigures={missingList}
        seriesGaps={seriesGaps}
        rarities={rarities}
      />

      <div className="cvProse" style={{ marginTop: 28, maxWidth: 780 }}>
        <h2 id="tips">Tips for great figure photos</h2>
        <ul>
          <li>
            <strong>One figure per photo:</strong> center the figure so collectors can clearly see the face, outfit, and pose.
          </li>
          <li>
            <strong>Good lighting:</strong> daylight near a window or a bright lamp works best — avoid harsh glare on shiny finishes.
          </li>
          <li>
            <strong>Plain background:</strong> a sheet of white paper, a desk, or a light tabletop makes tiny details pop.
          </li>
          <li>
            <strong>Every photo is reviewed:</strong> Josh checks each submission before it goes live on the site so checklists stay accurate.
          </li>
        </ul>
      </div>
    </div>
  );
}
