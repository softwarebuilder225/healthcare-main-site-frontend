"use client";

import HomeSection from "@/app/(site)/Home/Landing";
import FeaturedSites from "@/app/(site)/Home/FeaturedSites";
import GetInTouch from "@/app/(site)/Home/GetInTouch";
// import OurApproach from "@/app/(site)/Home/OurApproach";
// import Discover from "@/app/(site)/Home/Discover";
// import OurTechnology from "./OurTechnology";
// import ClinicalTrialRecruitment from "./ClinicalTrialRecruitment";
// import OurPatners from "@/app/(site)/Home/OurPartners";
import BenefitsSection from "@/app/(site)/Home/HowtoHelp";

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
