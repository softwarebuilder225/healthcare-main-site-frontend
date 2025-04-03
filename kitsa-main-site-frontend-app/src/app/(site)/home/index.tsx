"use client";

import HomeSection from "@/app/(site)/home/Landing";
import FeaturedSites from "./FeaturedSites";
import GetInTouch from "@/app/(site)/home/GetInTouch";
// import OurApproach from "@/app/(site)/Home/OurApproach";
// import Discover from "@/app/(site)/Home/Discover";
// import OurTechnology from "./OurTechnology";
// import ClinicalTrialRecruitment from "./ClinicalTrialRecruitment";
// import OurPatners from "@/app/(site)/Home/OurPartners";
import BenefitsSection from "./HowtoHelp";

export default function Home() {
  return (
    <main>
      <HomeSection />
      <FeaturedSites />
      <BenefitsSection />
      <GetInTouch />
    </main>
  );
}
