"use client";
import React from "react";
import { useState } from "react";

const CustomersVouch: React.FC = () => {
  // State to track which card is being hovered
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Statistics data
  const statistics = [
    {
      value: "90%",
      description: "Reduction in patient-rescreening efforts",
    },
    {
      value: "2x",
      description: "Increase in qualified patients",
    },
    {
      value: "68%",
      description: "Reduction in screening failures",
    },
  ];

  return (
    <section className="py-16 bg-card">
      <div className="container mx-auto px-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-16 mb-16">
          {statistics.map((stat, index) => (
            <div
              key={index}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              onTouchStart={() => setHoveredCard(index)}
              onTouchEnd={() => setHoveredCard(null)}
              className={`relative transition-all duration-300 ease-in-out ${hoveredCard === index ? "z-10" : ""
                }`}
            >
              <div
                className={`border border-border rounded-3xl p-6 text-left transition-all duration-300 ease-in-out h-40 flex flex-col justify-between ${hoveredCard === index
                  ? "shadow-lg transform scale-105 bg-card"
                  : "bg-card"
                  }`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                <div className="mb-4">
                  <h3 className="text-2xl md:text-4xl font-bold text-primary">
                    {stat.value}
                  </h3>
                </div>
                <p className="text-base md:text-lg font-medium text-primary leading-tight flex-1 flex items-end">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial Section */}
        <div className="relative bg-card px-4 py-12 md:p-12 rounded-lg">
          {/* Top gradient border */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>

          {/* Bottom gradient border */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>

          {/* contents */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
            {/* Left side - Heading */}
            <div className="lg:col-span-2">
              <h2 className="text-xl md:text-3xl font-bold text-primary leading-tight text-center md:text-left">
                Trusted by Customers
              </h2>
            </div>

            {/* Right side - Testimonial */}
            <div className="lg:col-span-3">
              <blockquote className="text-lg text-foreground font-semibold leading-relaxed mb-6 italic">
                "At our sites, diversity is key to advancing research. Kitsa's AI-powered pre-screening tool helps us prioritize diverse patients by filtering and weighting data from our providers, ensuring inclusivity and equitable representation in our studies."
              </blockquote>

              {/* Customer Title */}
              <p className="text-muted-foreground font-medium">Managing Director, Site Network</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomersVouch;