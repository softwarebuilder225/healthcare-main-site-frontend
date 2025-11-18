import { Metadata } from "next";
import { generateMetadata, generateWebPageJsonLd, generateBreadcrumbJsonLd } from "@/utils/seo";
import ClientMainContent from "../../../components/layout/ClientMainContent";

export const metadata: Metadata = generateMetadata({
  title: "About Kitsa Health | Clinical Research Organizations & Solutions",
  description: "Learn about Kitsa Health's mission to transform clinical research. Connecting clinical research organizations, sites, and sponsors for better patient outcomes.",
  keywords: ["clinical research organizations",
    "clinical trial solutions",
    "clinical trial services",
    "clinical research network", "about kitsa", "clinical trials team", "healthcare AI", "medical research", "leadership team", "advisors"],
  canonical: "https://kitsa.com/about-us",
  ogImage: "https://kitsa.com/images/AboutUs/meet-our-team-1.png",
  ogImageAlt: "Kitsa Leadership Team",
});

export default function AboutUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = generateWebPageJsonLd(
    "About Kitsa",
    "https://kitsa.com/about-us",
    "Meet the Kitsa team making clinical trials accessible to everyone.",
    {
      "@type": "AboutPage",
      mainEntity: {
        "@type": "Organization",
        name: "Kitsa",
        url: "https://kitsa.com",
        logo: "https://kitsa.com/images/Logo/logo-twitter-linkedIn.png",
        founder: [
          {
            "@type": "Person",
            name: "Ajay Nyamati",
            jobTitle: "Co-Founder & CEO"
          },
          {
            "@type": "Person", 
            name: "Rohit Banga",
            jobTitle: "Co-founder & CTO"
          }
        ]
      }
    }
  );

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", url: "https://kitsa.com" },
    { name: "About Us", url: "https://kitsa.com/about-us" }
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ClientMainContent>{children}</ClientMainContent>
    </>
  );
}
