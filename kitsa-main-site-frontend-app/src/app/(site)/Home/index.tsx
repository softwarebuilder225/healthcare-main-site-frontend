"use client"

import HomeSection from "@/app/(site)/Home/Landing";
import OurApproach from "@/app/(site)/Home/OurApproach";
import GetInTouch from "@/app/(site)/Home/GetInTouch";
import Discover from "@/app/(site)/Home/Discover";
import OurTechnology from "./OurTechnology";
import ClinicalTrialRecruitment from "./ClinicalTrialRecruitment";
import OurPatners from "@/app/(site)/Home/OurPartners";

export default function Home() {
  console.log('ENV::: ', process.env.NODE_ENV)
  return (
    <main>
      <HomeSection />
      <OurApproach />
      <Discover />
      <OurTechnology />
      <ClinicalTrialRecruitment />
      <OurPatners />
      <GetInTouch />
    </main>
  );
}
