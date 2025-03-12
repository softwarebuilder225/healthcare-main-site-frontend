import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: ["/search?q=", "/admin/", "/site-finder/"],
    },
    sitemap: ["https://kitsa.site/sitemap.xml"],
  };
}
