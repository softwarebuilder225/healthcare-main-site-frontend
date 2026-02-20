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
          "/l",
          "/l/*",
          "/s/*",
          "/o/*",
          "/ss/*",
          "/register-site",
          "/sitemap.xml",
        ],
        disallow: [
          "/api/",
          "/account-settings/",
          "/kitsa-admin/",
          "/manage-sites/",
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
          "/search?*", // keep disallow for internal search results
          "*/private/*",
          "*/admin/*",
          "*/test/*",
          "/404",
          "/en/",
          "/es/",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: [
          "/blogs/*",
          "/",
          "/about-us",
          "/for-sites",
          "/for-sponsors/*",
          "/s/*",
          "/o/*",
          "/ss/*",
        ],
        crawlDelay: 1,
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`],
    host: SITE_URL,
  };
}
