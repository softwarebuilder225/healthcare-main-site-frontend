"use client";
import { useState } from "react";

const IntegratePatientCare = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Question card data
  const questionCards = [
    {
      id: 1,
      text: "Curious about bringing clinical trials to your patients?",
      position: "absolute left-0 top-2",
      zIndex: 30,
      shadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)",
    },
    {
      id: 2,
      text: "Want to seamlessly integrate clinical trials into your practice?",
      position: "absolute left-52 top-16",
      zIndex: 20,
      shadow: "0 20px 25px -5px rgba(59, 130, 246, 0.2)",
    },
    {
      id: 3,
      text: "Ready to scale your trial operations to the next level?",
      position: "absolute left-8 top-32",
      zIndex: 10,
      shadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)",
    },
  ];

  return (
    <>
      <section className="relative p-0">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 my-10 lg:space-x-2">
            {/* Order changed for responsive layout - content first on mobile */}
            <div className="lg:col-span-6 flex flex-col justify-center order-1 lg:order-2 p-6">
              <h3 className="text-[32px] leading-[1.3] font-semibold text-foreground dark:text-white leading-tight lg:leading-tight hidden sm:block">
                <span className="text-[#0057c2]">Integrate</span> Clinical Trial
                Patient Care
              </h3>
              <h4 className="text-2xl leading-[1.4] font-semibold text-foreground dark:text-white text-center leading-tight lg:leading-tight block sm:hidden">
                <span className="text-[#0057c2]">Integrate</span> Clinical Trial
                Patient Care
              </h4>
              <p className="text-lg font-normal text-[#525866] dark:text-border mt-4 hidden sm:block">
                ARK Clinical Trials by Adaptive Research and Kitsa is designed
                to simplify and enhance your clinical trial capabilities.
              </p>
              <p className="text-base font-normal text-[#525866] dark:text-border mt-4 text-center block sm:hidden">
                ARK Clinical Trials by Adaptive Research and Kitsa is designed
                to simplify and enhance your clinical trial capabilities.
              </p>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1 px-4 pt-0 sm:pt-4">
              <div className="relative w-full max-w-lg h-64 mx-auto hidden sm:block">
                {/* Desktop Question Cards */}
                {questionCards.map((card, index) => (
                  <div
                    key={card.id}
                    className={`${card.position} transition-all duration-300 ease-in-out`}
                    style={{
                      zIndex: hoveredCard === index ? 50 : card.zIndex,
                    }}
                    onMouseEnter={() => setHoveredCard(index)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <div
                      className={`rounded-lg p-4 max-w-xs transition-all duration-300 ease-in-out ${
                        hoveredCard === index ? "transform scale-110" : ""
                      }`}
                      style={{
                        boxShadow:
                          hoveredCard === index
                            ? "0 25px 50px -12px rgba(59, 130, 246, 0.4)"
                            : card.shadow,
                        transformOrigin: "center center",
                        backgroundColor:
                          hoveredCard === index
                            ? "rgb(255, 255, 255)"
                            : "rgb(240, 242, 245)",
                      }}
                    >
                      <p className="text-sm font-medium text-foreground">
                        {card.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile Question Cards */}
              <div className="space-y-2 block sm:hidden">
                {questionCards.map((card, index) => (
                  <div
                    key={card.id}
                    onMouseEnter={() => setHoveredCard(index)}
                    onMouseLeave={() => setHoveredCard(null)}
                    onTouchStart={() => setHoveredCard(index)}
                    onTouchEnd={() => setHoveredCard(null)}
                    className={`transition-all duration-300 ease-in-out ${
                      hoveredCard === index ? "z-50" : `z-${card.zIndex}`
                    }`}
                  >
                    <div
                      className={`rounded-lg p-4 transition-all duration-300 ease-in-out ${
                        hoveredCard === index
                          ? "transform scale-110 shadow-xl"
                          : ""
                      }`}
                      style={{
                        padding: "12.8px 16px",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        boxShadow:
                          hoveredCard === index
                            ? "0 25px 50px -12px rgba(59, 130, 246, 0.4)"
                            : "none",
                        transformOrigin: "center center",
                        backgroundColor:
                          hoveredCard === index
                            ? "rgb(255, 255, 255)"
                            : "rgb(240, 242, 245)",
                      }}
                    >
                      <p className="text-base text-foreground">{card.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default IntegratePatientCare;
