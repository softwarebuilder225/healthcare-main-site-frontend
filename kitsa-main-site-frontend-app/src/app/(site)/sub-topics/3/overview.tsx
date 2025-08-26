"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";

const blogs = [
  {
    id: 1,
    title: "How AI is Revolutionizing Patient Recruitment in Clinical Trials",
    slug: "how-AI-is-revolutionizing-patient-recruitment-in-clinical-trials",
    image: "/images/SeoPillar/blog-1.png",
  },
  {
    id: 2,
    title: "Optimizing Clinical Trial Budget Management: Key Strategies",
    slug: "optimizing-clinical-trial-budget-management-key-strategies",
    image: "/images/SeoPillar/blog-2.png",
  },
  {
    id: 3,
    title: "Step-by-Step Guide to Becoming a Principal Investigator in Clinical Trials",
    slug: "step-by-step-guide-to-becoming-a-principal-investigator-in-clinical-trials",
    image: "/images/SeoPillar/blog-3.png",
  },
];

const trialScreeningFailures = [
  {
    index: "1",
    title: "Screening relies on 4–5 broad criteria instead of 50+",
  },
  {
    index: "2",
    title: "Manual reviews create fatigue and inconsistency",
  },
  {
    index: "3",
    title: "Unstructured data (PDFs, notes) gets ignored",
  },
  {
    index: "4",
    title: "No referral networks = eligible patients missed",
  },
  {
    index: "5",
    title: "No traceability or audit trail for selection decisions",
  },
];

const legacySystemLimitations = [
  {
    icon: "/images/SubTopics/3/icon-2-1.png",
    content: "Use keyword-only filters with no true context",
  },
  {
    icon: "/images/SubTopics/3/icon-2-2.png",
    content: "Can’t handle complex patient data from EHRs or scanned docs",
  },
  {
    icon: "/images/SubTopics/3/icon-2-3.png",
    content: "Provide no inferencing, explainability, or traceability",
  },
  {
    icon: "/images/SubTopics/3/icon-2-4.png",
    content: "Don’t integrate seamlessly with site workflows",
  },
  {
    icon: "/images/SubTopics/3/icon-2-5.png",
    content: "Require high setup fees and a long onboarding",
  },
  {
    icon: "/images/SubTopics/3/icon-2-6.png",
    content: "Offer no support for trial diversity or referrals",
  },
];

const solutions = [
  "Advanced inferencing (language, medical, and math-based)",
  "Explainable AI: Know why each patient was selected",
  "Full traceability to patient vitals, medications, and visit summaries",
  "Converts unstructured data into actionable insights",
  "Compliant patient referral sharing with your current EHR",
  "Built-in sponsor visibilitythrough Kitsa Marketplace",
  "EHR integration with one-click setup",
  "Designed to simplify clinical trial site management"
];

