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
    <section className="py-16 bg-white">
      <div className="container mx-auto px-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 mb-16">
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
                className={`border border-gray-200 rounded-3xl p-6 text-left transition-all duration-300 ease-in-out h-40 flex flex-col justify-between ${hoveredCard === index
                  ? "shadow-lg transform scale-105 bg-white"
                  : "bg-white"
                  }`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                <div className="mb-4">
                  <h3 className="text-5xl font-bold text-blue-500">
                    {stat.value}
                  </h3>
                </div>
                <p className="text-lg font-medium text-primary leading-tight flex-1 flex items-end">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial Section */}
        <div className="bg-blue-50 rounded-3xl p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-20 items-center">
            {/* Left side - Heading (40% width) */}
            <div className="lg:col-span-1">
              <h2 className="text-3xl md:text-4xl font-bold text-blue-900 leading-tight">
                Our Customers vouch for us!
              </h2>
            </div>

            {/* Right side - Testimonial (60% width) */}
            <div className="lg:col-span-3">
              <blockquote className="text-lg text-gray-700 leading-relaxed mb-6">
                "At our sites, diversity is key to advancing research. Kitsa's AI-powered pre-screening tool helps us prioritize diverse patients by filtering and weighting data from our providers, ensuring inclusivity and equitable representation in our studies."
              </blockquote>

              {/* Customer Info */}
              <div className="flex items-center">
                <img
                  src="/images/Sites/Prescreener/customer-avatar.png"
                  alt="Customer testimonial"
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">Full Name</h4>
                  <p className="text-blue-700 text-sm">Managing Director, Site Network</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomersVouch;