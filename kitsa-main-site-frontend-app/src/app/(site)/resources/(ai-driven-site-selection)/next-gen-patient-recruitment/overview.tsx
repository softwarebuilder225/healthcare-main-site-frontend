"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";


const featuredPatientRecruitmentBlogs = [
  {
    id: 1,
    title: "The Recognition Gap: Why Pharma Overlooks Many U.S. Clinical Trial Sites",
    slug: "the-recognition-gap-why-pharma-overlooks-many-us-clinical-trial-sites",
    image: "/images/Blogs/recognition-gap-ct.jpg",
  },
  {
    id: 2,
    title: "Optimizing Clinical Trial Budget Management: Key Strategies",
    slug: "optimizing-clinical-trial-budget-management-key-strategies",
    image: "/images/Blogs/optimizing-ct-budget-management.jpg",
  },
  {
    id: 3,
    title: "Alzheimer's Trial Watch: October 2025",
    slug: "alzheimers-trial-watch-october-2025",
    image: "/images/Blogs/alzheimers-trial-watch.jpeg",
  },
];

const patientRecruitmentScreeningChallenges = [
  {
    imgSrc: "/images/Resources/patient-enrollment.png",
    description: "Low sponsor awareness limits trial participation",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-1.png",
    description: "High administrative and screening costs reduce profitability",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-2.png",
    description: "Limited referral networks restrict access to new patients",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-3.png",
    description: "Difficulty managing unstructured data slows trial participation",
  },
  {
    imgSrc: "/images/Resources/shapes-icon.png",
    description: "Manual business development drains time and resources",
  },
];

const existingClinicalTrialSolutionLimitations = [
  {
    icon: "/images/Resources/collaboration-icon.png",
    content: { bold: "Limited matching: ", text: "Sites often miss Pharma opportunities" },
  },
  {
    icon: "/images/Resources/no-connectivity-icon.png",
    content: { bold: "High cost: ", text: "Solutions charge $20K+ with minimal gain" },
  },
  {
    icon: "/images/Resources/referral-cost-flow-icon.png",
    content: { bold: "Manual networking: ", text: "Access depends on personal connections" },
  },
  {
    icon: "/images/Resources/warning-dashboard-icon.png",
    content: { bold: "Inefficient referrals: ", text: "Sharing patients across sites is slow" },
  },
  {
    icon: "/images/Resources/rising-costs-icon.png",
    content: { bold: "Opaque ROI: ", text: "Revenue impact is hard to track" },
  },
];

const kitsaPatientRecruitmentFeatures = [
  { title: "Marketplace Access:", desc: "Connects sites with Pharma sponsors" },
  { title: "AI Patient Screening:", desc: "Reduces failures, increases recruitment" },
  { title: "Seamless Referrals:", desc: "Share patient data securely and compliantly" },
  { title: "Cost & Time Savings:", desc: "Eliminates weeks of manual effort" },
  { title: "One-Click Setup:", desc: "Fast deployment with minimal effort" },
];

const NextGenPatientRecruitmentOverview = () => {
  const router = useRouter();
  const [hoveredChallengeCardIndex, setHoveredChallengeCardIndex] = useState<number | null>(null);
  const [hoveredLimitationCardIndex, setHoveredLimitationCardIndex] = useState<number | null>(null);

  return (
    <>
      <section id="patient-recruitment-featured-blogs" className="py-8 bg-white">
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
            {featuredPatientRecruitmentBlogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredPatientRecruitmentBlogs.map((post) => (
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
                            className="transition-opacity duration-500 object-cover w-full h-full"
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="text-xl font-semibold text-website-100 dark:text-white mb-2">
                  No Featured Blogs
                </h3>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="patient-recruitment-screening-challenges" className="py-8 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Key Barriers to Maximizing Revenue and Visibility for Clinical Research Organizations
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {patientRecruitmentScreeningChallenges.map((card, index) => {
              const isHovered = hoveredChallengeCardIndex === index;
              return (
                <div
                  key={index}
                  onMouseEnter={() => setHoveredChallengeCardIndex(index)}
                  onMouseLeave={() => setHoveredChallengeCardIndex(null)}
                  onTouchStart={() => setHoveredChallengeCardIndex(index)}
                  onTouchEnd={() => setHoveredChallengeCardIndex(null)}
                  className={`relative h-full transition-all duration-300 ease-in-out ${isHovered ? "z-10" : ""}`}
                >
                  <div
                    className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${isHovered ? "shadow-lg transform scale-105 bg-white" : "bg-white"}`}
                    style={{ transformOrigin: "50% 50% 0px" }}
                  >
                    <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                      <Image
                        src={card.imgSrc}
                        alt="Patient Screening Challenge Icon"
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

      <section id="existing-clinical-trial-solution-limitations" className="pb-4 pt-12 sm:py-16 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Existing Clinical Trial Solutions Fail Sites
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {existingClinicalTrialSolutionLimitations.map((item, index) => {
              const isHighlighted = hoveredLimitationCardIndex === index;
              return (
                <div
                  key={index}
                  tabIndex={0}
                  role="button"
                  aria-label={item.content.bold + item.content.text}
                  onMouseEnter={() => setHoveredLimitationCardIndex(index)}
                  onMouseLeave={() => setHoveredLimitationCardIndex(null)}
                  onFocus={() => setHoveredLimitationCardIndex(index)}
                  onBlur={() => setHoveredLimitationCardIndex(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setHoveredLimitationCardIndex(isHighlighted ? null : index);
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
                      className={`transition-all duration-300 ease-in-out ${isHighlighted ? "filter brightness-0 invert" : ""
                        }`}
                      style={{
                        transitionProperty: "filter",
                        transitionDuration: "300ms",
                        transitionTimingFunction: "ease-in-out",
                      }}
                    />
                  </div>
                  <p
                    className={`text-sm sm:text-base leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-gray-700"
                      }`}
                  >
                    <span
                      className={`${isHighlighted ? "text-white font-medium" : "text-website-100 font-medium"
                        }`}
                    >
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

      <section id="patient-recruitment-cta" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Maximize revenue with smarter clinical trial software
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

      <section id="kitsa-patient-recruitment-features" className="sm:py-10 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto md:w-[80%] lg:w-[70%]">
              How Kitsa’s Clinical Trial Management Software Boosts Revenue and Visibility for CROs
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2 max-w-[90%]">
              Kitsa leverages AI-powered clinical trial solutions to drive business impact for clinical research organizations by connecting sites to sponsors, automating referrals, and reducing manual costs.
            </p>
          </div>
          <div
            className="
              grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5
              gap-8 md:gap-10 px-2 md:px-6
            "
          >
            {kitsaPatientRecruitmentFeatures.map((feature, i) => (
              <div key={i} className="flex flex-col">
                <Icon
                  icon="streamline-ultimate:check-square"
                  className="text-gray-700"
                  width="30"
                  height="30"
                  aria-hidden="true"
                />
                <h5 className="mt-4 text-sm md:text-base leading-relaxed">
                  <span className="text-website-100 font-semibold">{feature.title} </span>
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

export default NextGenPatientRecruitmentOverview;