const SubTopics3Overview = () => {
  const router = useRouter();

  // For traditional limitation cards
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  // For clinical trial screening failure cards
  const [hoveredFailureIndex, setHoveredFailureIndex] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-3-featured-blogs" className="py-8">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Featured Blogs
            </h2>
            <p className="text-base md:text-lg text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              How clinical trial Software is helping trial sites evolve
            </p>
          </div>
          <div className="px-4">
            {blogs.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {blogs.map((post, index) => {
                    return (
                      <Link
                        href={`/blogs/${post.slug}`}
                        key={post.id}
                        className="block"
                      >
                        <div
                          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer h-full flex flex-col"
                          style={{ maxHeight: "400px" }}
                        >
                          {/* Image container with fixed height and consistent size */}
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

                          {/* Card content */}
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

      <section id="sub-topics-3-clinical-trial-screening-failures" className="bg-white py-12 flex justify-center">
        <div className="bg-[#EDF6FE] pt-12 rounded-[50px] w-full md:w-[90%]">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Why Most Clinical Trial Site Management Systems Fail at Screening
              </h2>
              <p className="text-center text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                High screening failure rates are rooted in flawed processes and outdated technology:
              </p>
            </div>

            {/* Trial Screening Failure Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
              {trialScreeningFailures.map((item, index) => {
                const isHighlighted = hoveredFailureIndex === index;

                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredFailureIndex(index)}
                    onMouseLeave={() => setHoveredFailureIndex(null)}
                    className={`
                      ${isHighlighted
                        ? "bg-blue-500 text-white"
                        : "text-gray-700 hover:bg-blue-500 hover:text-white"
                      }
                      ${index !== 0 && !isHighlighted
                        ? "lg:border-l lg:border-gray-600"
                        : ""
                      }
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
                    <div className="mb-3 sm:mb-4 flex">
                      <div
                        className={`
                        w-12 h-12 rounded-[10px] flex items-center justify-center font-semibold text-lg
                        ${isHighlighted
                            ? "bg-white text-website-100"
                            : "bg-website-100 text-white"
                          }
                        transition-colors duration-300 ease-in-out
                      `}
                      >
                        {item.index}
                      </div>
                    </div>
                    <p
                      className={`text-sm sm:text-body-lg font-normal leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-gray-700"
                        } transition-colors duration-300 ease-in-out`}
                    >
                      {item.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="py-2 bg-white">
        <div className="w-full md:w-auto flex justify-center mb-8">
          <Button
            title="Claim the site!"
            variant="secondary"
            onClick={() => {
              router.push("#");
            }}
          />
        </div>
      </div>

      <section id="sub-topics-3-legacy-system-limitations">
        <div className="relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Why Legacy Clinical Trial Solutions Can’t Keep Up
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Traditional clinical trial solutions and tools fall short because they:
              </p>
            </div>

            {/* Legacy System Limitations Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6 mb-8">
              {legacySystemLimitations.map((item, index) => {
                const isHighlighted = hoveredLimitationIndex === index;

                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredLimitationIndex(index)}
                    onMouseLeave={() => setHoveredLimitationIndex(null)}
                    className={`
                      ${isHighlighted
                        ? "bg-blue-500 text-white"
                        : "text-gray-700 hover:bg-blue-500 hover:text-white"
                      }
                      ${index !== 0 && index !== 3 && !isHighlighted
                        ? "lg:border-l lg:border-gray-200"
                        : ""
                      }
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
                    <div className="mb-3 sm:mb-4 flex">
                      <Image
                        src={item.icon}
                        alt={item.content}
                        width={64}
                        height={64}
                        className={`
                          transition-all duration-300 ease-in-out
                          ${isHighlighted ? "filter brightness-0 invert" : ""}
                        `}
                        style={{
                          transitionProperty: "filter",
                          transitionDuration: "300ms",
                          transitionTimingFunction: "ease-in-out",
                        }}
                      />
                    </div>
                    <p
                      className={`text-sm sm:text-body-lg font-normal leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-gray-700"
                        } transition-colors duration-300 ease-in-out`}
                    >
                      {item.content}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-3-kitsa-solution">
        <div className="bg-white relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Kitsa: The Clinical Trial Recruitment Software That Gets It Right the First Time
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Kitsa is not just a screening tool—it’s an AI-powered clinical trial solution purpose-built to help sites recruit the right patients faster and reduce costly screening errors.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 px-6">
              {solutions?.map((item, index) => (
                <div key={index} className="flex flex-col items-start space-y-3">
                  <div className="flex-shrink-0">
                    <Icon
                      icon="streamline-ultimate:check-square"
                      color="#3E3E3E"
                      width="24"
                      height="24"
                    />
                  </div>
                  <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-1-CallToAction-banner" className="bg-[#EDF6FE]">
        <div className="container mx-auto p-6">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Recruit faster, smarter, and more inclusively with Kitsa
              </h3>
            </div>
            <div className="w-full md:w-auto flex justify-center md:justify-end mt-4 md:mt-0">
              <Button
                title="Claim your site NOW!"
                variant="secondary"
                onClick={() => {
                  router.push("/for-sites");
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SubTopics3Overview;
