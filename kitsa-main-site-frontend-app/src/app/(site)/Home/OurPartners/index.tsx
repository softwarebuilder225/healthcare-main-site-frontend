"use client";
import React, { useState } from "react";

const PartnerData: {
  title: string;
  description: string;
  imgSrc: string;
}[] = [
  {
    title: "Adaptive Research",
    description:
      "A leading integrated clinical trials organization dedicated to democratizing trial access, empowering community physicans to actively engage in clinical research.",
    imgSrc: "/images/Partners/adaptive.png",
  },
  {
    title: "RapidTrials",
    description:
      "With 25+ years of expertise, RapidTrials is an international leader in clinical operations, helping bring new therapies to market faster.",
    imgSrc: "/images/Partners/rapidtrials.png",
  },
];

const OurPartner = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  return (
    <section className="bg-primary/15 pb-4 pt-12 sm:py-16 px-6">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-8">
          <h2 className="text-h2 font-semibold text-mid dark:text-white hidden sm:block">
            Our&nbsp;<span className="text-primary">Partners</span>
          </h2>
          <h3 className="text-28 font-semibold text-mid dark:text-white block sm:hidden">
            Our&nbsp;<span className="text-primary">Partners</span>
          </h3>
        </div>

        {/* Grid layout for medium and large screens */}
        <div className="hidden sm:grid sm:grid-cols-1 md:grid-cols-2 gap-10 mb-12 px-4">
          {PartnerData.map((items, i) => (
            <div
              key={i}
              className="relative"
              onMouseEnter={() => setHoveredCard(i)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div
                className={`box-shadow-card relative flex flex-col transition-all duration-300 ease-in-out ${
                  hoveredCard === i ? "transform scale-110 shadow-xl z-10" : ""
                }`}
                style={{
                  height: "200px",
                  backgroundColor: "white",
                  borderRadius: "16px",
                  boxShadow:
                    hoveredCard === i
                      ? "0 25px 50px rgba(0, 0, 0, 0.25)"
                      : "0 4px 6px rgba(0, 0, 0, 0.05)",
                  padding: "24px",
                  cursor: "pointer",
                  transformOrigin: "center center",
                }}
              >
                <div className="flex-1">
                  <h5 className="text-body-lg font-bold text-high-light dark:text-white">
                    {items.title}
                  </h5>
                  <h5 className="text-body font-normal text-mid-light dark:text-white pt-2">
                    {items.description}
                  </h5>
                </div>
                <div className="w-full flex justify-end">
                  {items.imgSrc && (
                    <img
                      src={items.imgSrc}
                      alt={`${
                        items?.imgSrc?.split("/")?.pop()?.split(".")[0]
                      } logo`}
                      className="w-auto h-auto max-w-[133px] max-h-[33px]"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stack layout for small screens */}
        <div className="block sm:hidden">
          {PartnerData.map((items, i) => (
            <div
              key={i}
              className="mb-10"
              onMouseEnter={() => setHoveredCard(i)}
              onMouseLeave={() => setHoveredCard(null)}
              onTouchStart={() => setHoveredCard(i)}
              onTouchEnd={() => setHoveredCard(null)}
            >
              <div
                className={`p-4 py-8 box-shadow-card partner-slider-card relative flex flex-col transition-all duration-300 ease-in-out ${
                  hoveredCard === i ? "transform scale-110 shadow-xl z-10" : ""
                }`}
                style={{
                  height: "200px",
                  backgroundColor: "white",
                  borderRadius: "16px",
                  boxShadow:
                    hoveredCard === i
                      ? "0 25px 50px rgba(0, 0, 0, 0.25)"
                      : "0 4px 6px rgba(0, 0, 0, 0.05)",
                  transformOrigin: "center center",
                  padding: "24px",
                }}
              >
                <div className="flex-1">
                  <h4 className="text-body font-bold text-high-light dark:text-white">
                    {items.title}
                  </h4>
                  <h5 className="text-body-sm font-normal text-mid-light dark:text-white pt-2">
                    {items.description}
                  </h5>
                </div>
                <div className="mt-4 w-full flex justify-end">
                  {items.imgSrc && (
                    <img
                      src={items.imgSrc}
                      alt={`${
                        items?.imgSrc?.split("/")?.pop()?.split(".")[0]
                      } logo`}
                      className="w-auto h-auto max-w-[133px] max-h-[33px]"
                      style={{ alignSelf: "flex-end" }}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurPartner;
