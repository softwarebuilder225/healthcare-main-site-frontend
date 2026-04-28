"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const Keys = () => {
  // Key Features Data
  const keyFeatures = [
    "Comprehensive site profiles with therapeutic experience",
    "Performance metrics and investigator qualifications",
    "Geographic patient distribution data",
    "Equipment, facilities, and staff capabilities",
  ];

  // Key Benefits Data
  const keyBenefits = [
    "Access unique patient populations through rural and physician practices",
    "Leverage aggregated data from multiple sources to increase study startup success",
    "Reduce site selection time from months to days",
    "Improve trial diversity with broader site networks",
  ];

  // Additional Tools Data
  const additionalTools = [
    "Export to Excel/CSV",
    "Study Startup Integration",
    "Budgeting Support",
    "CDA Automation",
  ];

  const router = useRouter();

  return (
    <section className="py-12 sm:py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Card - Key Features */}
          <div className="overflow-hidden rounded-3xl border border-border">
            {/* Top blue border that spans the full width */}
            <div className="w-full h-1 bg-primary"></div>

            <div className="p-8">
              <h4 className="text-2xl leading-[1.4] font-semibold text-[#0057c2] mb-6">
                Key Features
              </h4>

              <ul className="space-y-4 mb-8">
                {keyFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    {/* Updated bullet point with blue center and light blue halo */}
                    <div className="flex-shrink-0 h-[18px] w-[18px] relative mr-3">
                      <div className="absolute inset-0 bg-primary/10 rounded-full"></div>
                      <div className="absolute inset-[4px] bg-primary rounded-full"></div>
                    </div>
                    <span className="text-label text-primary font-medium">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <h5 className="text-lg font-bold text-[#0057c2] mb-4">
                Additional Tools
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {additionalTools.map((tool, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-primary/5 rounded-lg px-4 py-3"
                  >
                    <svg
                      className="h-5 w-5 text-primary mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-label text-primary font-medium">
                      {tool}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Card - Key Benefits */}
          <div className="overflow-hidden rounded-3xl border border-border">
            {/* Top blue border that spans the full width */}
            <div className="w-full h-1 bg-primary"></div>

            <div className="p-8 flex flex-col h-[calc(100%-1px)]">
              <h4 className="text-2xl leading-[1.4] font-semibold text-[#0057c2] mb-6">
                Key Benefits
              </h4>

              <ul className="space-y-4">
                {keyBenefits.map((benefit, index) => (
                  <li key={index} className="flex items-start">
                    {/* Updated bullet point with blue center and light blue halo */}
                    <div className="flex-shrink-0 h-[18px] w-[18px] relative mr-3">
                      <div className="absolute inset-0 bg-primary/10 rounded-full"></div>
                      <div className="absolute inset-[4px] bg-primary rounded-full"></div>
                    </div>
                    <span className="text-label text-primary font-medium">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Spacer to push button to bottom */}
              <div className="flex-grow"></div>

              <div className="flex justify-start mt-6">
                <Button
                  title="Contact Us"
                  variant="secondary"
                  onClick={() => {
                    router.push("/contact");
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Keys;
