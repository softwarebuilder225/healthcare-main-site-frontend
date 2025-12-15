import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";

import ClinicalTrialSites from "./clinical-trial-sites";
// import SiteManagementPlatform from "./SiteManagementPlatform";
import SiteSolutions from "./site-solutions";

// import PreScreeningMain from "./prescreening/Main";
// import PreScreeningPatientRecruitment from "./prescreening/PatientRecruitment";
// import PreScreeningDayZero from "./prescreening/DayZero";

export const metadata: Metadata = {
  ...generateMetadata({
    title: "Clinical Trial Solutions for Research Sites | Kitsa Health",
    description: "Comprehensive clinical trial solutions and services for research sites. Patient recruitment, trial management, and clinical research support from leading organizations.",
    keywords: [
      "clinical trial solutions",
      "clinical trial services",
      "clinical trial recruitment",
      "clinical research organizations",
      "clinical trial management",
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
  }),
  alternates: { canonical: "https://kitsa.com/for-sites" },
  robots: { index: true, follow: true },
  openGraph: {
    url: "https://kitsa.com/for-sites",
    title: "Clinical Trial Solutions for Research Sites | Kitsa Health",
    description: "Comprehensive clinical trial solutions and services for research sites.",
  },
};

function Sites() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI-Powered Clinical Research Network",
    description: "EHR-integrated pre-screening platform for clinical trial sites to identify eligible patients quickly",
    provider: {
      "@type": "Organization",
      name: "Kitsa",
      url: "https://kitsa.com"
    },
    serviceType: "Patient PreScreening Solution",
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
