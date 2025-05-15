"use client";
import { useState, useEffect } from "react";

const InsightsByNumbers = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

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

  // Array of expertise cards data
  const expertiseCards = [
    {
      imgSrc: "/images/Sponsors/Group.png",
      title: "150,000+",
      description: "Clinical Trial Sites",
    },
    {
      imgSrc: "/images/Sponsors/patients.png",
      title: "80M+",
      description: "Patient Lives Covered",
    },
    {
      imgSrc: "/images/Sponsors/past trials.png",
      title: "100+",
      description: "Total Trials Recruited",
    },
    {
      imgSrc: "/images/Sponsors/sponsors.png",
      title: "5+",
      description: "Sponsors worked with",
    },
  ];

  return (
    <>
      <section className="relative pb-4 pt-12 sm:py-16" id="insights">
        <div className="container mx-auto">
          <div className="text-center mb-8 sm:mb-12 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-h2 font-bold text-primary dark:text-white mx-auto hidden sm:block">
              Insights by Numbers
            </h2>
            <h4 className="text-h4 font-semibold text-primary dark:text-white mx-auto block sm:hidden">
              Insights by Numbers
            </h4>
            <p className="text-body font-normal text-secondary dark:text-gray-300 mt-2 hidden sm:block">
              Kitsa's extensive network delivers unprecedented access to
              clinical trial sites and patient populations
            </p>
            <p className="text-base font-normal text-secondary dark:text-gray-300 mt-2 block sm:hidden">
              Kitsa's extensive network delivers unprecedented access to
              clinical trial sites and patient populations
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
            {expertiseCards.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`relative transition-all duration-300 ease-in-out ${
                  hoveredCard === index ? "z-10" : ""
                }`}
              >
                <div
                  className={`border border-gray-200 rounded-2xl p-6 text-center transition-all duration-300 ease-in-out ${
                    hoveredCard === index
                      ? "shadow-lg transform scale-105 bg-white"
                      : "bg-white"
                  }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mx-auto mb-4 w-12 h-12 bg-blue-50 flex items-center justify-center rounded-[12.8px]">
                    <img
                      src={card.imgSrc}
                      alt={card.description}
                      className="w-6 h-6"
                    />
                  </div>
                  <h3 className="text-[30px] font-semibold text-brand mb-2">
                    {card.title}
                  </h3>
                  <p className="text-body-lg text-primary dark:text-gray-300">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default InsightsByNumbers;
