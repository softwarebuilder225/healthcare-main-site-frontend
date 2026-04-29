"use client";
import { useState } from "react";
import {
  BarChart3,
  Star,
  Globe,
  Package,
  Database,
  BookText,
  Settings,
  Package2,
} from "lucide-react";

const KeyFeatures = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const topFeatures = [
    {
      icon: BarChart3,
      title: "Comprehensive site profiles",
    },
    {
      icon: Star,
      title: "Recent ICD-10 Disease Prevalence by County",
    },
    {
      icon: Globe,
      title: "County-Level Population Demographics",
    },
    {
      icon: Package,
      title: "Agentic AI for Site Discovery",
    },
  ];

  const additionalTools = [
    {
      icon: <Package2 size={24} color="#1F4BA4" />,
      title: "Configurable Site Selection Strategy",
    },
    {
      icon: <Database size={24} color="#0E82FF" />,
      title: "Budgeting Support",
    },
    {
      icon: <BookText size={24} color="#DF8F44" />,
      title: "Study Startup Integration",
    },
    {
      icon: <Settings size={24} color="#16C0A5" />,
      title: "CDA Automation",
    },
  ];

  return (
    <div className="bg-[#F0F7FF] relative pb-4 pt-12 sm:py-16">
      <div className="container mx-auto">
        <div className="text-center mb-8 sm:mb-12 mx-auto lg:max-w-[60%] px-6">
          {/* Title */}
          <h2 className="text-[40px] leading-[1.3] font-bold text-kitsa-navy dark:text-white mx-auto hidden sm:block">
            Key Features
          </h2>
          <h4 className="text-2xl leading-[1.4] font-semibold text-kitsa-navy dark:text-white mx-auto block sm:hidden">
            Key Features
          </h4>
        </div>

        {/* Top Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-6 mb-8">
          {topFeatures.map((feature, index) => {
            const isHighlighted = hoveredIndex === index;

            return (
              <div
                key={index}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`
                  ${
                    isHighlighted
                      ? "bg-primary text-white"
                      : "text-foreground hover:bg-primary hover:text-white"
                  }
                  ${
                    index !== 0 && !isHighlighted
                      ? "lg:border-l lg:border-border"
                      : ""
                  }
                  p-4 sm:p-6
                  rounded-lg lg:rounded-none
                  shadow-sm lg:shadow-none
                  hover:shadow-lg lg:hover:rounded-lg 
                  transition-all duration-300 
                  flex flex-col
                  group
                  min-h-[120px] sm:min-h-[140px]
                  cursor-pointer
                `}
              >
                <div className="mb-3 sm:mb-4">
                  <feature.icon
                    size={32}
                    className={`
                      transition-colors duration-300 
                      ${
                        isHighlighted
                          ? "text-white"
                          : "text-kitsa-navy group-hover:text-white"
                      }
                    `}
                  />
                </div>
                <p
                  className={`text-sm sm:text-lg font-medium leading-relaxed mt-auto ${
                    isHighlighted ? "text-white" : "text-muted-foreground"
                  }`}
                >
                  {feature.title}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-6 sm:gap-8 md:gap-12 px-6">
          {/* Map Section */}
          {/* <div className="flex-1 relative">
            <div className="rounded-lg py-8 sm:py-16 px-3 sm:px-6 h-auto w-auto relative overflow-hidden">
              <img
                src="/images/Sponsors/map.png"
                alt="map"
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute top-1 sm:top-2 right-2 sm:right-14 bg-card rounded-lg shadow-xl border z-10 w-32 sm:w-48 lg:w-auto">
                <img
                  src="/images/Sponsors/demosites.png"
                  alt="demosites"
                  className="w-full h-auto object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div> */}

          <div className="relative pl-6 w-full md:w-[70%]">
            <img
              src="/images/Sponsors/map.jfif"
              alt="map"
              className="w-full h-auto rounded-[16px] shadow-md"
              loading="lazy"
              decoding="async"
            />
          </div>

          {/* Additional Tools Sidebar */}
          <div className="w-full md:w-80">
            <h2 className="text-lg font-bold text-kitsa-navy mb-2">
              Additional Tools
            </h2>
            <div className="grid grid-cols-1 gap-1">
              {additionalTools.map((tool, index) => (
                <div
                  key={index}
                  className="p-4 bg-card rounded-[16px] border border-border hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex-shrink-0 mb-2">{tool.icon}</div>
                  <span className="text-sm font-medium text-muted-foreground">
                    {tool.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyFeatures;
