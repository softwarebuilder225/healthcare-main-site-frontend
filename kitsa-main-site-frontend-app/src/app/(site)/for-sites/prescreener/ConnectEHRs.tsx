import React from "react";

const ConnectEHRs: React.FC = () => {
  // EHR logos data
  const ehrLogos = [
    // Top row
    [
      { name: "Epic", logo: "/images/Sites/Prescreener/epic-logo.png" },
      { name: "athenahealth", logo: "/images/Sites/Prescreener/athena-logo.png" },
      { name: "NextGen", logo: "/images/Sites/Prescreener/nextgen-logo.png" },
      { name: "ModMed", logo: "/images/Sites/Prescreener/modmed-logo.png" },
    ],
    // Bottom row
    [
      { name: "Cerner", logo: "/images/Sites/Prescreener/cerner-logo.png" },
      { name: "Sevocity", logo: "/images/Sites/Prescreener/sevocity-logo.png" },
      { name: "eClinicalWorks", logo: "/images/Sites/Prescreener/eclinicalworks-logo.png" },
    ],
  ];

  return (
    <section className="py-16">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            We connect to most EHRs
          </h2>
        </div>

        {/* EHR Logos Grid */}
        <div className="mb-16">
          {/* Top row - 4 logos */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 justify-items-center max-w-5xl mx-auto">
            {ehrLogos[0].map((ehr, index) => (
              <div
                key={index}
                className="flex items-center justify-center"
              >
                <img
                  src={ehr.logo}
                  alt={ehr.name}
                  className="h-18 w-full object-contain"
                />
              </div>
            ))}
          </div>

          {/* Bottom row - 3 logos (centered) */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 justify-items-center max-w-4xl mx-auto">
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
        <div className="bg-blue-600 rounded-3xl p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left side - Content (1/2 width) */}
            <div className="lg:col-span-1">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Time to stop missing eligible patients?
              </h3>
              <p className="text-lg text-blue-100 leading-relaxed">
                Join leading clinical research sites who are already accelerating their patient recruitment with K-Screener
              </p>
            </div>

            {/* Right side - Button (1/2 width) */}
            <div className="lg:col-span-1 flex justify-center lg:justify-end">
              <button className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-full hover:bg-blue-50 transition-colors duration-200">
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