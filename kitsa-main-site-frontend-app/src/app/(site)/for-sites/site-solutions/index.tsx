"use client";

import { CheckCircle, List, Group, TextSearch } from "lucide-react";

const SiteSolutions = () => {

  const solutions = [
    {
      id: "site-listing",
      icon: List,
      title: "Site Listing",
      subtitle: "Manage your Kitsa Listing",
      features: [
        "Manage your Site data on Kitsa",
        "Add Photos, Equipment, and study Preferences",
        "Connect EHR for automated feasibility",
        "Keep your profile up to date and visible to Pharma and CROs",
        "Highlight your site's specialties, capabilities, and track record",
        "Define your preferred therapeutic areas, study types, and enrollment targets",
        "Seamless integration with your electronic health record system",
      ],
    },
    {
      id: "trial-recommendation",
      icon: Group,
      title: "Trial Recommendation",
      subtitle: "Trial Recommendation & Feasibility Analysis",
      features: [
        "Receive personalized trial recommendations based on your capabilities and patient population",
        "Automate protocol feasibility assessments based on real-time patient data",
        "Accept or decline opportunities with a single click",
        "View upcoming study opportunities and enrollment metrics",
        "Share site availability, interest, and feasibility directly with Pharma",
        "Streamlined communication and document exchange",
      ],
    },
    {
      id: "patient-prescreening",
      icon: TextSearch,
      title: "Patient Pre-Screening",
      subtitle: "K-Screener",
      features: [
        "AI-powered tools to identify eligible patients from your EHR",
        "Smart assistant to guide staff through protocol review, pre-screening, and patient engagement workflows",
        "Track pre-screening progress and recruitment readiness for each trial",
        "Monitor recruitment performance and site activity across trials",
        "Built-in compliance and documentation tracking",
      ],
    },
  ];

  return (
    <section
      className="relative bg-gray-50 min-h-screen py-12 md:py-20"
      id="site-solutions"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-website-100 mb-4">
            Site Solutions
          </h2>
          <p className="text-sm md:text-lg font-normal text-website-400 mt-2 md:mt-4">
            From Trial Discovery to Patient Discovery
          </p>
        </div>

        {/* Solutions Grid */}
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 rounded-xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] p-6">
            {/* Left side content - normal layout for medium and large screens */}
            <div className="lg:col-span-6 flex-col justify-center p-6">
              <div className="flex items-start space-x-4 mb-6">
                <div className="flex-shrink-0 bg-blue-100 p-3 rounded-xl">
                  <List className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {solutions[0].title}
                  </h3>
                  <p className="text-lg text-gray-600">
                    {solutions[0].subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Right side content with checklist items - updated with shadow instead of border */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 order-2 lg:order-1 bg-white p-6 rounded-2xl">
              <div className="space-y-3">
                {solutions[0].features.slice(0, 4).map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-700 text-sm leading-relaxed">{feature}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center mt-6 gap-10 rounded-xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] p-6">
            {/* Left side content - normal layout for medium and large screens */}
            <div className="lg:col-span-6 flex-col justify-center p-6 bg-white rounded-2xl">
              <div className="space-y-3">
                {solutions[1].features.map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-700 text-sm leading-relaxed">{feature}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side content with checklist items - updated with shadow instead of border */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 order-2 lg:order-1 p-2">
              <div className="flex items-start space-x-4 mb-6">
                <div className="flex-shrink-0 bg-blue-200 bg-opacity-20 p-3 rounded-xl">
                  <Group className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">
                    {solutions[1].title}
                  </h3>
                  <p className="text-lg text-gray-600">
                    {solutions[1].subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center mt-6 gap-8 rounded-xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] p-6">
            {/* Left side content - normal layout for medium and large screens */}
            <div className="lg:col-span-6 flex-col justify-center p-6">
              <div className="flex items-start space-x-4 mb-6">
                <div className="flex-shrink-0 bg-purple-100 p-3 rounded-xl">
                  <TextSearch className="w-8 h-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {solutions[2].title}
                  </h3>
                  <p className="text-lg text-gray-600">
                    {solutions[2].subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Right side content with checklist items - updated with shadow instead of border */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 order-2 lg:order-1 bg-white p-6 rounded-2xl">
              <div className="space-y-3">
                {solutions[2].features.map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-gray-700 text-sm leading-relaxed">{feature}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SiteSolutions;