"use client";

import HomeSection from "@/app/(site)/Home/Landing";
// import OurApproach from "@/app/(site)/Home/OurApproach";
import FeaturedSites from "./FeaturedSites";
import GetInTouch from "@/app/(site)/Home/GetInTouch";
// import Discover from "@/app/(site)/Home/Discover";
// import OurTechnology from "./OurTechnology";
// import ClinicalTrialRecruitment from "./ClinicalTrialRecruitment";
// import OurPatners from "@/app/(site)/Home/OurPartners";
import BenefitsSection from "./HowtoHelp";

export default function Home() {
  console.log("ENV::: ", process.env.NODE_ENV);
  console.log('$$$$$$$$$$$$$$$', process.env.NODE_ENV === "production", process.env.NEXT_PUBLIC_NEXTAUTH_URL)
  console.log('&&&&&&&&&&&', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET, process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)
  return (
    <main>
      <HomeSection />
      <FeaturedSites />
      <BenefitsSection />
      <GetInTouch />
    </main>
  );
}
