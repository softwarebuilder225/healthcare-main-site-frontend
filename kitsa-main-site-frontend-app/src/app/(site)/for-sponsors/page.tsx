import { Metadata } from "next";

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

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Ensure Trial Success with Data-Driven Site Decisions",
  keywords: [
    "Site Selection",
    "Find the Right Sites, Faster",
    "Selecting the right site",
    "Protocol Feasibility",
    "Day One",
    "Partner with Kitsa",
  ],
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description: "Ensure Trial Success with Data-Driven Site Decisions",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com",
  },
};

function Sponsors() {
  return (
    <>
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
