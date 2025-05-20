"use client";

import { Icon } from "@iconify/react";
import { useState, useEffect, useRef } from "react";

const Discover = () => {
  const [activeTab, setActiveTab] = useState(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const animationDuration = 5000; // 5 seconds per tab

  const tabs = [
    {
      title: "Site Listing",
      icon: "/images/Discover/for-providers.svg",
      contentTitle: "Manage your Kitsa Listing",
      contents: [
        "Manage your Site data on Kitsa",
        "Add Photos, Equipment, and study Preferences",
        "Connect EHR for automated feasibility",
        "Keep your profile up to date and visible to Pharma and CROs",
        "Highlight your site's specialties, capabilities, and track record",
        "Define your preferred therapeutic areas, study types, and enrollment targets",
        "Seamless integration with your electronic health record system"
      ],
    },
    {
      title: "Trial Recommendation",
      icon: "/images/Discover/for-clinical-trial-sites.svg",
      contentTitle: "Trial Recommendation & Feasibility Analysis",
      contents: [
        "Receive personalized trial recommendations based on your capabilities and patient population",
        "Automate protocol feasibility assessments based on real-time patient data",
        "Accept or decline opportunities with a single click",
        "View upcoming study opportunities and operational metrics",
        "Share site availability, interest, and feasibility directly with Pharma",
        "Streamlined communication and document exchange"
      ],
    },
    {
      title: "Patient Pre-Screening",
      icon: "/images/Discover/for-sponsors-and-pharma.svg",
      contentTitle: "K-Screener",
      contents: [
        "AI-powered tools to identify eligible patients from your EHR",
        "Smart assistant to guide staff through protocol review, pre-screening, and patient engagement workflows",
        "Track pre-screening progress and recruitment readiness for each trial",
        "Monitor recruitment performance and site activity across trials",
        "Built-in compliance and documentation tracking"
      ],
    },
  ];

  // Function to move to the next tab when animation completes
  const goToNextTab = (): void => {
    const nextTab = (activeTab + 1) % tabs.length;
    setActiveTab(nextTab);
  };

  // Start the progress animation when a tab is selected
  const startProgressAnimation = (): void => {
    if (progressRef.current) {
      progressRef.current.style.width = "0%";
      progressRef.current.style.transition = "none";

      // Force a reflow to ensure the style reset is applied
      void progressRef.current.offsetWidth;

      // Now set the transition and animate to 100%
      progressRef.current.style.transition = `width ${animationDuration}ms linear`;
      progressRef.current.style.width = "100%";
    }
  };

  // Handle manual tab selection
  const handleTabClick = (index: number): void => {
    if (index !== activeTab) {
      setActiveTab(index);
    }
  };

  // Effect to handle animation completion and tab auto-rotation
  useEffect(() => {
    startProgressAnimation();

    const timer = setTimeout(() => {
      goToNextTab();
    }, animationDuration);

    return () => clearTimeout(timer);
  }, [activeTab]);

  // Handle pause/resume on hover (optional)
  const handleMouseEnter = () => {
    if (progressRef.current) {
      progressRef.current.style.animationPlayState = "paused";
    }
  };

  const handleMouseLeave = () => {
    if (progressRef.current) {
      progressRef.current.style.animationPlayState = "running";
    }
  };

  return (
    <section className="pb-4 pt-12 sm:py-16">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-4 sm:mb-8 mx-auto lg:max-w-60% px-6">
          <h2 className="text-h2 font-bold text-primary mb-2 hidden sm:block">
            Site Solutions
          </h2>
          <h3 className="text-28 font-semibold text-primary mb-2 block sm:hidden">
            Site Solutions
          </h3>
          <p className="text-body text-secondary hidden sm:block">
            From Trial Discovery to Patient Discovery
          </p>
          <p className="text-body-sm font-normal text-primary block sm:hidden">
            From Trial Discovery to Patient Discovery
          </p>
        </div>

        {/* For small screens: Collapsible accordion style */}
        <div className="block sm:hidden px-4">
          {tabs.map((tab, index) => (
            <div
              key={index}
              className="mb-4 rounded-lg bg-[#F7FAFD]"
            >
              <div
                className="flex items-center p-4 cursor-pointer"
                onClick={() => setActiveTab(activeTab === index ? -1 : index)}
              >
                <div className="mr-3">
                  <img
                    src={tab.icon}
                    alt=""
                    className="w-auto h-auto max-w-[40px] max-h-[40px]"
                  />
                </div>
                <h3 className="text-mid text-lg font-bold">{tab.title}</h3>
                <Icon
                  icon={
                    activeTab === index
                      ? "fa6-solid:chevron-up"
                      : "fa6-solid:chevron-down"
                  }
                  className="ml-auto text-brand"
                  width="16"
                  height="16"
                />
              </div>

              {activeTab === index && (
                <div className="p-4">
                  <h4 className="text-body-lg font-bold text-brand mb-3">
                    {tab?.contentTitle}
                  </h4>
                  <ul className="space-y-4 mb-8">
                    {tab.contents.map((content, i) => (
                      <li key={i} className="flex items-start">
                        <Icon
                          icon="material-symbols:check"
                          className="text-brand mr-2"
                          width="16"
                          height="16"
                        />
                        <span className="text-label text-primary font-medium">
                          {content}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* For medium and large screens: Tab layout with progress animation */}
        <div className="hidden sm:flex px-6 gap-6">
          {/* Left side tabs - 4 cols for lg, 5 cols for md */}
          <div className="md:w-5/12 lg:w-4/12">
            <div className="bg-white">
              {tabs.map((tab, index) => (
                <div
                  key={index}
                  className={`relative flex items-center p-4 cursor-pointer border-b ${activeTab === index
                    ? "bg-white opacity-100 text-brand font-medium border-b-low"
                    : "hover:bg-gray-50 border-b-low opacity-60"
                    }`}
                  onClick={() => handleTabClick(index)}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  {/* Progress bar for active tab */}
                  {activeTab === index && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-low opacity-30">
                      <div
                        ref={progressRef}
                        className="absolute top-0 left-0 h-full bg-primary"
                        style={{ width: "0%" }}
                      ></div>
                    </div>
                  )}

                  {/* Inactive tab border */}
                  {activeTab !== index && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-low opacity-30"></div>
                  )}

                  <div className="mr-3">
                    <img
                      src={tab.icon}
                      alt=""
                      className="w-auto h-auto max-w-[32px] max-h-[32px]"
                    />
                  </div>
                  <h4
                    className={`text-body-lg text-mid ${activeTab === index ? "font-medium" : ""
                      }`}
                  >
                    {tab.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>

          {/* Right side content - 8 cols for lg, 7 cols for md */}
          <div className="md:w-7/12 lg:w-8/12">
            <div className="rounded-2xl p-6 h-full"
              style={{
                backgroundColor: "rgb(240, 242, 245)",
              }}
            >
              <h4 className="text-body-lg font-bold text-brand mb-3">
                {tabs[activeTab]?.contentTitle}
              </h4>
              <ul className="space-y-4 mb-2">
                {tabs[activeTab]?.contents.map((content, i) => (
                  <li key={i} className="flex items-start">
                    <Icon
                      icon="material-symbols:check"
                      className="text-brand mr-2"
                      width="16"
                      height="16"
                    />
                    <span className="text-label text-primary font-medium">
                      {content}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Discover;
