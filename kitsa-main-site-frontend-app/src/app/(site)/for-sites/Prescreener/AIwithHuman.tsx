"use client";
// import { useState } from "react";
// import { FileText, Files, Scan, Users } from "lucide-react";

const AIwithHuman = () => {
  // // State to track which card is being hovered
  // const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // // Array of feature cards data
  // const featureCards = [
  //   {
  //     icon: FileText,
  //     title: "Comprehensive Data Analysis",
  //   },
  //   {
  //     icon: Files,
  //     title: "Faster Patient Screening",
  //   },
  //   {
  //     icon: Scan,
  //     title: "Reduced Manual Work",
  //   },
  //   {
  //     icon: Users,
  //     title: "Expert CRC Support",
  //   },
  // ];

  return (
    <section className="py-16 bg-gray-50 bg-[#EEF7FF]">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">
            AI with a Human Touch
          </h2>
          <p className="text-base md:text-lg font-semibold text-gray-600 max-w-3xl mx-auto">
            Our AI & experts dig through the data, you focus on engaging the patients
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-1 items-start items-center">
          {/* Left side content */}
          <div className="space-y-6">
            <p className="text-gray-700 leading-relaxed">
              Kitsa’s Pre-Screener analyzes structured EHR data, diagnostic reports, eFaxes, scanned documents, and any other unstructured formats to deliver clear, actionable insights that accelerate trial screening. Pre-Screener also makes it easy to streamline and manage patient referrals from multiple provider sources, reducing manual effort and ensuring no eligible patient slips through the cracks.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Beyond automation, a second layer of support is available through our experienced CRC team, who help fine-tune referrals and validate matches. It’s the cutting-edge automation with a human in the loop that empowers your team to screen smarter and move faster.
            </p>
          </div>

          {/* Right side - Feature cards grid */}
          {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featureCards.map((card, index) => {
              const IconComponent = card.icon;
              return (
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
                      <IconComponent className="w-8 h-8 text-cyan-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-blue-900 leading-tight flex-1 flex items-end">
                      {card.title}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div> */}
        </div>
      </div>
    </section>
  );
};

export default AIwithHuman;