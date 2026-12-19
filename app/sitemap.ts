import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/seo";
import { GUIDES } from "../lib/guides";
import { getCatalog, isIndexableSeries, summarizeSeries } from "../lib/catalog";

// Rebuild the sitemap at most once an hour so new series show up.
export const revalidate = 3600;

type ChangeFrequency = MetadataRoute.Sitemap[number]["changeFrequency"];

const staticRoutes: { path: string; changeFrequency: ChangeFrequency; priority: number }[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/demo", changeFrequency: "monthly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/guides", changeFrequency: "weekly", priority: 0.9 },
  { path: "/series", changeFrequency: "weekly", priority: 0.9 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tools", changeFrequency: "monthly", priority: 0.9 },
  { path: "/tools/completion-calculator", changeFrequency: "monthly", priority: 0.9 },
  { path: "/tools/series-explorer", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tools/figure-identifier", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tools/printable-checklist", changeFrequency: "monthly", priority: 0.8 },
  { path: "/help-add-photos", changeFrequency: "weekly", priority: 0.85 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.4 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));


  const guides: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: new Date(`${g.updated}T12:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  let series: MetadataRoute.Sitemap = [];
  try {
    series = summarizeSeries(await getCatalog())
      .filter(isIndexableSeries)
      .map((s) => ({
      url: `${SITE_URL}/series/${s.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));
  } catch {
    series = [];
  }

  return [...pages, ...guides, ...series];
}
