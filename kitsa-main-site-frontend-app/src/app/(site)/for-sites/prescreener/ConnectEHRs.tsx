"use client";

import React from "react";

const ConnectEHRs: React.FC = () => {
  // EHR logos data
  const ehrLogos = [
    // Top row
    [
      { name: "Epic", logo: "/images/Sites/Prescreener/epic-logo.png" },
      {
        name: "athenahealth",
        logo: "/images/Sites/Prescreener/athena-logo.png",
      },
      { name: "NextGen", logo: "/images/Sites/Prescreener/nextgen-logo.png" },
      { name: "ModMed", logo: "/images/Sites/Prescreener/modmed-logo.png" },
      { name: "Cerner", logo: "/images/Sites/Prescreener/cerner-logo.png" },
      { name: "Sevocity", logo: "/images/Sites/Prescreener/sevocity-logo.png" },
      {
        name: "eClinicalWorks",
        logo: "/images/Sites/Prescreener/eclinicalworks-logo.png",
      },
    ],
    // Bottom row
    [],
  ];

  return (
    <section className="py-12 relative">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            We connect to most EHRs
          </h2>
        </div>

        {/* EHR Logos Grid */}
        <div className="mb-6 md:mb-32">
          {/* Top row - 7 logos */}
          <div className="grid grid-cols-2 md:grid-cols-7 gap-8 mb-8 justify-items-center">
            {ehrLogos[0].map((ehr, index) => (
              <div key={index} className="flex items-center justify-center">
                <img
                  src={ehr.logo}
                  alt={ehr.name}
                  className="h-18 w-full object-contain"
                />
              </div>
            ))}
          </div>

          {/* Bottom row - 3 logos (centered) */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 justify-items-center">
            {ehrLogos[1].map((ehr, index) => (
              <div
                key={index}
                className="h-24 flex items-center justify-center"
              >
                <img
                  src={ehr.logo}
                  alt={ehr.name}
                  className="max-h-18 max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action Section */}
      </div>
      <div className="flex items-center justify-center left-0 right-0 md:absolute md:bottom-[-60px] z-10 px-6">
        <div className="bg-card rounded-3xl p-8 md:p-12 mx-auto max-w-5xl w-full shadow-[0px_8px_40px_0px_rgba(0,0,0,0.12)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Left side - Content */}
            <div className="flex-1 text-center lg:text-left">
              <h3 className="text-xl md:text-3xl font-bold text-kitsa-navy mb-4">
                No More Overlooked Patients!
              </h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Join leading clinical research sites who are already
                accelerating their patient recruitment with Kitsa's Pre-Screener
              </p>
            </div>

            {/* Right side - Button */}
            <div className="flex-shrink-0">
              <button
                onClick={() =>
                  window.open("https://meet.kitsa.com/prescreen-demo", "_blank")
                }
                className="bg-primary text-white font-medium px-8 py-2 md:py-4 rounded-full hover:bg-primary transition-colors duration-200 text-base md:text-lg"
              >
                Schedule a Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ConnectEHRs;
