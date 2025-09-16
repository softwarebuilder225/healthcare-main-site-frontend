import { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kitsa.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about-us",
          "/contact",
          "/for-sites",
          "/for-sponsors",
          "/privacy-policy",
          "/terms-and-conditions",
          "/data-deletion",
          "/blogs",
          "/resource",
        ],
        disallow: [
          "/api/",
          "/account-settings/",
          "/kitsa-admin/",
          "/manage-sites/", 
          "/my-protocols/",
          "/my-volunteers/",
          "/prescreening/",
          "/protocol-agent/",
          "/saved-sites/",
          "/settings/",
          "/site-agent/",
          "/trial-finder/",
          "/auth/",
          "/claim/",
          "/_next/",
          "/search?*",
          "*?*=*", // Block URLs with query parameters for sensitive areas
        ],
      },
      // Allow search engines to index blog content specifically
      {
        userAgent: "Googlebot",
        allow: ["/blogs/*"],
        crawlDelay: 1,
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`],
    host: SITE_URL,
  };
}
