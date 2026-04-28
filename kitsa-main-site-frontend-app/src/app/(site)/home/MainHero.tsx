"use client";

import React from "react";

import SiteSearchBox from "@/components/ui/SiteSearchBox";

const MainHero = () => {
  return (
    <section
      id="home-section"
      className="pb-8 sm:pb-16 relative overflow-visible" // Changed overflow-hidden to overflow-visible
      style={{
        background: "linear-gradient(to bottom, #F7F8FA 0%, #EDF6FF 100%)",
      }}
    >
      {/* Left side GIF background */}
      <div
        className="absolute left-0 top-0 w-40 sm:w-56 md:w-72 lg:w-96 h-full opacity-40 pointer-events-none" // Increased opacity from 20 to 40 and made wider
        style={{
          backgroundImage:
            "url('/images/Landing/landing-bg-animation-left.gif')",
          backgroundSize: "cover", // Changed from contain to cover for larger appearance
          backgroundRepeat: "no-repeat",
          backgroundPosition: "left center",
          zIndex: 1,
        }}
      />

      {/* Right side GIF background */}
      <div
        className="absolute right-0 top-0 w-40 sm:w-56 md:w-72 lg:w-96 h-full opacity-40 pointer-events-none" // Increased opacity from 20 to 40 and made wider
        style={{
          backgroundImage:
            "url('/images/Landing/landing-bg-animation-right.gif')",
          backgroundSize: "cover", // Changed from contain to cover for larger appearance
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right center",
          zIndex: 1,
        }}
      />

      <div className="container mx-auto max-w-2xl px-4 pt-0 sm:pt-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Changed this div to center content */}
          <div
            className="col-span-12 flex flex-col items-center justify-center"
            style={{ padding: "5.82% 0" }}
          >
            {/* Updated these heading classes to center text */}
            <h1 className="text-[40px] leading-[1.3] font-semibold text-kitsa-navy dark:text-white text-center hidden sm:block">
              Powering the Largest Network of Clinical Trial Sites
            </h1>
            <h2 className="text-[28px] leading-[1.3] font-semibold text-kitsa-navy dark:text-white text-center mb-5 block sm:hidden">
              Powering the Largest Network of Clinical Trial Sites
            </h2>
            {/* Updated these paragraph classes to center text */}
            <p className="text-base font-normal text-foreground dark:text-white/50 mt-4 text-center hidden sm:block">
              Look Up Your Site – make sure your profile tells your story.
            </p>
            <p className="text-sm font-normal text-foreground dark:text-white/50 text-center block sm:hidden">
              Look Up Your Site – make sure your profile tells your story.
            </p>

            {/* Geocoder Search Box - now with much higher z-index */}
            <div
              className="max-w-md relative mt-10 mx-auto w-full flex justify-center z-[9999]" // Added z-[9999] class
              style={{
                overflow: "visible",
              }}
            >
              <SiteSearchBox />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MainHero;
