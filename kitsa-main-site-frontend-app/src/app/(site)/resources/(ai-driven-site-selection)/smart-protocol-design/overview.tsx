"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";

const diversityComplianceFeaturedBlogs = [
  {
    id: 1,
    title:
      "When Manual Screening Fails: How a Clinical Trial Software Saved an Oncology Study from Collapse",
    slug: "when-manual-screening-fails-how-clinical-trial-software-saved-oncology-study",
    image: "/images/Blogs/ai-clinical-trial-enrollment.jpg",
  },
  {
    id: 2,
    title: "Step-by-Step Guide to Becoming a Principal Investigator in Clinical Trials",
    slug: "step-by-step-guide-to-becoming-a-principal-investigator-in-clinical-trials",
    image: "/images/Blogs/step-by-step-guid-principal-investigator.jpg",
  },
  {
    id: 3,
    title: "How AI is Revolutionizing Patient Recruitment in Clinical Trials",
    slug: "how-ai-is-revolutionizing-patient-recruitment-in-clinical-trials",
    image: "/images/Blogs/how-ai-is-revolutionizing-patient-recruitment-in-ct.jpg",
  },
];

const recruitmentWorkflowGaps = [
  {
    imgSrc: "/images/Resources/patient-enrollment.png",
    description: "Lack of automation slows patient matching & selection",
  },
  {
    imgSrc: "/images/Resources/system-setup-icon.png",
    description: "No predictive tools to identify representative populations",
  },
  {
    imgSrc: "/images/Resources/screening-accuracy-main-icon.png",
    description: "Manual workflows slow recruitment and increase errors",
  },
  {
    imgSrc: "/images/Resources/process-automation-icon.png",
    description: "Poor integration with multiple sites and data sources",
  },
];

const legacySolutionLimitations = [
  {
    icon: "/images/Resources/access-control-icon.png",
    content: { bold: "Manual screening favors convenience over representation", text: "" },
  },
  {
    icon: "/images/Resources/workflow-icon.png",
    content: { bold: "Site selection often misses underserved or rural populations", text: "" },
  },
  {
    icon: "/images/Resources/eye-black-icon.png",
    content: { bold: "Limited visibility into patient eligibility and data", text: "" },
  },
  {
    icon: "/images/Resources/burnout-icon.png",
    content: { bold: "High administrative burden limits recruitment focus", text: "" },
  },
  {
    icon: "/images/Resources/cost-down-icon.png",
    content: { bold: "Screening failures reduce revenue and trial efficiency", text: "" },
  },
];

const kitsaDiversityComplianceFeatures = [
  { title: "AI-Powered Screening:", desc: "Matches patients accurately using 50+ criteria" },
  { title: "Diversity Insights:", desc: "Ensures inclusive, representative patient recruitment" },
  { title: "Compliant Referrals:", desc: "Secure, HIPAA-compliant patient data sharing" },
  { title: "Marketplace Access:", desc: "Connects sites to sponsors and trials" },
  { title: "Seamless Integration:", desc: "Works with EHRs and site systems" },
];

