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
          "/for-sponsors/*",
          "/privacy-policy",
          "/terms-and-conditions",
          "/data-deletion",
          "/blogs",
          "/blogs/*",
          "/s",
          "/register-site",
          "/sitemap.xml",
        ],
        disallow: [
          "/api/",
          "/account-settings/",
          "/kitsa-admin/",
          "/manage-sites/", 
          "/my-protocols/",
          "/my-trials/",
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
          "*/private/*",
          "*/admin/*",
          "*/test/*",
          "/404",
          "/en/",
          "/es/",
        ],
      },
      // Allow search engines to index blog content specifically
      {
        userAgent: "Googlebot",
        allow: ["/blogs/*", "/", "/about-us", "/for-sites", "/for-sponsors/*"],
        crawlDelay: 1,
      },
      // Optimize for Bing
      {
        userAgent: "Bingbot",
        allow: ["/blogs/*", "/", "/about-us", "/for-sites", "/for-sponsors/*"],
        crawlDelay: 1,
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`],
    host: SITE_URL,
  };
}
