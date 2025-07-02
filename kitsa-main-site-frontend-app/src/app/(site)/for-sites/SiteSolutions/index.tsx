"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { CheckCircle, List, Group, TextSearch } from "lucide-react";

const SiteSolutions = () => {
  const cardsRef = useRef<HTMLDivElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);
  const circlesRef = useRef<(HTMLDivElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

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

  useEffect(() => {
    // Only enable scroll animations on desktop/tablet, not mobile
    const isMobile = window.innerWidth < 768;

    if (!isMobile) {
      // Register GSAP plugins
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cardsRef.current,
          pin: true,
          pinSpacing: true,
          start: "top-=120px top",
          end: "+=2000",
          scrub: 1,
        },
      });

      timelineRef.current = tl;

      // Animation sequence
      tl.addLabel("card1");
      tl.to(card1Ref.current, {
        yPercent: 0,
        opacity: 1,
      });

      tl.from(card2Ref.current, {
        yPercent: 75,
        opacity: 0,
      });
      tl.addLabel("card2");
      tl.add(
        () =>
          setActiveNav(
            tl.scrollTrigger?.direction && tl.scrollTrigger.direction > 0
              ? 1
              : 0
          ),
        "-=0.15"
      );
      tl.to(
        card1Ref.current,
        {
          scale: 0.95,
          yPercent: -0.5,
        },
        "-=0.3"
      );

      tl.to(card2Ref.current, {
        yPercent: 0,
        opacity: 1,
      });

      tl.from(card3Ref.current, {
        yPercent: 75,
        opacity: 0,
      });
      tl.addLabel("card3");
      tl.add(
        () =>
          setActiveNav(
            tl.scrollTrigger?.direction && tl.scrollTrigger.direction > 0
              ? 2
              : 1
          ),
        "-=0.15"
      );

      tl.to(
        card2Ref.current,
        {
          scale: 0.98,
          yPercent: -0.4,
        },
        "-=0.3"
      );

      tl.to(card3Ref.current, {
        yPercent: 0,
        opacity: 1,
      });

      tl.to(card3Ref.current, {});
    }

    // Cleanup
    return () => {
      if (!isMobile) {
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      }
    };
  }, []);

  /**
   * Update the navigation indicator to show the active card
   * @param index - The index of the card to mark as active
   */
  const setActiveNav = (index: number): void => {
    circlesRef.current.forEach((circle: HTMLDivElement | null, i: number) => {
      if (circle) {
        if (i === index) {
          circle.classList.add("bg-[#FAEBBB]", "text-[#213F29]");
          circle.classList.remove("bg-transparent");
        } else {
          circle.classList.remove("bg-[#FAEBBB]", "text-[#213F29]");
          circle.classList.add("bg-transparent");
        }
      }
    });
  };

  return (
    <section
      className="relative bg-gray-100 min-h-screen py-8 md:py-16"
      id="site-solutions"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-website-100">
            Site Solutions
          </h2>
          <p className="text-sm md:text-lg font-normal text-website-400 mt-2 md:mt-4">
            From Trial Discovery to Patient Discovery
          </p>
        </div>

        {/* Mobile Layout - Simple Stacked Cards */}
        <div className="md:hidden space-y-6">
          {solutions.map((solution, index) => (
            <div
              key={solution.id}
              className="w-full bg-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center mb-4 pb-4 border-b border-gray-200">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg mr-3 ${
                    index === 0
                      ? "bg-blue-100"
                      : index === 1
                      ? "bg-green-100"
                      : "bg-purple-100"
                  }`}
                >
                  <solution.icon
                    className={`w-5 h-5 ${
                      index === 0
                        ? "text-blue-600"
                        : index === 1
                        ? "text-green-600"
                        : "text-purple-600"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-website-100">
                    {solution.title}
                  </h3>
                  <p className="text-sm text-website-400">
                    {solution.subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {solution.features.map((feature, featureIndex) => (
                  <div
                    key={featureIndex}
                    className="flex items-start space-x-3"
                  >
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm leading-relaxed text-website-400">
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Layout - Animated Cards */}
        <div className="hidden md:block w-full">
          <div
            ref={cardsRef}
            className="relative flex justify-center items-center h-[70vh] lg:h-[70vh] mb-[90px]"
          >
            {/* Card 1 */}
            <div
              ref={card1Ref}
              className="absolute w-full max-w-4xl top-0 h-[70vh] bg-white mb-[50px] flex flex-col justify-start items-start p-8 rounded-[16px] shadow-[0_0_30px_0_rgba(0,0,0,0.2)] z-[2] overflow-y-auto"
            >
              <div className="flex items-center mb-4 pb-4 border-b w-full border-gray-200">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mr-4">
                  <List className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-website-100">
                    {solutions[0].title}
                  </h2>
                  <p className="text-lg mt-1 text-website-400">
                    {solutions[0].subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-4 w-full">
                {solutions[0].features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="leading-relaxed text-website-400">
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 2 */}
            <div
              ref={card2Ref}
              className="absolute w-full max-w-4xl top-[100px] h-[70vh] mb-[50px] bg-white flex flex-col justify-start items-start p-8 rounded-[16px] shadow-[0_0_30px_0_rgba(0,0,0,0.2)] z-[3] overflow-y-auto"
            >
              <div className="flex items-center mb-4 pb-4 border-b border-gray-200">
                <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mr-4">
                  <Group className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-website-100">
                    {solutions[1].title}
                  </h2>
                  <p className="text-lg mt-1 text-website-400">
                    {solutions[1].subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-4 w-full">
                {solutions[1].features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="leading-relaxed text-website-400">
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3 */}
            <div
              ref={card3Ref}
              className="absolute w-full max-w-4xl top-[200px] h-[60vh] bg-white mb-[50px] flex flex-col justify-start items-start p-8 rounded-[16px] shadow-[0_0_30px_0_rgba(0,0,0,0.2)] z-[4] overflow-y-auto"
            >
              <div className="flex items-center mb-4 pb-4 border-b border-gray-200">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mr-4">
                  <TextSearch className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-website-100">
                    {solutions[2].title}
                  </h2>
                  <p className="text-lg mt-1 text-website-400">
                    {solutions[2].subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-4 w-full">
                {solutions[2].features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="leading-relaxed text-website-400">
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* End Block */}
        <div className="w-full"></div>
      </div>
    </section>
  );
};

export default SiteSolutions;
