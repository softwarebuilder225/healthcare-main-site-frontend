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
    window.addEventListener("resize", checkScreenSize);

    // Cleanup
    return () => window.removeEventListener("resize", checkScreenSize);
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
            <h3 className="text-[32px] leading-[1.3] font-bold text-foreground dark:text-white mx-auto hidden sm:block">
              Our Expertise
            </h3>
            <h4 className="text-2xl leading-[1.4] font-semibold text-foreground dark:text-white mx-auto block sm:hidden">
              Our Expertise
            </h4>
            <p className="text-base font-normal text-[#525866] dark:text-border mb-3 mt-5 hidden sm:block">
              With over 625+ clinical trials worth of experience combined, our
              team of researchers and AI-powered tools are here to guide your
              journey.
            </p>
            <p className="text-base font-normal text-[#525866] dark:text-border mb-3 mt-5 block sm:hidden">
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
                  className={`flex flex-col transition-all duration-300 ease-in-out ${
                    hoveredCard === index ? "transform scale-110" : ""
                  }`}
                  style={{
                    padding: "24px 16px",
                    borderRadius: "16px",
                    backgroundColor:
                      hoveredCard === index
                        ? "rgb(255, 255, 255)"
                        : "rgb(240, 242, 245)",
                    boxShadow:
                      hoveredCard === index
                        ? "rgba(51, 62, 77, 0.008) -1.00776px 2.17572px 2.16793px -0.01125px, rgba(51, 62, 77, 0.01) -2.38858px 2.78667px 5.13837px -0.0625px, rgba(51, 62, 77, 0.016) -4.35701px 5.08316px 9.37292px -0.09375px, rgba(51, 62, 77, 0.024) -7.24352px 8.45077px 15.5824px -0.125px, rgba(51, 62, 77, 0.035) -11.6977px 13.6473px 25.1644px -0.15625px, rgba(51, 62, 77, 0.05) -19.1486px 22.3393px 41.1916px -0.1875px, rgba(51, 62, 77, 0.082) -32.9715px 38.4667px 70.9292px -0.21875px, rgba(51, 62, 77, 0.14) -60px 70px 129.074px -0.25px"
                        : "rgba(51, 62, 77, 0.008) 0px 0px 0px 0px, rgba(51, 62, 77, 0.01) 0px 0px 0px 0px, rgba(51, 62, 77, 0.016) 0px 0px 0px 0px, rgba(51, 62, 77, 0.024) 0px 0px 0px 0px, rgba(51, 62, 77, 0.035) 0px 0px 0px 0px, rgba(51, 62, 77, 0.05) 0px 0px 0px 0px, rgba(51, 62, 77, 0.082) 0px 0px 0px 0px, rgba(51, 62, 77, 0.14) 0px 0px 0px 0px",
                    transformOrigin: "50% 50% 0px",
                    height: isSmallScreen ? "139px" : "195px",
                    border:
                      hoveredCard === index
                        ? "0.5px solid rgba(26,31,54,0.05)"
                        : "0px solid rgba(0, 0, 0, 0)",
                    borderStyle: "none",
                    transform: hoveredCard === index ? "scale(1.1)" : "none",
                  }}
                >
                  <div className="mb-3 sm:mb-5">
                    <img
                      src={card.imgSrc}
                      alt={card.title}
                      className="w-auto h-auto max-w-[40px] max-h-[40px]"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-[#2b303b] mb-1 hidden sm:block">
                    {card.title}
                  </h3>
                  <h3 className="text-base font-medium text-[#2b303b] mb-1 block sm:hidden">
                    {card.title}
                  </h3>
                  <p className="text-base text-[#2b303b] dark:text-border hidden sm:block">
                    {card.description}
                  </p>
                  <p className="text-sm text-[#525866] dark:text-border block sm:hidden">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {/* Button for small screens - appears below text items */}
          <div className="flex justify-center sm:hidden order-3 mt-4">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-[#0057c2] font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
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
