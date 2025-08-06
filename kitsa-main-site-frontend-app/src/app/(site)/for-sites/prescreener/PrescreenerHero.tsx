"use client";
import React from "react";

import Button from "@/components/ui/Button";

const PrescreenerHero: React.FC = () => {
  return (
    <section className="main-section bg-[#F8FAFF]" id="prescreener-hero">
      <div className="container mx-auto px-6 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          {/* Left side content - visible on medium and large screens */}
          <div className="flex flex-col justify-center hidden sm:flex">
            <h2
              className="text-4xl font-bold leading-tight mb-2"
              style={{
                background: "linear-gradient(to right, #17B6FF, #3377FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Kitsa Pre-Screener
            </h2>

            <h3 className="text-xl font-bold text-blue-900 leading-tight">
              AI Powered Patient Pre-Screening
            </h3>
            <p className="text-lg font-normal text-primary dark:text-gray-300 mt-4">
              Kitsa Pre-Screener is a HIPAA-compliant digital assistant that
              integrates directly with your patient data. It intelligently scans
              physician notes, diagnostic reports, and even eFaxes to identify
              eligible clinical trial participants from Day One.
            </p>
            <div className="flex justify-start mt-8">
              <Button
                title="Schedule a Demo"
                onClick={() =>
                  window.open("https://meet.kitsa.com/prescreen-demo", "_blank")
                }
                variant="secondary"
              />
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h4
              className="text-2xl font-semibold text-center leading-tight"
              style={{
                background: "linear-gradient(to right, #17B6FF, #3377FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Kitsa Pre-Screener
            </h4>
            <h4 className="text-2xl text-blue-900 font-semibold text-center leading-tight">
              AI Powered Patient Pre-Screening
            </h4>
            <p className="text-base font-normal text-[#525866] dark:text-gray-300 mt-4 text-center">
              Kitsa Pre-Screener is a HIPAA-compliant digital assistant that
              integrates directly with your patient data. It intelligently scans
              physician notes, diagnostic reports, and even eFaxes to identify
              eligible clinical trial participants from Day One.
            </p>
            <div className="flex justify-center mt-6">
              <Button
                title="Schedule a Demo"
                onClick={() =>
                  window.open("https://meet.kitsa.com/prescreen-demo", "_blank")
                }
                variant="secondary"
              />
            </div>
          </div>

          {/* Image container for medium and large screens */}
          <div className="hidden sm:flex items-center justify-center h-auto">
            <img
              src="/images/Sites/Prescreener/prescreener.png"
              alt="Clinical trials dashboard"
              className="rounded-2xl"
            />
          </div>

          {/* Image for small screens */}
          <div className="flex sm:hidden items-center justify-center h-auto">
            <img
              src="/images/Sites/Prescreener/prescreener.png"
              alt="Clinical trials dashboard"
              className="rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrescreenerHero;
