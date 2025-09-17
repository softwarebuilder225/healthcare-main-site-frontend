import { Metadata } from "next";
import { ReactNode } from "react";

interface Props {
  params: { profileId: string };
  children: ReactNode;
}

async function getSiteData(profileId: string): Promise<any> {
  try {
    // TODO: Replace with your actual API endpoint for fetching site data when ready
    // Example endpoints you might have:
    // - /api/site/profile/${profileId}
    // - /api/sites/${profileId}
    // - /api/clinical-sites/${profileId}
    
    // For now, return null until API is implemented
    console.log(`Site data API not implemented yet for profileId: ${profileId}`);
    return null;
    
    // When ready, uncomment and update this:
    // const apiUrl = process.env.NEXT_PUBLIC_BACKEND_APB_API_URL || process.env.NEXT_PUBLIC_API_URL;
    // const response = await fetch(`${apiUrl}/api/site/profile/${profileId}`, {
    //   next: { revalidate: 86400 }, // Cache for 24 hours
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    // });
    // 
    // if (!response.ok) {
    //   console.warn(`Failed to fetch site data for ${profileId}: ${response.status}`);
    //   return null;
    // }
    // 
    // const data = await response.json();
    // return data?.data || data; // Handle both {data: {...}} and direct {...} responses
  } catch (error) {
    console.error('Error fetching site data:', error);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { profileId } = params;
  
  // Fetch site data for metadata
  const siteData = await getSiteData(profileId);
  
  if (!siteData) {
    return {
      title: "Clinical Trial Site - Kitsa",
      description: "Find clinical trial opportunities at this research site through Kitsa's clinical trial recruitment platform.",
      alternates: {
        canonical: `https://kitsa.com/s/${profileId}`,
      },
    };
  }

  // Extract site information (adjust based on your API response structure)
  const siteName = (siteData as any)?.name || (siteData as any)?.site_name || "Clinical Trial Site";
  const location = (siteData as any)?.location || (siteData as any)?.city || "";
  const description = (siteData as any)?.description || `${siteName} is a clinical research site specializing in clinical trials. Find current recruitment opportunities and connect with patients through Kitsa.`;

  return {
    title: `${siteName} - Clinical Trial Site${location ? ` in ${location}` : ""} | Kitsa`,
    description: description.length > 160 ? description.substring(0, 157) + "..." : description,
    keywords: [
      siteName,
      "clinical trial site",
      "clinical research",
      "patient recruitment",
      location,
      "medical research",
      "clinical studies"
    ].filter(Boolean),
    openGraph: {
      url: `https://kitsa.com/s/${profileId}`,
      type: "website",
      title: `${siteName} - Clinical Trial Site${location ? ` in ${location}` : ""}`,
      description: description,
      images: [
        {
          url: "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
          width: 1200,
          height: 630,
          alt: `${siteName} - Clinical Trial Site`,
        }
      ],
    },
    alternates: {
      canonical: `https://kitsa.com/s/${profileId}`,
    },
  };
}

export default function SiteProfileLayout({ children, params }: { children: ReactNode; params: { profileId: string } }) {
  // Generate JSON-LD structured data for the clinical trial site
  const generateSiteJsonLd = async () => {
    const siteData = await getSiteData(params.profileId);
    
    if (!siteData) return null;

    return {
      "@context": "https://schema.org",
      "@type": "MedicalOrganization",
      "name": (siteData as any)?.name || (siteData as any)?.site_name,
      "url": `https://kitsa.com/s/${params.profileId}`,
      "description": (siteData as any)?.description || `Clinical research site specializing in clinical trials and medical research.`,
      "medicalSpecialty": "Clinical Research",
      "address": (siteData as any)?.address ? {
        "@type": "PostalAddress",
        "streetAddress": (siteData as any)?.address?.street,
        "addressLocality": (siteData as any)?.address?.city || (siteData as any)?.city,
        "addressRegion": (siteData as any)?.address?.state || (siteData as any)?.state,
        "postalCode": (siteData as any)?.address?.zip || (siteData as any)?.zip,
        "addressCountry": (siteData as any)?.address?.country || (siteData as any)?.country || "US"
      } : undefined,
      "contactPoint": (siteData as any)?.contact ? {
        "@type": "ContactPoint",
        "telephone": (siteData as any)?.contact?.phone,
        "email": (siteData as any)?.contact?.email,
        "contactType": "Clinical Research Inquiries"
      } : undefined,
      "sameAs": [
        "https://kitsa.com",
        ...((siteData as any)?.website ? [(siteData as any)?.website] : [])
      ]
    };
  };

  return (
    <>
      {/* JSON-LD structured data will be added via useEffect in the client component */}
      {children}
    </>
  );
}