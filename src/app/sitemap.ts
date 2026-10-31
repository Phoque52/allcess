import { SITE_URL } from "@/lib/site-meta";
import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;

  // The marketing pages were missing here, so nothing but the landing page
  // and the two legal pages was being offered to crawlers.
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/platform`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/checks`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/security`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/articles`, changeFrequency: "weekly", priority: 0.7 },
    ...getArticles().map((article) => ({
      url: `${base}/articles/${article.slug}`,
      lastModified: article.updated ?? article.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    { url: `${base}/signup`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/login`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/refunds`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
