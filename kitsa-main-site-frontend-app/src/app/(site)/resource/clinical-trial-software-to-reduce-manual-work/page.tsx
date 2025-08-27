"use client";
import { useState } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialLanding from "./clinical-trial-landing";

const ClinicalTrialSoftwareToReduceManualWorkPage = () => {
  const router = useRouter();

  const [hoveredPainPointsCard, setHoveredPainPointsCard] = useState<number | null>(null);
  const painPoints = [
    {
      imgSrc: "/images/Resource/2/icon-1-1.png",
      description: "Clinical Research Coordinators spend hours per patient",
    },
    {
      imgSrc: "/images/Resource/2/icon-1-2.png",
      description: "Site timelines stretch unnecessarily"
    },
    {
      imgSrc: "/images/Resource/2/icon-1-3.png",
      description: "Staff burnout and sponsor dissatisfaction grow",
    },
  ];

  return (
    <>
      <section id="sub-topics-2-title" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Save 6 Weeks of Manual Work Per Trial with Clinical Trial Recruitment Software
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Free your team from manual workloads and reclaim up to 6 weeks per trial with a smarter clinical trial recruitment software.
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

      <section id="sub-topics-2-title-gift-card" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      <section id="sub-topics-2-pain-points" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Manual processes are still the norm in many trial sites, but they come at a steep cost.
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 px-6">
            {painPoints.map((item, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredPainPointsCard(index)}
                onMouseLeave={() => setHoveredPainPointsCard(null)}
                onTouchStart={() => setHoveredPainPointsCard(index)}
                onTouchEnd={() => setHoveredPainPointsCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredPainPointsCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-gray-200 rounded-2xl p-6 h-full flex transition-all duration-300 ease-in-out ${hoveredPainPointsCard === index
                    ? "shadow-lg transform scale-105 bg-gray-50"
                    : "bg-gray-50"
                    }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="w-22 h-22 rounded-[12.8px] flex-shrink-0 flex items-center justify-center mr-8">
                    <Image
                      src={item.imgSrc}
                      alt="Site Icon"
                      width={88}
                      height={88}
                      className="object-contain w-22 h-22"
                    />
                  </div>
                  <p className="text-lg text-gray-800 font-bold flex items-center">
                    {item.description}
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

export default ClinicalTrialSoftwareToReduceManualWorkPage;
