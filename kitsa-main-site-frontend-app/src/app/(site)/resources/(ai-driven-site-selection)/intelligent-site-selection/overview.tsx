"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";


const featuredClinicalTrialBlogs = [
  {
    id: 1,
    title: "The Rise of Radiopharmaceuticals: Redefining Precision Medicine",
    slug: "the-rise-of-radiopharmaceuticals-redefining-precision-medicine",
    image: "/images/Blogs/rise-of-radiopharmaceuticals.jpg",
  },
  {
    id: 2,
    title: "Unlocking New Treatment Options for Patients Through Clinical Trials",
    slug: "unlocking-new-treatment-options-for-patients-through-clinical-trials",
    image: "/images/Blogs/unlocking-new-treatment-options-for-patients-ct.jpg",
  },
  {
    id: 3,
    title: "The Hidden Geography of Alzheimer's: Data-Driven Insights for Clinical Trial Site Selection",
    slug: "the-hidden-geography-of-alzheimers-data-driven-insights-for-clinical-trial-site-selection",
    image: "/images/Blogs/hidden-geography-of-alzhiemer.jpeg",
  },
];

const patientScreeningChallenges = [
  {
    imgSrc: "/images/Resources/screening-accuracy-icon.png",
    description: "Manual reviews delay recruitment by weeks",
  },
  {
    imgSrc: "/images/Resources/referral-cost-flow-icon.png",
    description: "High screening failures waste time and budget",
  },
  {
    imgSrc: "/images/Resources/cost-on-hand-icon.png",
    description: "Lack of seamless referrals between sites",
  },
  {
    imgSrc: "/images/Resources/patient-enrollment-black-icon.png",
    description: "Limited ability to explain patient selection",
  },
  {
    imgSrc: "/images/Resources/gift-card-icon.png",
    description: "Data is often unstructured, making screening error-prone",
  },
];

const traditionalSoftwareLimitations = [
  {
    icon: "/images/Resources/collaboration-icon.png",
    content: {
      bold: "Limited matching: ",
      text: "Keyword searches miss eligible patients",
    },
  },
  {
    icon: "/images/Resources/no-connectivity-icon.png",
    content: {
      bold: "Inconsistent results: ",
      text: "Manual screening is prone to errors",
    },
  },
  {
    icon: "/images/Resources/referral-cost-flow-icon.png",
    content: {
      bold: "No referral network: ",
      text: "Sites cannot share patients efficiently",
    },
  },
  {
    icon: "/images/Resources/warning-dashboard-icon.png",
    content: {
      bold: "Opaque selection: ",
      text: "Difficult to justify patient eligibility",
    },
  },
  {
    icon: "/images/Resources/rising-costs-icon.png",
    content: {
      bold: "High costs: ",
      text: "Competing tools charge $20K+ for minimal ROI.",
    },
  },
];

const kitsaAiScreeningFeatures = [
  {
    title: "AI Patient Screening:",
    desc: "Evaluates 50+ criteria instantly",
  },
  {
    title: "Explainable AI:",
    desc: "Shows why each patient was matched",
  },
  {
    title: "Data Traceability:",
    desc: "Provides audit-ready patient data access",
  },
  {
    title: "Seamless Referrals:",
    desc: "Securely share patients across sites",
  },
  {
    title: "One-Click Setup:",
    desc: "Deploy without technical coding skills",
  },
];

const Overview = () => {
  const router = useRouter();
  const [hoveredChallengeCardIndex, setHoveredChallengeCardIndex] = useState<number | null>(null);
  const [hoveredLimitationCardIndex, setHoveredLimitationCardIndex] = useState<number | null>(null);

  return (
    <>
      <section id="clinical-trial-featured-blogs" className="py-8 bg-white">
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
            {featuredClinicalTrialBlogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredClinicalTrialBlogs.map((post) => (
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

      <section id="patient-screening-challenges" className="py-8 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Major Hurdles in Patient Screening for Clinical Trials Sites
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {patientScreeningChallenges.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredChallengeCardIndex(index)}
                onMouseLeave={() => setHoveredChallengeCardIndex(null)}
                onTouchStart={() => setHoveredChallengeCardIndex(index)}
                onTouchEnd={() => setHoveredChallengeCardIndex(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredChallengeCardIndex === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredChallengeCardIndex === index
                      ? "shadow-lg transform scale-105 bg-white"
                      : "bg-white"
                    }`}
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
            ))}
          </div>
        </div>
      </section>

      <section id="traditional-clinical-trial-software-limitations" className="pb-4 pt-12 sm:py-16 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Traditional Clinical Trial Software Falls Short
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {traditionalSoftwareLimitations.map((item, index) => {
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

      <section id="clinical-trial-software-cta" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Boost trial outcomes with smarter clinical trial software.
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

      <section id="kitsa-ai-screening-features" className="sm:py-10 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto md:w-[80%] lg:w-[70%]">
              How Kitsa’s AI-Powered Clinical Trial Solutions Deliver Precision Screening
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2 max-w-[90%]">
              Kitsa leverages AI-powered clinical trial solutions to streamline patient screening with unmatched accuracy. Using advanced language, medical, and mathematical inferencing, Kitsa identifies the right patients quickly, reduces screening failures, and accelerates recruitment.
            </p>
          </div>
          <div
            className="
              grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5
              gap-8 md:gap-10 px-2 md:px-6
            "
          >
            {kitsaAiScreeningFeatures.map((feature, i) => (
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

export default Overview;
