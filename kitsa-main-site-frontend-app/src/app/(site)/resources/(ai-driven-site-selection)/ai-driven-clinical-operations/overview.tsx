"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";

const featuredBlogs = [
  {
    id: 1,
    title: "How AI is Revolutionizing Patient Recruitment in Clinical Trials",
    slug: "how-ai-is-revolutionizing-patient-recruitment-in-clinical-trials",
    image: "/images/Blogs/how-ai-is-revolutionizing-patient-recruitment-in-ct.jpg",
  },
  {
    id: 2,
    title: "7 Questions to Ask Before Choosing an AI Patient Screening Solution for Clinical Trial Recruitment",
    slug: "7-questions-to-ask-before-choosing-ai-patient-screening-solution-for-clinical-trial-recruitment",
    image: "/images/Blogs/ai-patient-screening-questions.jfif",
  },
  {
    id: 3,
    title: "Unlock the Power of Clinical Trials: Transforming Your Practice for Better Outcomes",
    slug: "unlock-the-power-of-clinical-trials-transforming-your-practice-for-better-outcomes",
    image: "/images/Blogs/unlock-the-power-of-clinical-trials-for-better-outcomes.jpg",
  },
];

// Renamed: sitesCards -> recruitmentChallenges
const recruitmentChallenges = [
  {
    imgSrc: "/images/Resources/patient-enrollment.png",
    description:
      "Manual screening delays trials by 5–10 weeks",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-1.png",
    description:
      "High screening failures drain time and budget",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-2.png",
    description:
      "No seamless patient referrals between sites",
  },
  {
    imgSrc: "/images/Resources/0/icon-1-3.png",
    description: "Low sponsor visibility limits trial opportunities",
  },
  {
    imgSrc: "/images/Resources/shapes-icon.png",
    description: "Process gaps reduce trial diversity and reach",
  },
];

const legacySolutionLimitations = [
  {
    icon: "/images/Resources/collaboration-icon.png",
    content: {
      bold: "Limited patient matching: ",
      text: "Keyword searches miss eligible patients"
    },
  },
  {
    icon: "/images/Resources/no-connectivity-icon.png",
    content: {
      bold: "Inconsistent results: ",
      text: "Manual screening is error-prone."
    },
  },
  {
    icon: "/images/Resources/referral-cost-flow-icon.png",
    content: {
      bold: "No referral network: ",
      text: "Sites cannot efficiently share patients."
    },
  },
  {
    icon: "/images/Resources/warning-dashboard-icon.png",
    content: {
      bold: "Opaque selection: ",
      text: "Sites cannot explain why patients were chosen."
    },
  },
  {
    icon: "/images/Resources/rising-costs-icon.png",
    content: {
      bold: "High costs: ",
      text: "Competing tools charge $20K+ for minimal ROI."
    },
  },
];

const kitsaCtmsFeatures = [
  {
    title: "AI Patient Screening:",
    desc: "Evaluates 50+ criteria instantly",
  },
  {
    title: "Explainable AI:",
    desc: "Shows why each patient was matched.",
  },
  {
    title: "Seamless Referrals:",
    desc: "Secure, compliant patient sharing.",
  },
  {
    title: "Marketplace Access:",
    desc: "Connects sites with pharma sponsors.",
  },
  {
    title: "One-Click Setup:",
    desc: "Deploy instantly, no coding needed.",
  },
];

const Overview = () => {
  const router = useRouter();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  return (
    <>
      <section id="seo-pillar-featured-blogs-clinical-trials" className="py-8 bg-white">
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
            {featuredBlogs.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {featuredBlogs.map((post) => {
                    return (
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
                                className="transition-opacity duration-500 object-none w-full h-full"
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
                    );
                  })}
                </div>
              </>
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

      <section id="seo-pillar-patient-recruitment-challenges" className="py-8 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Key Challenges Holding Back Faster Patient Recruitment in Clinical Trials
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {recruitmentChallenges.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredCard === index
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                    }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                    <Image
                      src={card.imgSrc}
                      alt="Site Icon"
                      width={48}
                      height={48}
                      className="object-contain w-12 h-12"
                    />
                  </div>
                  <p className="text-base text-gray-700 mt-auto">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="seo-pillar-traditional-solution-limitations" className="pb-4 pt-12 sm:py-16 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Traditional Clinical Trial Solutions Fail to Deliver
            </h2>
          </div>

          {/* Traditional Limitation Cards */}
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
                      style={{
                        transitionProperty: "filter",
                        transitionDuration: "300ms",
                        transitionTimingFunction: "ease-in-out",
                      }}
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

      <section id="seo-pillar-recruitment-cta" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Streamline Recruitment & Boost Trial Outcomes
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

      <section id="seo-pillar-kitsa-ctms-features" className="sm:py-10 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto md:w-[80%] lg:w-[70%]">
              How Kitsa’s AI-Powered Clinical Trial Management Software Speed Up Patient Recruitment
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2 max-w-[90%]">
              Kitsa works with your existing EHRs and systems to turn messy data into clear, useful insights, helping you find the right patients faster and run trials more efficiently.
            </p>
          </div>

          {/* Platform Features */}
          <div
            className="
              grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5
              gap-8 md:gap-10 px-2 md:px-6
            "
          >
            {kitsaCtmsFeatures.map((feature, i) => (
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
