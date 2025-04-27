"use client";
import { useState } from "react";
import Image from "next/image";

type CardType = "sponsor" | "site" | null;

const BenefitsSection = () => {
  const [hoveredCard, setHoveredCard] = useState<CardType>(null);
  const handleMouseEnter = (cardType: CardType) => {
    setHoveredCard(cardType);
  };

  const handleMouseLeave = () => {
    setHoveredCard(null);
  };

  const sponsorBenefits = [
    {
      id: "automate",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="9" stroke="#1A1A1A" strokeWidth="1.5" />
          <path
            d="M12 7V12L15 15"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Automate site selection",
      description:
        "Save weeks of data collection with our AI-powered matching system",
    },
    {
      id: "discover",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="3.25" stroke="#1A1A1A" strokeWidth="1.5" />
          <path
            d="M20.188 10.9343C20.5762 11.4056 20.7703 11.6412 20.7703 12C20.7703 12.3588 20.5762 12.5944 20.188 13.0657C18.7679 14.7899 15.6357 18 12 18C8.36427 18 5.23206 14.7899 3.81197 13.0657C3.42381 12.5944 3.22973 12.3588 3.22973 12C3.22973 11.6412 3.42381 11.4056 3.81197 10.9343C5.23206 9.21014 8.36427 6 12 6C15.6357 6 18.7679 9.21014 20.188 10.9343Z"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
        </svg>
      ),
      title: "Discover unique sites",
      description:
        "Find sites with relevant patient populations for your specific needs",
    },
    {
      id: "workflow",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="5" cy="5" r="2.5" stroke="#333333" strokeWidth="2" />
          <circle cx="5" cy="17" r="2.5" stroke="#333333" strokeWidth="2" />
          <circle cx="17" cy="5" r="2.5" stroke="#333333" strokeWidth="2" />
          <path d="M5 7.5V14.5" stroke="#333333" strokeWidth="2" />
          <path
            d="M5 17H11C11 17 17 17 17 11V7.5"
            stroke="#333333"
            strokeWidth="2"
          />
        </svg>
      ),
      title: "Online workflows",
      description: "Streamline CDA, budgeting and site-feasibility processes",
    },
  ];

  const siteBenefits = [
    {
      id: "get-discovered",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
      ),
      title: "Get discovered",
      description:
        "Be found by sponsors looking for sites with your capabilities",
    },
    {
      id: "self-service",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3"
            y="7"
            width="18"
            height="10"
            rx="1"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <path
            d="M7 12H17"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "Self-service tools",
      description: "Manage your profile and information to be shared",
    },
    {
      id: "online-repository",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="2"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <path
            d="M14 3V10H21"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Online repository",
      description: "Secure document storage with digital signatures",
    },
  ];

  return (
    <div className="container mx-auto px-6">
      <div className="text-center mb-12">
        <h2 className="text-h2 font-bold text-primary mb-2">
          How can we help you?
        </h2>
        <p className="text-secondary max-w-3xl mx-auto">
          Kitsa bridges the gap between sponsors and sites, making clinical
          trials more accessible.
        </p>
      </div>
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sponsor Card */}
        <div
          className={`bg-white overflow-hidden border ${
            hoveredCard === "sponsor"
              ? "shadow-lg"
              : "border-secondary-50 shadow-sm"
          } rounded-lg p-6 flex-1 transition-all duration-300`}
          onMouseEnter={() => handleMouseEnter("sponsor")}
          onMouseLeave={handleMouseLeave}
        >
          <div className="flex items-center mb-6">
            <div
              className={`w-10 h-10 flex items-center justify-center ${
                hoveredCard === "sponsor" ? "bg-brand" : "bg-primary-50"
              } rounded-lg mr-3 transition-colors duration-300`}
            >
              {hoveredCard === "sponsor" ? (
                <Image
                  src="/images/Landing/sponsor-tiers.png"
                  alt="Sponsor Relationships"
                  width={20}
                  height={20}
                  style={{ color: "white" }}
                />
              ) : (
                <Image
                  src="/images/Landing/sponsor-tiers-dark.png"
                  alt="Sponsor Relationships"
                  width={20}
                  height={20}
                  style={{ color: "white" }}
                />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">Sponsors</h3>
              <p className="text-gray-600 text-sm">
                Streamline your trial setup process
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {sponsorBenefits.map((benefit) => (
              <div key={benefit.id} className="flex items-start">
                <div className="mt-1 mr-3 flex-shrink-0 text-gray-700">
                  {benefit.icon}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">
                    {benefit.title}
                  </h4>
                  <p className="text-sm text-gray-600">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <a
              href="/site-finder"
              className={`text-blue-600 font-medium inline-flex items-center ${
                hoveredCard === "sponsor" ? "underline" : "hover:underline"
              }`}
            >
              Launch Your Search
              <svg
                className="ml-1 h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 12H19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 5L19 12L12 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Site Card */}
        <div
          className={`bg-white overflow-hidden border ${
            hoveredCard === "site"
              ? "shadow-lg"
              : "border-secondary-50 shadow-sm"
          } rounded-lg p-6 flex-1 transition-all duration-300`}
          onMouseEnter={() => handleMouseEnter("site")}
          onMouseLeave={handleMouseLeave}
        >
          <div className="flex items-center mb-6">
            <div
              className={`w-10 h-10 flex items-center justify-center ${
                hoveredCard === "site" ? "bg-brand" : "bg-primary-50"
              } rounded-lg mr-3 transition-colors duration-300`}
            >
              {hoveredCard === "site" ? (
                <Image
                  src="/images/Landing/lucide_hospital.png"
                  alt="Sponsor Relationships"
                  width={20}
                  height={20}
                  style={{ color: "white" }}
                />
              ) : (
                <Image
                  src="/images/Landing/lucide_hospital_dark.png"
                  alt="Sponsor Relationships"
                  width={20}
                  height={20}
                  style={{ color: "white" }}
                />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">Sites</h3>
              <p className="text-gray-600 text-sm">
                Maximize your research potential
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {siteBenefits.map((benefit) => (
              <div key={benefit.id} className="flex items-start">
                <div className="mt-1 mr-3 flex-shrink-0 text-gray-700">
                  {benefit.icon}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">
                    {benefit.title}
                  </h4>
                  <p className="text-sm text-gray-600">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <a
              href="/site-finder"
              className={`text-blue-600 font-medium inline-flex items-center ${
                hoveredCard === "site" ? "underline" : "hover:underline"
              }`}
            >
              Find Your Site
              <svg
                className="ml-1 h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 12H19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 5L19 12L12 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BenefitsSection;
