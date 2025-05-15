"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

// Define types for TypeScript
interface CardData {
  number: string;
  title: string;
  bgColor: string;
  rotation: string;
}

const SiteManagementPlatform = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(false);

  // Effect to handle screen size detection
  useEffect(() => {
    const checkScreenSize = () => {
      setIsSmallScreen(window.innerWidth < 640);
    };

    // Initial check
    checkScreenSize();

    // Add event listener for resize
    window.addEventListener("resize", checkScreenSize);

    // Cleanup
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Card data for both rows
  const cardData: CardData[][] = [
    // First row
    [
      {
        number: "1",
        title: "Update your Kitsa listing",
        bgColor: "bg-[#FFF4EC]",
        rotation: "rotate(6deg)"
      },
      {
        number: "2",
        title: "Receive feasibility requests from Sponsors",
        bgColor: "bg-[#F8EDFE]",
        rotation: "rotate(-6deg)"
      },
      {
        number: "3",
        title: "Execute CDA & Run Budgeting",
        bgColor: "bg-[#F0F7FF]",
        rotation: "rotate(1.96deg)"
      }
    ],
    // Second row
    [
      {
        number: "4",
        title: "Study Startup",
        bgColor: "bg-[#FEEFEF]",
        rotation: "rotate(-5.44deg)"
      },
      {
        number: "5",
        title: "Automate pre-screening with Kitsa",
        bgColor: "bg-[#E9EFFF]",
        rotation: "rotate(1.96deg)"
      },
      {
        number: "6",
        title: "Transfer data to CTMS",
        bgColor: "bg-[#E9F8FF]",
        rotation: "rotate(-5.44deg)"
      }
    ]
  ];

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-14">
          <h2 className="text-h2 font-bold text-primary mb-2 hidden sm:block">Site Management Platform</h2>
          <h3 className="text-28 font-semibold text-primary mb-2 block sm:hidden">
            Site Management Platform
          </h3>
          <p className="text-body text-secondary hidden sm:block">
            Our comprehensive platform streamlines every aspect of clinical
            trial site management
          </p>
          <p className="text-body-sm font-normal text-primary block sm:hidden">
            Our comprehensive platform streamlines every aspect of clinical
            trial site management
          </p>
        </div>

        <div className="rounded-[24px] bg-[#FAFAFA] p-8 relative">
          {/* Grid container with background line */}
          <div className="relative">
            {/* Background line */}
            <div
              className="absolute inset-0 z-0"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                src="/images/Sites/background-line.png"
                alt="Background Flow Line"
                width={900}
                height={450}
                className="object-contain"
              />
            </div>

            {/* First row */}
            <div className="flex flex-wrap justify-center gap-12 mb-16 relative z-10">
              {cardData[0].map((card, index) => (
                <div
                  key={`row1-${index}`}
                  className={`relative transition-all duration-300 ease-in-out ${
                    hoveredCard === `row1-${index}` ? "z-10" : ""
                  }`}
                  onMouseEnter={() => setHoveredCard(`row1-${index}`)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onTouchStart={() => setHoveredCard(`row1-${index}`)}
                  onTouchEnd={() => setHoveredCard(null)}
                >
                  <div
                    className={`w-[235px] p-3 rounded-[24px] transition-all duration-300 ease-in-out`}
                    style={{
                      backgroundColor: hoveredCard === `row1-${index}` ? "rgb(255, 255, 255)" : "rgb(255, 255, 255)",
                      transform: hoveredCard === `row1-${index}` ? "scale(1.05)" : card.rotation,
                      boxShadow: hoveredCard === `row1-${index}` 
                        ? "rgba(51, 62, 77, 0.008) -0.5px 1px 1px -0.01125px, rgba(51, 62, 77, 0.01) -1px 1.5px 3px -0.0625px, rgba(51, 62, 77, 0.016) -2px 2.5px 5px -0.09375px, rgba(51, 62, 77, 0.024) -4px 4px 8px -0.125px, rgba(51, 62, 77, 0.035) -6px 7px 12px -0.15625px, rgba(51, 62, 77, 0.05) -10px 12px 22px -0.1875px, rgba(51, 62, 77, 0.082) -16px 20px 35px -0.21875px, rgba(51, 62, 77, 0.14) -30px 35px 65px -0.25px"
                        : "0px 4px 6px rgba(0, 0, 0, 0.1)",
                      transformOrigin: "50% 50% 0px",
                    }}
                  >
                    <div className="flex justify-center w-full">
                      <Image
                        src="/images/Sites/site_mng_brand.png"
                        alt="Brand"
                        width={37.45}
                        height={37.58}
                        className="object-contain"
                      />
                    </div>
                    <div className="mt-4 mb-4"></div> {/* 16px space */}
                    <div className={`p-6 ${card.bgColor} rounded-[16px] h-fit`}>
                      <div className="font-bold text-body text-tertiary figma-hand mb-2">
                        {card.number}
                      </div>
                      <h3 className="font-bold text-body-lg text-primary mt-2">
                        {card.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Second row */}
            <div className="flex flex-wrap justify-center gap-12 relative z-10">
              {cardData[1].map((card, index) => (
                <div
                  key={`row2-${index}`}
                  className={`relative transition-all duration-300 ease-in-out ${
                    hoveredCard === `row2-${index}` ? "z-10" : ""
                  }`}
                  onMouseEnter={() => setHoveredCard(`row2-${index}`)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onTouchStart={() => setHoveredCard(`row2-${index}`)}
                  onTouchEnd={() => setHoveredCard(null)}
                >
                  <div
                    className={`w-[235px] p-3 rounded-[24px] transition-all duration-300 ease-in-out`}
                    style={{
                      backgroundColor: hoveredCard === `row2-${index}` ? "rgb(255, 255, 255)" : "rgb(255, 255, 255)",
                      transform: hoveredCard === `row2-${index}` ? "scale(1.05)" : card.rotation,
                      boxShadow: hoveredCard === `row2-${index}` 
                        ? "rgba(51, 62, 77, 0.008) -0.5px 1px 1px -0.01125px, rgba(51, 62, 77, 0.01) -1px 1.5px 3px -0.0625px, rgba(51, 62, 77, 0.016) -2px 2.5px 5px -0.09375px, rgba(51, 62, 77, 0.024) -4px 4px 8px -0.125px, rgba(51, 62, 77, 0.035) -6px 7px 12px -0.15625px, rgba(51, 62, 77, 0.05) -10px 12px 22px -0.1875px, rgba(51, 62, 77, 0.082) -16px 20px 35px -0.21875px, rgba(51, 62, 77, 0.14) -30px 35px 65px -0.25px"
                        : "0px 4px 6px rgba(0, 0, 0, 0.1)",
                      transformOrigin: "50% 50% 0px",
                    }}
                  >
                    <div className="flex justify-center w-full">
                      <Image
                        src="/images/Sites/site_mng_brand.png"
                        alt="Brand"
                        width={37.45}
                        height={37.58}
                        className="object-contain"
                      />
                    </div>
                    <div className="mt-4 mb-4"></div> {/* 16px space */}
                    <div className={`p-6 ${card.bgColor} rounded-[16px] h-fit`}>
                      <div className="font-bold text-body text-tertiary figma-hand mb-2">
                        {card.number}
                      </div>
                      <h3 className="font-bold text-body-lg text-primary mt-2">
                        {card.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SiteManagementPlatform;