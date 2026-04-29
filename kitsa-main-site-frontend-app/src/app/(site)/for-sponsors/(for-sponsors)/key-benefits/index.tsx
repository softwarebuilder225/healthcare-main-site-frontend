"use client";
import { useState } from "react";
import { Layers, Users, Clock, TrendingUp } from "lucide-react";

const KeyBenefits = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Array of expertise cards data
  const expertiseCards = [
    {
      imgSrc: <Users size={36} color={"#133882"} />,
      description:
        "Unlock Access to Diverse and Underrepresented Patient Populations",
    },
    {
      imgSrc: <Layers size={36} color={"#133882"} />,
      description:
        "Reduce Operational Risk with Broader Networks and Data-Driven strategy",
    },
    {
      imgSrc: <Clock size={36} color={"#133882"} />,
      description: "Accelerate Site Selection from Months to Days",
    },
    {
      imgSrc: <TrendingUp size={36} color={"#133882"} />,
      description: "Smarter Budgets with Targeted Outreach",
    },
  ];

  return (
    <>
      <section className="relative pb-4 pt-12 sm:py-16" id="insights">
        <div className="container mx-auto">
          <div className="text-center mb-8 sm:mb-12 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-[40px] leading-[1.3] font-bold text-kitsa-navy dark:text-white mx-auto hidden sm:block">
              Key Benefits
            </h2>
            <h4 className="text-2xl leading-[1.4] font-semibold text-kitsa-navy dark:text-white mx-auto block sm:hidden">
              Key Benefits
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
            {expertiseCards.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${
                  hoveredCard === index ? "z-10" : ""
                }`}
              >
                <div
                  className={`border border-border rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${
                    hoveredCard === index
                      ? "shadow-lg transform scale-105 bg-card"
                      : "bg-card"
                  }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                    {card.imgSrc}
                  </div>
                  <p className="text-lg text-muted-foreground dark:text-border mt-auto">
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

export default KeyBenefits;
