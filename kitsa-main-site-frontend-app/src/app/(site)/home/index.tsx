"use client";

import { useEffect, useState } from "react";

import MainHero from "./MainHero";
import FeaturedSites from "./FeaturedSites";
import BenefitsSection from "./BenefitsSection";
import GetInTouch from "./GetInTouch";

export default function Home() {
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    // Get the header element and its height
    const headerElement = document.querySelector("header");
    if (headerElement) {
      const height = headerElement.offsetHeight;
      setHeaderHeight(height);
    }

    // Update on resize
    const handleResize = () => {
      const headerElement = document.querySelector("header");
      if (headerElement) {
        const height = headerElement.offsetHeight;
        setHeaderHeight(height);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <main
      style={{
        minHeight: `calc(100dvh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`,
      }}
    >
      <MainHero />
      <FeaturedSites />
      <BenefitsSection />
      <GetInTouch />
    </main>
  );
}
