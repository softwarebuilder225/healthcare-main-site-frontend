"use client";

import MainHero from "./MainHero";
import FeaturedSites from "./FeaturedSites";
import BenefitsSection from "./BenefitsSection";
import GetInTouch from "./GetInTouch";

export default function Home() {
  return (
    <main>
      <MainHero />
      <FeaturedSites />
      <BenefitsSection />
      <GetInTouch />
    </main>
  );
}
