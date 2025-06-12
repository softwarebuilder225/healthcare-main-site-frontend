"use client";
import React from "react";

import CustomButton from "@/components/SharedComponent/CustomButton";
import { Shield } from "lucide-react";

const PrescreenerHero: React.FC = () => {
  return (
    <section
      className="main-section bg-[#F8FAFF]"
      id="prescreener-hero"
    >
      <div className="container mx-auto px-6 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          {/* Left side content - visible on medium and large screens */}
          <div className="flex flex-col justify-center hidden sm:flex">
            <div className="mb-4">
              <div className="inline-flex items-center h-[33px] px-3 py-2 border border-[#DBECFF] rounded-full bg-white gap-1 w-fit">
                <Shield className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-800">
                  HIPAA-Compliant AI Assistant
                </span>
              </div>
            </div>
            <h2 className="text-4xl font-bold text-primary dark:text-white leading-tight">
              <span className="text-blue-600">Kitsa Pre-Screener</span>: AI Powered Patient Pre-Screening
            </h2>
            <p className="text-lg font-normal text-primary dark:text-gray-300 mt-4">
              Your EHR knows your patients — we help you find the right ones in real time. Kitsa's Pre-Screener is a HIPAA-compliant AI that scans notes, reports, and eFaxes to instantly surface eligible trial participants.
            </p>
            <div className="flex justify-start mt-8">
              <CustomButton name="Schedule a Demo" onClick={() => { }} />
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h4 className="text-2xl font-semibold text-high dark:text-white text-center leading-tight">
              <span className="text-blue-600">Kitsa Pre-Screener</span>: AI Powered Patient Pre-Screening
            </h4>
            <p className="text-base font-normal text-low dark:text-gray-300 mt-4 text-center">
              Your EHR knows your patients — we help you find the right ones in real time. Kitsa's Pre-Screener is a HIPAA-compliant AI that scans notes, reports, and eFaxes to instantly surface eligible trial participants.
            </p>
            <div className="flex justify-center mt-6">
              <CustomButton name="Schedule a Demo" onClick={() => { }} />
            </div>
          </div>

          {/* Image container for medium and large screens */}
          <div className="hidden sm:flex items-center justify-center h-auto">
            <img
              src="/images/Sites/Prescreener/prescreener.png"
              alt="Clinical trials dashboard"
              className="w-full rounded-2xl"
            />
          </div>

          {/* Image for small screens */}
          <div className="flex sm:hidden items-center justify-center h-auto">
            <img
              src="/images/Sites/Prescreener/prescreener.png"
              alt="Clinical trials dashboard"
              className="w-full rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrescreenerHero;