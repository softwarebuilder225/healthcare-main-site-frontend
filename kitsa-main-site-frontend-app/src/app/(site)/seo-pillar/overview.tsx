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

const sitesCards = [
  {
    imgSrc: "/images/SeoPillar/icon-1-1.png",
    description:
      "High failure rates add up to lost reimbursements",
  },
  {
    imgSrc: "/images/SeoPillar/icon-1-2.png",
    description:
      "No referral system leads to missed patient matches",
  },
  {
    imgSrc: "/images/SeoPillar/icon-1-3.png",
    description: "Limited sponsor visibility brings fewer trial opportunities",
  },
  {
    imgSrc: "/images/SeoPillar/icon-1-4.png",
    description: "Manual record reviews cause weeks of unbillable time",
  },
  {
    imgSrc: "/images/SeoPillar/icon-1-5.png",
    description: "Staff burnout reduces operational capacity & trial quality",
  },
];

const trialLimitations = [
  {
    icon: "/images/SeoPillar/icon-2-1.png",
    title: "Can’t evaluate beyond basic keyword search",
  },
  {
    icon: "/images/SeoPillar/icon-2-2.png",
    title: "Don’t support deep screening across 50+ criteria",
  },
  {
    icon: "/images/SeoPillar/icon-2-3.png",
    title: "Can’t process unstructured data like PDFs or visit notes",
  },
  {
    icon: "/images/SeoPillar/icon-2-4.png",
    title: "Provide no built-in access to Pharma sponsors",
  },
  {
    icon: "/images/SeoPillar/icon-2-5.png",
    title: "Require complex, expensive setup ($20K–$30K)",
  },
  {
    icon: "/images/SeoPillar/icon-2-6.png",
    title: "Offer no explainability or traceability for selection decisions",
  },
];

const SeoPillarOverview = () => {
  const router = useRouter();
  // For expertise cards
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // For limitation cards
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <>
      <section id="seo-pillar-featured-blogs" className="py-8">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Featured Blogs
            </h2>
            <p className="text-base md:text-lg text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Learn How Clinical Trial Software Helps Unlock New Revenue Channels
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

      <section id="seo-pillar-site-management-shortcomings" className="py-8">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[60%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Where do manual and outdated clinical trial site management infrastructures fall short?
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {sitesCards.map((card, index) => (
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
                  <p className="text-body text-gray-700 mt-auto">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Claim the site"
              variant="secondary"
              onClick={() => {
                router.push("#");
              }}
            />
          </div>
        </div>
      </section>

      <section id="seo-pillar-trial-limitation" className="py-8">
        <div className="bg-white relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Why do traditional clinical trial services fall short of maximizing your revenue?
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Outdated tools and processes fail to meet the demands of today’s clinical trial ecosystem:
              </p>
            </div>

            {/* Limitation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6 mb-8">
              {trialLimitations.map((item, index) => {
                const isHighlighted = hoveredIndex === index;

                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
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
                        alt={item.title}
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
                      {item.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="seo-pillar-kitsa-platform-features">
        <div className="relative pb-4 pt-12 sm:py-16">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Kitsa: The Clinical Trial Software and Marketplace Built for Revenue Growth
              </h2>
              <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Kitsa transforms your entire patient-matching model with AI-powered clinical trial software and connects your site with the right pharma companies
              </p>
            </div>
            <div className="px-6 space-y-4 md:space-y-6 lg:space-y-8">
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">AI-powered inferencing:</span> Evaluates patients using language, medicine, and mathematical models</h5>
              </div>
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">AI-powered inferencing:</span> Evaluates patients using language, medicine, and mathematical models</h5>
              </div>
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">Real-time data analysis:</span> Provides insights into patient eligibility and trial matching</h5>
              </div>
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">AI-powered inferencing:</span> Evaluates patients using language, medicine, and mathematical models</h5>
              </div>
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">Real-time data analysis:</span> Provides insights into patient eligibility and trial matching</h5>
              </div>
              <div className="flex items-center">
                <Icon
                  icon="streamline-ultimate:check-square"
                  color="#3E3E3E"
                  width="20"
                  height="20"
                />
                <h5 className="text-base md:text-lg text-gray-700 ml-8"><span className="text-website-100 font-medium">AI-powered inferencing:</span> Evaluates patients using language, medicine, and mathematical models</h5>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SeoPillarOverview;
