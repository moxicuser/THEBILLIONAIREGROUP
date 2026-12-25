import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/data/catalogue";
import { site } from "@/lib/site";

const STATIC_ROUTES = [
  "",
  "/about",
  "/automotive",
  "/logistics",
  "/gallery",
  "/contact",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const slugs = await getProductSlugs();
  const now = new Date();

  return [
    ...STATIC_ROUTES.map((path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...slugs.map((slug) => ({
      url: `${base}/automotive/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
