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
        "Manage your site profile on Kitsa",
        "Showcase your capabilities, specialties, team details, and track record",
        "Set study preferences: therapeutic areas, trial types, enrollment goals",
        "Add photos, equipment, trial experience, and site details to boost visibility",
        "Stay up to date and discoverable by Pharma and CROs",
      ],
    },
    {
      id: "trial-recommendation",
      icon: Group,
      title: "Trial Recommendation",
      subtitle: "Trial Recommendation & Feasibility Analysis",
      features: [
        "Get matched to relevant trials based on your capabilities and patients",
        "Instantly assess protocol feasibility real-time using EHR data",
        "Track upcoming studies and enrollment potential",
        "Share availability and interest directly with sponsors",
        "Streamlined communication and document exchange",
      ],
    },
    {
      id: "patient-prescreening",
      icon: TextSearch,
      title: "Patient Pre-Screening",
      subtitle: "AI-Powered Patient EHR Matching",
      features: [
        "Automatically find eligible patients from your EHR",
        "Smart assistant to guide staff through pre-screening and patient engagement",
        "Track recruitment readiness and pre-screening progress for each trial",
        "Monitor recruitment performance across all studies",
        "Ensure compliance with built-in documentation tools",
      ],
    },
  ];

  const iconColors = [
    { bg: "bg-primary/10", text: "text-primary" },
    { bg: "bg-green-100", text: "text-green-600" },
    { bg: "bg-purple-100", text: "text-purple-600" }
  ];

  return (
    <section
      className="relative bg-background min-h-screen py-8 sm:py-12 md:py-20"
      id="site-solutions"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-kitsa-navy mb-2 sm:mb-4">
            Site Solutions
          </h2>
          <p className="text-sm sm:text-base md:text-lg font-normal text-muted-foreground mt-2 md:mt-4 px-4">
            From Trial Discovery to Patient Discovery
          </p>
        </div>

        {/* Solutions Grid - Mobile First Design */}
        <div className="space-y-6 sm:space-y-8">
          {solutions.map((solution, index) => {
            const colors = iconColors[index];
            const isEven = index % 2 === 0;

            return (
              <div
                key={solution.id}
                className="bg-card rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden"
              >
                {/* Mobile Layout - Always Stacked */}
                <div className="block lg:hidden">
                  {/* Header */}
                  <div className="p-4 sm:p-6">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className={`flex-shrink-0 ${colors.bg} p-2.5 sm:p-3 rounded-xl`}>
                        <solution.icon className={`w-6 h-6 sm:w-8 sm:h-8 ${colors.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1 sm:mb-2 leading-tight">
                          {solution.title}
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          {solution.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                    <div className="bg-background rounded-xl p-4 sm:p-5">
                      <div className="space-y-2.5 sm:space-y-3">
                        {(index === 1 ? solution.features : solution.features).map((feature, idx) => (
                          <div key={idx} className="flex items-start space-x-3">
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm text-foreground leading-relaxed flex-1">
                              {feature}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desktop Layout - Side by Side */}
                <div className="hidden lg:block">
                  <div className={`grid grid-cols-12 items-center min-h-[280px]`}>
                    {/* Content Order Based on Index */}
                    {isEven ? (
                      <>
                        {/* Left: Header */}
                        <div className="col-span-6 p-8">
                          <div className="flex items-start space-x-4">
                            <div className={`flex-shrink-0 ${colors.bg} p-3 rounded-xl`}>
                              <solution.icon className={`w-8 h-8 ${colors.text}`} />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-foreground mb-2">
                                {solution.title}
                              </h3>
                              <p className="text-lg text-muted-foreground">
                                {solution.subtitle}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Right: Features */}
                        <div className="col-span-6 p-8">
                          <div className="space-y-3">
                            {(index === 1 ? solution.features : solution.features).map((feature, idx) => (
                              <div key={idx} className="flex items-start space-x-3">
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-foreground leading-relaxed">{feature}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Left: Features */}
                        <div className="col-span-6 p-8">
                          <div className="space-y-3">
                            {solution.features.map((feature, idx) => (
                              <div key={idx} className="flex items-start space-x-3">
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-foreground leading-relaxed">{feature}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Right: Header */}
                        <div className="col-span-6 p-8">
                          <div className="flex items-start space-x-4">
                            <div className={`flex-shrink-0 ${colors.bg} p-3 rounded-xl`}>
                              <solution.icon className={`w-8 h-8 ${colors.text}`} />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-foreground mb-2">
                                {solution.title}
                              </h3>
                              <p className="text-lg text-muted-foreground">
                                {solution.subtitle}
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SiteSolutions;