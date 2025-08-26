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

const trialManagementChallenges = [
  {
    index: "1",
    title: "CRCs spend 1–2 hours per patient reviewing EHRs",
  },
  {
    index: "2",
    title: "Manual screening has 80% failure rate on average",
  },
  {
    index: "3",
    title: "Referral pathways are fragmented or nonexistent",
  },
  {
    index: "4",
    title: "Staff is overburdened, trial diversity suffers",
  },
  {
    index: "5",
    title: "Sites struggle to scale or meet sponsor expectations",
  },
];

const traditionalLimitations = [
  {
    icon: "/images/SubTopics/2/icon-2-1.png",
    content: {
      bold: "No automation",
      text: "-still driven by spreadsheets and PDFs"
    },
  },
  {
    icon: "/images/SubTopics/2/icon-2-2.png",
    content: {
      bold: "Limited screening logic",
      text: "-can’t evaluate beyond surface-level criteria"
    },
  },
  {
    icon: "/images/SubTopics/2/icon-2-3.png",
    content: {
      bold: "No AI inferencing",
      text: "—critical patient matches are missed"
    },
  },
  {
    icon: "/images/SubTopics/2/icon-2-4.png",
    content: {
      bold: "Zero referral ",
      text: "visibility across sites"
    },
  },
  {
    icon: "/images/SubTopics/2/icon-2-5.png",
    content: {
      bold: "Setup costs of $20K–$30K ",
      text: "with minimal impact"
    },
  },
  {
    icon: "/images/SubTopics/2/icon-2-6.png",
    content: {
      bold: "Lack of auditability ",
      text: "or traceability in screening"
    },
  },
];

const solutions = [
  {
    bold: "AI-powered screening: ",
    text: "that evaluates over 50 criteria in seconds",
  },
  {
    bold: "Language, medicine, and math-based inferencing ",
    text: "to find qualified patients faster",
  },
  {
    bold: "Explainable AI ",
    text: "with full traceability to patient records",
  },
  {
    bold: "HIPAA-compliant, controlled referrals ",
    text: "across trial sites",
  },
  {
    bold: "One-click integration ",
    text: "with your current EHR",
  },
  {
    bold: "Kitsa Marketplace: ",
    text: "gain visibility among leading pharma sponsors",
  },
];

const SubTopics2Overview = () => {
  const router = useRouter();

  // For traditional limitation cards
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  // For traditional challenge cards
  const [hoveredChallengeIndex, setHoveredChallengeIndex] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-2-featured-blogs" className="py-8">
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

      <section id="sub-topics-2-traditional-challenges">
        <div className="bg-white relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                What’s Slowing Down Clinical Trial Site Management and Patient Recruitment?
              </h2>
            </div>

            {/* Traditional Challenge Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
              {trialManagementChallenges.map((item, index) => {
                const isHighlighted = hoveredChallengeIndex === index;

                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredChallengeIndex(index)}
                    onMouseLeave={() => setHoveredChallengeIndex(null)}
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
            <div className="w-full md:w-auto flex justify-center mt-4">
              <Button
                title="Get expert consultation NOW!!"
                variant="secondary"
                onClick={() => {
                  router.push("#");
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-2-manual-enrollment-hurting">
        <div className="relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Why Traditional Approaches Fall Short
              </h2>
              <p className="text-center text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Most tools or processes still used in clinical trial site management rely on outdated methods.
              </p>
            </div>

            {/* Manual Traditional Limitation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6 mb-8">
              {traditionalLimitations.map((item, index) => {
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
                        alt={item.content.bold}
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
                    <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">{item.content.bold}</span>{item.content.text}</h5>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-2-kitsa-solution">
        <div className="bg-white relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Kitsa: The Clinical Trial Solution That Saves You 6 Weeks per Trial
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Kitsa is a comprehensive, AI-powered clinical trial solution that automates manual screening work, accelerates enrollment, and enhances visibility through its built-in site marketplace.
              </p>
            </div>
            <div className="px-6 space-y-4 md:space-y-6 lg:space-y-8">
              {solutions?.map((item, index) => (
                <div key={index} className="flex items-center">
                  <Icon
                    icon="streamline-ultimate:check-square"
                    color="#3E3E3E"
                    width="20"
                    height="20"
                  />
                  <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">{item.bold}</span>{item.text}</h5>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SubTopics2Overview;
