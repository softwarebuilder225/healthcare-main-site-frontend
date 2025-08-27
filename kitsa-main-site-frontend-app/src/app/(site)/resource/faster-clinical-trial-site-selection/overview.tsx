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
    image: "/images/Resource/0/blog-1.png",
  },
  {
    id: 2,
    title: "Optimizing Clinical Trial Budget Management: Key Strategies",
    slug: "optimizing-clinical-trial-budget-management-key-strategies",
    image: "/images/Resource/0/blog-2.png",
  },
  {
    id: 3,
    title: "Step-by-Step Guide to Becoming a Principal Investigator in Clinical Trials",
    slug: "step-by-step-guide-to-becoming-a-principal-investigator-in-clinical-trials",
    image: "/images/Resource/0/blog-3.png",
  },
];

const siteSelectionBottlenecks = [
  {
    index: "1",
    title: "No centralized platform for discovering trial-ready sites",
  },
  {
    index: "2",
    title: "Lack of real-time performance data or pre-screening insights",
  },
  {
    index: "3",
    title: "Manual feasibility outreach and vetting",
  },
  {
    index: "4",
    title: "Trial sites are hard to compare across capabilities",
  },
  {
    index: "5",
    title: "Underrepresented, rural, or smaller sites remain invisible",
  },
  {
    index: "6",
    title: "Fragmented tools that don't support two-way collaboration",
  },
];

const traditionalCROLimitations = [
  {
    icon: "/images/Resource/4/icon-2-1.png",
    content: "Reliance on existing sponsor-site relationships only",
  },
  {
    icon: "/images/Resource/4/icon-2-2.png",
    content: "No dynamic performance data on site throughput or diversity",
  },
  {
    icon: "/images/Resource/4/icon-2-3.png",
    content: "High overhead for site feasibility studies and document exchanges",
  },
  {
    icon: "/images/Resource/4/icon-2-4.png",
    content: "Little visibility into sites outside of major academic centers",
  },
  {
    icon: "/images/Resource/4/icon-2-5.png",
    content: "Slow onboarding, duplicate outreach, and limited reach",
  },
];

const solutions = [
  {
    bold: "Built-in site marketplace: ",
    text: "Sponsors discover qualified, active trial sites in real time",
  },
  {
    bold: "Centralized performance metrics: ",
    text: "See past enrollment rates, screen failures, diversity stats",
  },
  {
    bold: "AI-supported site matching: ",
    text: "Identify ideal sites based on study protocol needs",
  },
  {
    bold: "Feasibility analysis tools: ",
    text: "Review data instantly, not manually",
  },
  {
    bold: "Enable outreach and onboarding ",
    text: "directly through the platform",
  },
  {
    bold: "Equal visibility ",
    text: "for rural, community, and non-branded sites",
  },
];

const Overview = () => {
  const router = useRouter();

  // For traditional limitation cards
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  // For clinical trial screening failure cards
  const [hoveredBottlenecksIndex, setHoveredBottlenecksIndex] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-4-featured-blogs" className="py-8">
        <div className="container mx-auto md:w-[80%] px-6">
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

      <section id="sub-topics-4-site-selection-bottlenecks" className="bg-white py-12 flex justify-center">
        <div className="bg-[#EDF6FE] pt-12 rounded-[50px] w-full md:w-[90%]">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                What's Slowing Down Clinical Trial Site Selection Today?
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                If you're still relying on spreadsheets, legacy vendors, or closed networks to identify sites, you're already behind.
              </p>
            </div>

            {/* Trial Screening Failure Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 px-6 mb-8">
              {siteSelectionBottlenecks.map((item, index) => {
                const isHighlighted = hoveredBottlenecksIndex === index;

                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredBottlenecksIndex(index)}
                    onMouseLeave={() => setHoveredBottlenecksIndex(null)}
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
            title="Get discovered on the map!"
            variant="secondary"
            onClick={() => {
              router.push("/s");
            }}
          />
        </div>
      </div>

      <section id="sub-topics-4-traditional-cro-limitations" className="pb-4 pt-12 sm:py-16">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            {/* Title */}
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Traditional Clinical Trial Services Can’t Solve It
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              Standard CRO-led approaches often fall short due to:
            </p>
          </div>

          {/* Legacy System Limitations Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {traditionalCROLimitations.map((item, index) => {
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
      </section>

      <section id="sub-topics-4-kitsa-solution" className="bg-white pb-4 pt-12 sm:py-16">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            {/* Title */}
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Kitsa: A Clinical Trial Solution That Simplifies Site Selection for Everyone
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              Kitsa makes clinical trial site selection fast, transparent, and data-driven for both sponsors and sites.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 px-6">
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
                <h5 className="text-base md:text-lg text-gray-700 leading-relaxed"><span className="text-website-100 font-medium">{item.bold}</span>{item.text}</h5>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sub-topics-4-CallToAction-banner" className="bg-[#EDF6FE]">
        <div className="container mx-auto md:w-[70%] p-6">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Discover how Kitsa helps trial sites get discovered!
              </h3>
            </div>
            <div className="w-full md:w-auto flex justify-center md:justify-end mt-4 md:mt-0">
              <Button
                title="Let's Talk"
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

export default Overview;
