"use client";
import { useState } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialLanding from "./clinical-trial-landing";

const ClinicalTrialSolutionsForPatientRecruitmentPage = () => {
  const router = useRouter();

  const [hoveredChronicInefficienceCard, setHoveredChronicInefficienceCard] = useState<number | null>(null);
  const chronicInefficiencies = [
    {
      imgSrc: "/images/Resource/1/icon-1-1.png",
      description: {
        bold: "Up to $2M in lost revenue per trial",
        text: "",
      },
    },
    {
      imgSrc: "/images/Resource/1/icon-1-2.png",
      description: {
        bold: "Burnout & low morale",
        text: " among Clinical Research Coordinators"
      }
    },
    {
      imgSrc: "/images/Resource/1/icon-1-3.png",
      description: {
        bold: "Missed opportunities",
        text: " to connect sponsors",
      },
    },
  ];

  return (
    <>
      <section id="sub-topics-1-title" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Reduce screening failures by 80% with AI-powered Clinical Trial Solution
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Say no to slow, costly, and error-prone clinical trial patient enrollment and unlock revenue up to $4M with Kitsa's clinical trial solution.
              </p>
            </div>
            <div className="w-full md:w-auto flex justify-center md:justify-end mt-4 md:mt-0">
              <Button
                title="Talk to Our Team Today"
                variant="secondary"
                onClick={() => {
                  router.push("/contact");
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-1-title-gift-card" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      <section id="sub-topics-1-chronic-inefficiencies" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[80%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Is Chronic inefficiencies in patient screening costing you?
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              Chronic inefficiencies in patient screening come at a steep price:
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 px-6">
            {chronicInefficiencies.map((item, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredChronicInefficienceCard(index)}
                onMouseLeave={() => setHoveredChronicInefficienceCard(null)}
                onTouchStart={() => setHoveredChronicInefficienceCard(index)}
                onTouchEnd={() => setHoveredChronicInefficienceCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredChronicInefficienceCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredChronicInefficienceCard === index
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                    }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                    <Image
                      src={item.imgSrc}
                      alt="Site Icon"
                      width={48}
                      height={48}
                      className="object-contain w-12 h-12"
                    />
                  </div>
                  <p className="text-base text-gray-800 mt-auto">
                    {typeof item.description.bold === "string" && item.description.bold !== "" && (
                      <span className="font-bold">{item.description.bold}</span>
                    )}
                    {typeof item.description.text === "string" && item.description.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Overview />
      <ClinicalTrialLanding />
    </>
  );
};

export default ClinicalTrialSolutionsForPatientRecruitmentPage;
