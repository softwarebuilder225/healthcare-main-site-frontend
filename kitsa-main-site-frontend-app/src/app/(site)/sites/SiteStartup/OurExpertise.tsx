"use client";
import { useState, useEffect } from "react";

const ARKOurExpertise = () => {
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
    window.addEventListener('resize', checkScreenSize);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Array of expertise cards data
  const expertiseCards = [
    {
      imgSrc: "/images/Sites/expertise-01.svg",
      title: "Trial Site Setup",
      description: "Infrastructure, compliance, and beyond.",
    },
    {
      imgSrc: "/images/Sites/expertise-02.svg",
      title: "Training & Support",
      description: "Tailored for your success.",
    },
    {
      imgSrc: "/images/Sites/expertise-03.svg",
      title: "Trial Operations",
      description: "End-to-end support for smooth execution.",
    },
    {
      imgSrc: "/images/Sites/expertise-04.svg",
      title: "Business Development",
      description: "Securing the right clinical trials for practice.",
    },
  ];

  return (
    <>
      <section className="relative pb-4 pt-12 sm:py-16">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <div className="text-center mb-4 sm:mb-10 mx-auto lg:max-w-60% px-6">
            <h3 className="text-h3 font-bold text-high dark:text-white mx-auto hidden sm:block">
              Our Expertise
            </h3>
            <h4 className="text-h4 font-semibold text-high dark:text-white mx-auto block sm:hidden">
              Our Expertise
            </h4>
            <p className="text-body font-normal text-low dark:text-gray-300 mb-3 mt-5 hidden sm:block">
              With over 625+ clinical trials worth of experience combined, our
              team of researchers and AI-powered tools are here to guide your
              journey.
            </p>
            <p className="text-base font-normal text-low dark:text-gray-300 mb-3 mt-5 block sm:hidden">
              With over 625+ clinical trials worth of experience combined, our
              team of researchers and AI-powered tools are here to guide your
              journey.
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
                  className={`border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col transition-all duration-300 ease-in-out ${
                    hoveredCard === index ? "transform scale-110 shadow-xl" : ""
                  }`}
                  style={{
                    padding: "24px 16px",
                    borderRadius: "8px",
                    backgroundColor: "white",
                    boxShadow: hoveredCard === index ? "0 15px 30px rgba(0, 0, 0, 0.15)" : "none",
                    transformOrigin: "center center",
                    height: isSmallScreen ? "139px" : "195px"
                  }}
                >
                  <div className="mb-3 sm:mb-5">
                    <img
                      src={card.imgSrc}
                      alt={card.title}
                      className="w-auto h-auto max-w-[40px] max-h-[40px]"
                    />
                  </div>
                  <h3 className="text-body-lg font-bold text-mid mb-1 hidden sm:block">
                    {card.title}
                  </h3>
                  <h3 className="text-body font-medium text-mid mb-1 block sm:hidden">
                    {card.title}
                  </h3>
                  <p className="text-body text-mid dark:text-gray-300 hidden sm:block">
                    {card.description}
                  </p>
                  <p className="text-body-sm text-low dark:text-gray-300 block sm:hidden">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {/* Button for small screens - appears below text items */}
          <div className="flex justify-center sm:hidden order-3 mt-4">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default ARKOurExpertise;