import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";

import ClinicalTrialSites from "./clinical-trial-sites";
// import SiteManagementPlatform from "./SiteManagementPlatform";
import SiteSolutions from "./site-solutions";

// import PreScreeningMain from "./prescreening/Main";
// import PreScreeningPatientRecruitment from "./prescreening/PatientRecruitment";
// import PreScreeningDayZero from "./prescreening/DayZero";

export const metadata: Metadata = generateMetadata({
  title: "For Sites | Kitsa - AI-Powered Clinical Trial Patient Recruitment",
  description: "Kitsa's AI-powered pre-screening platform connects to your EHR to identify eligible patients quickly, and kickstart your trials from day zero. Streamline patient recruitment for clinical trial sites.",
  keywords: [
    "clinical trial sites",
    "patient recruitment",
    "EHR integration",
    "pre-screening platform",
    "trial site solutions",
    "patient identification",
    "clinical trial enrollment",
    "site startup"
  ],
  canonical: "https://kitsa.com/for-sites",
});

function Sites() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI-Powered Clinical Trial Patient Recruitment",
    description: "EHR-integrated pre-screening platform for clinical trial sites to identify eligible patients quickly",
    provider: {
      "@type": "Organization",
      name: "Kitsa",
      url: "https://kitsa.com"
    },
    serviceType: "Patient Recruitment Software",
    audience: {
      "@type": "Audience",
      audienceType: "Clinical Trial Sites"
    },
    offers: {
      "@type": "Offer",
      description: "EHR integration, patient pre-screening, and trial enrollment optimization"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClinicalTrialSites />
      <SiteSolutions />
    </>
  );
}

export default Sites;
