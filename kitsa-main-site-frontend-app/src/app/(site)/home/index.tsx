"use client";

import HomeSection from "@/app/(site)/home/Landing";
import FeaturedSites from "@/app/(site)/home/FeaturedSites";
import GetInTouch from "@/app/(site)/home/GetInTouch";
// import OurApproach from "@/app/(site)/home/OurApproach";
// import Discover from "@/app/(site)/home/Discover";
// import OurTechnology from "./OurTechnology";
// import ClinicalTrialRecruitment from "./ClinicalTrialRecruitment";
// import OurPatners from "@/app/(site)/home/OurPartners";
import BenefitsSection from "@/app/(site)/home/HowtoHelp";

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