const DiversityComplianceOverview = () => {
  const router = useRouter();

  const [hoveredGapCardIndex, setHoveredGapCardIndex] = useState<number | null>(null);
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  return (
    <>
      <section id="diversity-compliance-featured-blogs" className="py-8 bg-white">
        <div className="container mx-auto md:w-[80%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Featured Blogs
            </h2>
            <p className="text-base md:text-lg text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Learn How Clinical Trial Recruitment Strategies Help Unlock New Revenue Channels
            </p>
          </div>
          <div className="px-4">
            {diversityComplianceFeaturedBlogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {diversityComplianceFeaturedBlogs.map((post) => (
                  <Link href={`/blogs/${post.slug}`} key={post.id} className="block">
                    <div
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer h-full flex flex-col"
                      style={{ maxHeight: "400px" }}
                    >
                      <div className="bg-gray-100 dark:bg-gray-700 overflow-hidden" style={{ height: "250px" }}>
                        <div className="relative w-full h-full" style={{ height: "250px" }}>
                          <Image
                            src={post.image}
                            alt={post.title}
                            width={300}
                            height={250}
                            className="transition-opacity duration-500 w-full h-full"
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            placeholder="blur"
                            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mM8e/bsfwAIAwNBzmIMUQAAAABJRU5ErkJggg=="
                          />
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col">
                        <h3 className="text-base font-bold text-website-100 dark:text-white mb-2">
                          {post.title}
                        </h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-website-100 dark:text-white mb-2">
                  No Featured Blogs
                </h3>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="legacy-solution-limitations" className="pb-4 pt-12 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Challenges in Achieving Diversity and Compliance
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {legacySolutionLimitations.map((item, index) => {
              const isHighlighted = hoveredLimitationIndex === index;
              return (
                <div
                  key={index}
                  tabIndex={0}
                  role="button"
                  aria-label={item.content.bold + item.content.text}
                  onMouseEnter={() => setHoveredLimitationIndex(index)}
                  onMouseLeave={() => setHoveredLimitationIndex(null)}
                  onFocus={() => setHoveredLimitationIndex(index)}
                  onBlur={() => setHoveredLimitationIndex(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setHoveredLimitationIndex(isHighlighted ? null : index);
                      e.preventDefault();
                    }
                  }}
                  className={`
                    ${isHighlighted ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-blue-500 hover:text-white"}
                    ${index !== 0 ? "lg:border-l lg:border-gray-600" : ""}
                    p-4 sm:p-6
                    rounded-lg lg:rounded-none
                    shadow-sm lg:shadow-none
                    hover:shadow-lg lg:hover:rounded-lg
                    transition-all duration-300 ease-in-out
                    flex flex-col
                    group
                    min-h-[120px] sm:min-h-[140px]
                    cursor-pointer
                  `}
                  style={{
                    transitionProperty: "background-color, color, box-shadow, border-radius, filter",
                    transitionDuration: "300ms",
                    transitionTimingFunction: "ease-in-out",
                  }}
                >
                  <div className="w-12 h-12 rounded-[10px] flex items-center justify-center overflow-hidden mb-2 sm:mb-3">
                    <Image
                      src={item.icon}
                      alt={item.content.bold}
                      width={64}
                      height={64}
                      className={`transition-all duration-300 ease-in-out ${isHighlighted ? "filter brightness-0 invert" : ""}`}
                      style={{ transitionProperty: "filter", transitionDuration: "300ms", transitionTimingFunction: "ease-in-out" }}
                    />
                  </div>
                  <p className={`text-sm sm:text-base leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-gray-700"}`}>
                    <span className={`${isHighlighted ? "text-white font-medium" : "text-website-100 font-medium"}`}>
                      {item.content.bold}
                    </span>
                    {item.content.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="recruitment-workflow-gaps" className="py-8 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[70%] px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Where Old Clinical Trial Solutions Miss the Mark
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 mx-auto w-full md:max-w-[80%] px-2 md:px-6">
            {recruitmentWorkflowGaps.map((card, index) => {
              const isHovered = hoveredGapCardIndex === index;
              return (
                <div
                  key={index}
                  onMouseEnter={() => setHoveredGapCardIndex(index)}
                  onMouseLeave={() => setHoveredGapCardIndex(null)}
                  onTouchStart={() => setHoveredGapCardIndex(index)}
                  onTouchEnd={() => setHoveredGapCardIndex(null)}
                  className={`relative h-full transition-all duration-300 ease-in-out ${isHovered ? "z-10" : ""}`}
                >
                  <div
                    className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${isHovered ? "shadow-lg transform scale-105 bg-white" : "bg-white"
                      }`}
                    style={{ transformOrigin: "50% 50% 0px" }}
                  >
                    <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                      <Image
                        src={card.imgSrc}
                        alt="Recruitment workflow gap icon"
                        width={48}
                        height={48}
                        className="object-contain w-12 h-12"
                      />
                    </div>
                    <p className="text-base text-gray-700 mt-auto">{card.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="diversity-compliance-cta" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Maximize Clinical Trial Recruitment While Ensuring Compliance
            </h2>
          </div>
          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Get Started Today"
              variant="secondary"
              onClick={() => {
                router.push("/contact");
              }}
            />
          </div>
        </div>
      </section>

      <section id="kitsa-diversity-compliance-features" className="sm:py-10 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="px-6 mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:w-[80%] lg:w-[70%]">
              How Kitsa’s Clinical Trial Solutions Improve Diversity & Compliance
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-2 max-w-[90%]">
              Kitsa transforms clinical trial recruitment with AI-driven automation, smart site selection, and compliance management.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 md:gap-10 px-2 md:px-6">
            {kitsaDiversityComplianceFeatures.map((feature, i) => (
              <div key={i} className="flex flex-col">
                <Icon icon="mdi:checkbox-marked-outline" className="text-gray-700" width="34" height="34" aria-hidden="true" />
                <h5 className="mt-4 text-sm md:text-base leading-relaxed">
                  <span className="text-website-100 font-semibold">{feature.title}</span>
                  <span className="block text-gray-700 font-normal">{feature.desc}</span>
                </h5>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default DiversityComplianceOverview;