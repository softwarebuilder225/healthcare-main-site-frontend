import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";

import SponsorHero from "./hero";
import InsightsByNumbers from "./insights";
import KeyFeatures from "./key-features";
import KeyBenefits from "./key-benefits";

export const metadata: Metadata = generateMetadata({
  title: "Clinical Trial Services for Research Sites | Kitsa Health",
  description: "Comprehensive clinical trial services for research sites. Access trials, manage recruitment, and streamline operations with our clinical trial management platform.",
  keywords: [
    "clinical trial services",
    "clinical trial management",
    "clinical trial recruitment",
    "clinical research organizations",
    "patient recruitment",
    "clinical trial sponsors",
    "site selection",
    "protocol feasibility",
    "patient recruitment",
    "clinical trial optimization",
    "data-driven site decisions",
    "trial success",
    "sponsor solutions"
  ],
  canonical: "https://kitsa.com/for-sponsors", // keep non-www, no trailing slash
});

function Sponsors() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Clinical Trial Site Selection & Protocol Feasibility",
    description: "Data-driven site selection and protocol feasibility services for clinical trial sponsors",
    provider: {
      "@type": "Organization",
      name: "Kitsa",
      url: "https://kitsa.com"
    },
    serviceType: "Clinical Trial Management",
    audience: {
      "@type": "Audience",
      audienceType: "Clinical Trial Sponsors"
    },
    offers: {
      "@type": "Offer",
      description: "Site selection, protocol feasibility, and patient recruitment optimization"
    }
  };

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": "https://kitsa.com/for-sponsors#webpage",
    url: "https://kitsa.com/for-sponsors",
    name: "Clinical Trial Services for Research Sites | Kitsa Health",
    description: "Comprehensive clinical trial services for research sites.",
    isPartOf: { "@type": "Website", url: "https://kitsa.com", name: "Kitsa" }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }} />
      <SponsorHero />
      <InsightsByNumbers />
      <KeyFeatures />
      <KeyBenefits />
    </>
  );
}

export default Sponsors;
