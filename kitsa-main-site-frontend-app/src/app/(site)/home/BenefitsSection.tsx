"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const BenefitsSection = () => {
  const router = useRouter();

  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const sponsorBenefits = [
    {
      id: "automate",
      icon: "/images/Landing/shield.svg",
      title: "Automate site selection",
      description:
        "Save weeks of data collection with our AI-powered matching system",
    },
    {
      id: "discover",
      icon: "/images/Landing/star.svg",
      title: "Discover unique sites",
      description:
        "Find sites with relevant patient populations for your specific needs",
    },
    {
      id: "workflow",
      icon: "/images/Landing/workflow.svg",
      title: "Online workflows",
      description: "Streamline CDA, budgeting and site-feasibility processes",
    },
  ];

  const siteBenefits = [
    {
      id: "get-discovered",
      icon: "/images/Landing/shield.svg",
      title: "Get discovered",
      description:
        "Be found by sponsors looking for sites with your capabilities",
    },
    {
      id: "self-service",
      icon: "/images/Landing/star.svg",
      title: "Self-service tools",
      description: "Manage your profile and information to be shared",
    },
    {
      id: "online-repository",
      icon: "/images/Landing/workflow.svg",
      title: "Online repository",
      description: "Secure document storage with digital signatures",
    },
  ];

  const allBenefits = [...sponsorBenefits, ...siteBenefits];

  return (
    <div className="bg-[#EEF7FF] py-16">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-h2 font-semibold text-website-100 dark:text-white text-center hidden sm:block">
            How can we help you ?
          </h2>
          <h3 className="text-28 font-semibold text-website-100 dark:text-white text-center mb-5 block sm:hidden">
            How can we help you ?
          </h3>
          <p className="text-body font-normal text-website-800 dark:text-white/50 mt-4 text-center hidden sm:block">
            Kitsa bridges the gap between sponsors and sites, making clinical
            trials more accessible.
          </p>
          <p className="text-body-sm font-normal text-website-800 dark:text-white/50 text-center block sm:hidden">
            Kitsa bridges the gap between sponsors and sites, making clinical
            trials more accessible.
          </p>
        </div>

        {/* Sponsor Section */}
        <div className="mb-16">
          <div className="mb-8">
            <h3 className="text-2xl font-semibold text-website-100 mb-1 hidden sm:block">
              Sponsor
            </h3>
            <h3 className="text-xl font-semibold text-website-100 mb-1 block sm:hidden">
              Sponsor
            </h3>
            <p className="text-website-800 hidden sm:block">
              Streamline your trial setup process
            </p>
            <p className="text-sm text-website-800 block sm:hidden">
              Streamline your trial setup process
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
            {sponsorBenefits.map((benefit, index) => (
              <div
                key={benefit.id}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`relative transition-all duration-300 ease-in-out ${
                  hoveredCard === index ? "z-10" : ""
                }`}
              >
                <div
                  className={`bg-white border border-gray-200 rounded-2xl p-6 h-48 flex flex-col transition-all duration-300 ease-in-out ${
                    hoveredCard === index
                      ? "shadow-lg transform scale-105"
                      : "shadow-sm"
                  }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                      <div
                        className="mr-2"
                        style={{
                          width: "36px",
                          height: "40px",
                          flexShrink: 0,
                        }}
                      >
                        <Image
                          src={benefit.icon}
                          alt={benefit.title}
                          width={36}
                          height={40}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-lg font-semibold text-website-100 mb-1">
                      {benefit.title}
                    </h4>
                    <p className="text-website-800 text-sm leading-relaxed flex-grow">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sites Section */}
        <div className="mb-12">
          <div className="mb-8">
            <h3 className="text-2xl font-semibold text-website-100 mb-1 hidden sm:block">
              Sites
            </h3>
            <h3 className="text-xl font-semibold text-website-100 mb-1 block sm:hidden">
              Sites
            </h3>
            <p className="text-website-400 hidden sm:block">
              Maximize your research potential
            </p>
            <p className="text-sm text-website-400 block sm:hidden">
              Maximize your research potential
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
            {siteBenefits.map((benefit, index) => (
              <div
                key={benefit.id}
                onMouseEnter={() => setHoveredCard(index + 3)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index + 3)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`relative transition-all duration-300 ease-in-out ${
                  hoveredCard === index + 3 ? "z-10" : ""
                }`}
              >
                <div
                  className={`bg-white border border-gray-200 rounded-2xl p-6 h-48 flex flex-col transition-all duration-300 ease-in-out ${
                    hoveredCard === index + 3
                      ? "shadow-lg transform scale-105"
                      : "shadow-sm"
                  }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                      <div
                        className="mr-2"
                        style={{
                          width: "36px",
                          height: "40px",
                          flexShrink: 0,
                        }}
                      >
                        <Image
                          src={benefit.icon}
                          alt={benefit.title}
                          width={36}
                          height={40}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-lg font-semibold text-website-100 mb-1">
                      {benefit.title}
                    </h4>
                    <p className="text-website-800 text-sm leading-relaxed flex-grow">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <button
            className="bg-white hover:bg-secondary-50 active:bg-secondary-100 text-sm text-[#133882] font-medium rounded-full transition-colors duration-200 inline-flex items-center border-[1px] border-gray-300"
            style={{ height: "40px", padding: "16px 12px" }}
            onClick={() => router.push("/s")}
          >
            Launch Search
            {/* <MoveRight size={16} style={{ marginLeft: 4 }} /> */}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BenefitsSection;
