import { MetadataRoute } from "next";
import { blogPosts } from "./(site)/(blogs)/blogs/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kitsa.com";

// Function to fetch verified clinical trial sites
// TODO: Implement this when API is ready
async function getVerifiedSites() {
  try {
    // TODO: Replace with your actual API endpoint when ready
    // const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_APB_API_URL}/api/site/verified`, {
    //   next: { revalidate: 3600 }, // Cache for 1 hour
    // });
    // 
    // if (!response.ok) {
    //   console.warn('Failed to fetch verified sites for sitemap');
    //   return [];
    // }
    // 
    // const sites = await response.json();
    // return Array.isArray(sites) ? sites : [];

    // For now, return empty array until API is implemented
    console.log('Verified sites API not implemented yet - skipping in sitemap');
    return [];
  } catch (error) {
    console.error('Error fetching verified sites for sitemap:', error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Base static pages with improved priorities and frequencies
  const staticPages = [
    {
      url: `${SITE_URL}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about-us`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/for-sponsors`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/for-sponsors/kscribe`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/for-sponsors/site-selection`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/for-sites`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/s`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/register-site`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blogs`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms-and-conditions`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/data-deletion`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
  ];

  // Resource pages
  const resourcePages = [
    {
      url: `${SITE_URL}/resources/intelligent-trial-operations`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/optimized-site-enablement`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/precision-screening-frameworks`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/automating-clinical-workflows`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/adaptive-trial-performance`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/clinical-trial-recruitment-solutions`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/clinical-trial-recruitment-challenges`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/clinical-trial-recruitment-strategies`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/clinical-trial-patient-recruitment`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/patient-recruitment-solutions`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/ai-driven-clinical-operations`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/intelligent-site-selection`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/next-gen-patient-recruitment`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/revenue-and-visibility-for-cros`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/resources/smart-protocol-design`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ];

  // Generate blog post URLs from the blog data with better date handling
  const blogPages = blogPosts
    .filter((post) => post.slug && post.date)
    .map((post) => {
      const iso = typeof post.date === "string" ? post.date : new Date(post.date).toISOString();
      const lastModified = Number.isNaN(Date.parse(iso)) ? new Date() : new Date(iso);
      return {
        url: `${SITE_URL}/blogs/${post.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      };
    });

  // Generate verified clinical trial site URLs
  const verifiedSites = await getVerifiedSites();
  const sitePages = verifiedSites.map((site: any) => ({
    url: `${SITE_URL}/s/${site.profile_id || site.id}`,
    lastModified: new Date(site.updated_at || site.created_at || new Date()),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // If org and ss profiles are public, include them (remove if not intended)
  const orgPages = verifiedSites.map((site: any) => ({
    url: `${SITE_URL}/o/${site.org_id || site.profile_id || site.id}`,
    lastModified: new Date(site.updated_at || site.created_at || new Date()),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));
  const ssPages = verifiedSites.map((site: any) => ({
    url: `${SITE_URL}/ss/${site.profile_id || site.id}`,
    lastModified: new Date(site.updated_at || site.created_at || new Date()),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const sitemap = [
    ...staticPages,
    ...resourcePages,
    ...blogPages,
    ...sitePages,
    ...orgPages,
    ...ssPages,
  ].sort((a, b) => b.priority - a.priority);

  return sitemap;
}
