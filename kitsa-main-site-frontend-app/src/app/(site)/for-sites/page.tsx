import { Metadata } from "next";

import ClinicalTrialSites from "./clinical-trial-sites";
// import SiteManagementPlatform from "./SiteManagementPlatform";
import SiteSolutions from "./site-solutions";

// import PreScreeningMain from "./prescreening/Main";
// import PreScreeningPatientRecruitment from "./prescreening/PatientRecruitment";
// import PreScreeningDayZero from "./prescreening/DayZero";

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
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description:
      "Kitsa's AI-powered pre-screening platform connects to your EHR to identify eligible patients quickly, and kickstart your trials from day zero.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com",
  },
};

function Sites() {
  return (
    <>
      <ClinicalTrialSites />
      <SiteSolutions />
    </>
  );
}

export default Sites;
