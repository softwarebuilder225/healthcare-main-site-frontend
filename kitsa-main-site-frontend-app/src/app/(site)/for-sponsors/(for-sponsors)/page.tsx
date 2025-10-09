import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";

import SponsorHero from "./hero";
import InsightsByNumbers from "./insights";
import KeyFeatures from "./key-features";
// import InSites from "./InSites";
// import Keys from "./Keys";
import KeyBenefits from "./key-benefits";

// import SiteSelectionMain from "./SiteSelection/Main";
// import FindRightSites from "./SiteSelection/FindRightSites";
// import SelectRightSite from "./SiteSelection/SelectRightSite";
// import ProtocolFeasibilityMain from "./ProtocolFeasibility/Main";
// import OptimizeTrial from "./ProtocolFeasibility/OptimizeTrial";
// import Kitsa from "./ProtocolFeasibility/Kitsa";
// import PartnerWithKitsa from "./PartnerWithKitsa";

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
  canonical: "https://kitsa.com/for-sponsors",
});

function Sponsors() {
  const jsonLd = {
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SponsorHero />
      <InsightsByNumbers />
      <KeyFeatures />
      {/* <InSites /> */}
      {/* <Keys /> */}
      <KeyBenefits />
    </>
  );
}

export default Sponsors;
