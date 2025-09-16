import { Metadata } from "next";
import { generateMetadata, generateWebPageJsonLd } from "@/utils/seo";

export const metadata: Metadata = generateMetadata({
  title: "About Us | Kitsa - Clinical Trials Recruitment AI",
  description: "Meet the Kitsa team making clinical trials accessible to everyone. Led by experienced healthcare and AI experts, we're revolutionizing how patients connect with medical research.",
  keywords: ["about kitsa", "clinical trials team", "healthcare AI", "medical research", "leadership team", "advisors"],
  canonical: "https://kitsa.com/about-us",
  ogImage: "https://kitsa.com/images/AboutUs/meet-our-team-1.png",
  ogImageAlt: "Kitsa Leadership Team",
});

import ClientMainContent from "./ClientMainContent";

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
        logo: "https://kitsa.com/images/Logo/kitsa-logo-primary.png",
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClientMainContent>{children}</ClientMainContent>
    </>
  );
}
