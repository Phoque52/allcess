import { SITE_URL } from "@/lib/site-meta";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/sites"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
