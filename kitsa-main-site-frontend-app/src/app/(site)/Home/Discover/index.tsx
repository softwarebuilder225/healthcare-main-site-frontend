"use client";

import { Icon } from "@iconify/react";
import { useState, useEffect, useRef } from "react";

const Discover = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const animationDuration = 5000; // 5 seconds per tab

  const tabs = [
    {
      title: "For Providers",
      icon: "/images/Discover/for-providers.svg",
      benefits: [
        {
          title: "Instant Patient Cohort Identification",
          description:
            "Instantly find eligible patient cohorts within your EHR system - no extra burden on your clinical staff.",
        },
        {
          title: "Seamless Trial Participation Process",
          description:
            "Simplify patient referrals and seamlessly participate in trials as a Sub-investigator or Principal Investigator.",
        },
      ],
    },
    {
      title: "For Clinical Trial Sites",
      icon: "/images/Discover/for-clinical-trial-sites.svg",
      benefits: [
        {
          title: "Day-Zero Automated Recruitment",
          description:
            "Get day-zero recruitment with an automated list of highly matched patients.",
        },
        {
          title: "Pre-Screening Control for Clinicians",
          description:
            "Retain full control over final pre-screening decisions.",
        },
        {
          title: "Expand Access with Kitsa Network",
          description:
            "Expand patient access with Kitsa's growing provider network.",
        },
      ],
    },
    {
      title: "For Sponsors & Pharma",
      icon: "/images/Discover/for-sponsors-and-pharma.svg",
      benefits: [
        {
          title: "Advanced Protocol Feasibility Analysis",
          description:
            "Kitsa InSites provides advanced Protocol Feasibility Analysis and unique site identification.",
        },
        {
          title: "Real-Time Enrollment Monitoring",
          description:
            "Real-time enrollment monitoring to optimize recruitment strategies.",
        },
      ],
    },
    {
      title: "For Patients Registries",
      icon: "/images/Discover/for-patients-registries.svg",
      benefits: [
        {
          title: "AI-Powered Patient-Trial Matching",
          description:
            "Real-time AI matching connects patient health data with the most relevant trials.",
        },
        {
          title: "Live Trial Recommendations System",
          description:
            "Live automated recommendations for patients and providers.",
        },
        {
          title: "Simplified Trial Participation Process",
          description: "A guided process that simplifies trial participation.",
        },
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
      setIsAnimating(true);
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
        <div className="text-center mb-8">
          <h2 className="text-h2 font-bold text-mid dark:text-white hidden sm:block">
            Discover How{" "}
            <span className="text-primary">Kitsa Can Assist You!</span>
          </h2>
          <h3 className="text-28 font-semibold text-mid dark:text-white block sm:hidden">
            Discover How{" "}
            <span className="text-primary">Kitsa Can Assist You!</span>
          </h3>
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
                  className="ml-auto text-primary"
                  width="16"
                  height="16"
                />
              </div>

              {activeTab === index && (
                <div className="p-4 pt-0">
                  {tab.benefits.map((benefit, i) => (
                    <div key={i} className="flex flex-col mb-3 last:mb-0">
                      <div className="flex items-start">
                        <Icon
                          icon="fa6-solid:circle-check"
                          width="16"
                          height="16"
                          className="text-green-500 mr-2 flex-shrink-0 mt-1"
                        />
                        <p className="text-base font-medium text-primary">
                          {benefit.title}
                        </p>
                      </div>
                      <p className="text-sm text-mid-light ml-6 mt-1">
                        {benefit.description}
                      </p>
                    </div>
                  ))}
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
                  className={`relative flex items-center p-4 cursor-pointer border-b ${
                    activeTab === index
                      ? "bg-white opacity-100 text-primary font-medium border-b-low"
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
                    className={`text-body-lg text-mid ${
                      activeTab === index ? "font-medium" : ""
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
              <div className="space-y-6">
                {tabs[activeTab]?.benefits.map((benefit, i) => (
                  <div key={i} className="flex flex-col">
                    <h4 className="text-body-lg font-bold text-primary mb-3">
                      {benefit.title}
                    </h4>
                    <p className="text-body-lg text-mid-light">
                      {benefit.description}
                    </p>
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

export default Discover;
