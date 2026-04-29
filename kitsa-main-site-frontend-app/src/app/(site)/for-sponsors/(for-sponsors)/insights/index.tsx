"use client";
import { useState } from "react";
import { Hospital, Users, BriefcaseBusiness, Ribbon } from "lucide-react";

const InsightsByNumbers = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Array of expertise cards data
  const expertiseCards = [
    {
      imgSrc: <Hospital size={36} color={"#133882"} />,
      title: "100,000+",
      description: "Clinical Trial Sites",
    },
    {
      imgSrc: <Users size={36} color={"#133882"} />,
      title: "80M+",
      description: "Patient Lives Covered",
    },
    {
      imgSrc: <BriefcaseBusiness size={36} color={"#133882"} />,
      title: "50+",
      description: "Total Trials Recruited",
    },
    {
      imgSrc: <Ribbon size={36} color={"#133882"} />,
      title: "5+",
      description: "Sponsors worked with",
    },
  ];

  return (
    <>
      <section className="relative pb-4 pt-12 sm:py-16" id="insights">
        <div className="container mx-auto">
          <div className="text-center mb-8 sm:mb-12 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-[40px] leading-[1.3] font-bold text-kitsa-navy dark:text-white mx-auto hidden sm:block">
              Insights by Numbers
            </h2>
            <h4 className="text-2xl leading-[1.4] font-semibold text-kitsa-navy dark:text-white mx-auto block sm:hidden">
              Insights by Numbers
            </h4>
            <p className="text-base font-normal text-muted-foreground dark:text-border mt-2 hidden sm:block">
              Kitsa's extensive network delivers unprecedented access to
              clinical trial sites and patient populations
            </p>
            <p className="text-base font-normal text-muted-foreground dark:text-border mt-2 block sm:hidden">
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
                  className={`border border-border rounded-2xl p-6 transition-all duration-300 ease-in-out ${
                    hoveredCard === index
                      ? "shadow-lg transform scale-105 bg-card"
                      : "bg-card"
                  }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4 w-12 h-12 rounded-[12.8px]">
                    {card.imgSrc}
                  </div>
                  <h3 className="text-[30px] font-semibold text-kitsa-navy mb-2">
                    {card.title}
                  </h3>
                  <p className="text-lg text-muted-foreground dark:text-border">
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
