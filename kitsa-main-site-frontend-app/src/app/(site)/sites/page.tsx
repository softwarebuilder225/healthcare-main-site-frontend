import { Metadata } from "next";

import ClinicalTrialSites from "./ClinicalTrialSites";
import SiteManagementPlatform from "./SiteManagementPlatform";
import SiteSolutions from "./SiteSolutions";

// import PreScreeningMain from "./PreScreening/Main";
// import PreScreeningPatientRecruitment from "./PreScreening/PatientRecruitment";
// import PreScreeningDayZero from "./PreScreening/DayZero";

// import ARKClinicalTrial from "./SiteStartup/Main";
// import ARKPatientCare from "./SiteStartup/ARKHelp";
// import ARKHelp from "./SiteStartup/IntegratePatientCare";
// import ARKOurExpertise from "./SiteStartup/OurExpertise";

export const metadata: Metadata = {
  title: "Kitsa",
  description:
    "Kitsa's AI-powered pre-screening platform connects to your EHR to identify eligible patients quickly, and kickstart your trials from day zero.",
  keywords: [
    "Pre-Screening",
    "Patient Recruitment",
    "Day Zero",
    "Site Startup",
    "Integrate Clinical Trial Patient Care",
    "ARK Help",
    "Expertise",
  ],
  openGraph: {
    url: "https://kitsa.site",
    type: "website",
    title: "Kitsa",
    description:
      "Kitsa's AI-powered pre-screening platform connects to your EHR to identify eligible patients quickly, and kickstart your trials from day zero.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.site",
  },
};

function Sites() {
  return (
    <>
      <ClinicalTrialSites />
      <SiteManagementPlatform />
      <SiteSolutions />
    </>
  );
}

export default Sites;
