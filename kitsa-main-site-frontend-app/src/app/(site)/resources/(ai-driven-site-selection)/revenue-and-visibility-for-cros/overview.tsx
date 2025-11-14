"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";

const croFeaturedBlogs = [
  {
    id: 1,
    title: "The Future is now: AI innovations in the Pharmaceutical Industry",
    slug: "the-future-is-now-ai-innovations-in-the-pharmaceutical-industry",
    image: "/images/Blogs/future-is-ai-innovations-in-pharma.jpg",
  },
  {
    id: 2,
    title:
      "How to Reduce Patient Screening Failures by 80% Using Clinical Trial Management Software: A Step-by-Step Guide",
    slug: "how-to-reduce-patient-screening-failures-by-80-using-clinical-trial-management-software",
    image: "/images/Blogs/clinical-trial-management-software.jpeg",
  },
  {
    id: 3,
    title:
      "The Hidden Cost of Manual Screening in Clinical Trial Services and How to Solve It",
    slug: "hidden-cost-manual-screening-clinical-trial-services-how-to-solve-it",
    image: "/images/Blogs/hidden-cost-manual-screening-clinical-trial-services.jfif",
  },
];

const croReferralWorkflowGaps = [
  { imgSrc: "/images/Resources/resource-missing-icon.png", description: "No automated, secure data pipelines" },
  { imgSrc: "/images/Resources/doc-sync-icon.png", description: "Limited collaboration between sites" },
  { imgSrc: "/images/Resources/patient-enrollment.png", description: "No transparency into patient match logic" },
  { imgSrc: "/images/Resources/0/icon-1-1.png", description: "High operational overhead and IT costs" },
];

const legacySolutionLimitations = [
  {
    icon: "/images/Resources/screening-accuracy-icon.png",
    content: { bold: "Administrative delays ", text: "slow down matching and outreach" },
  },
  {
    icon: "/images/Resources/warning-dashboard-icon.png",
    content: { bold: "Regulatory limitations ", text: "restrict how data can be shared between sites" },
  },
  {
    icon: "/images/Resources/no-connectivity-icon.png",
    content: { bold: "Lack of interoperability ", text: "makes it difficult to access unstructured data" },
  },
  {
    icon: "/images/Resources/shapes-black-icon.png",
    content: { bold: "Limited diversity ", text: "when patients from underrepresented communities are left out" },
  },
  {
    icon: "/images/Resources/rising-costs-icon.png",
    content: { bold: "Revenue loss ", text: "when sites can’t accept patients they can’t see" },
  },
];

const kitsaReferralFeatures = [
  { title: "Secure Access Controls:", desc: "Sites decide what data is shared and with whom." },
  { title: "HIPAA-Compliant Sharing:", desc: "Every referral follows strict privacy protocols." },
  { title: "AI-Powered Patient Matching:", desc: "Rapidly identifies qualified patients between sites." },
  { title: "Explainable AI:", desc: "Shows exactly why patients are eligible for specific trials." },
  { title: "Seamless Integration:", desc: "Works with existing systems to minimize IT lift." },
];

const CroReferralsOverview = () => {
  const router = useRouter();

  const [hoveredGapCardIndex, setHoveredGapCardIndex] = useState<number | null>(null);
  const [hoveredLimitationIndex, setHoveredLimitationIndex] = useState<number | null>(null);

  return (
    <>
      <section id="cro-featured-blogs" className="py-8 bg-white">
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
            {croFeaturedBlogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {croFeaturedBlogs.map((post) => (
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

      <section id="legacy-solution-limitations" className="pb-4 pt-12 sm:py-16 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Existing Clinical Trial Solutions Fail Sites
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

      <section id="referral-workflow-gaps" className="py-8 bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto lg:max-w-[70%] px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Legacy Systems Fall Short
            </h2>
            <p className="text-base md:text-lg text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              Existing clinical trial solutions focus primarily on patient screening but neglect referral workflows.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 mx-auto w-full md:max-w-[80%] px-2 md:px-6">
            {croReferralWorkflowGaps.map((gap, index) => {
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
                    className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${
                      isHovered ? "shadow-lg transform scale-105 bg-white" : "bg-white"
                    }`}
                    style={{ transformOrigin: "50% 50% 0px" }}
                  >
                    <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                      <Image
                        src={gap.imgSrc}
                        alt="Referral gap icon"
                        width={48}
                        height={48}
                        className="object-contain w-12 h-12"
                      />
                    </div>
                    <p className="text-base text-gray-700 mt-auto">{gap.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="cro-referrals-cta" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Transform Patient Referrals with AI-Powered Clinical Trial Solutions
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

      <section id="kitsa-referral-features" className="sm:py-10 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="px-6 mb-4">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto md:w-[80%] lg:w-[70%]">
              How Kitsa’s Clinical Trial Recruitment Platform Accelerates Patient Referrals
            </h2>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2 max-w-[90%]">
              Kitsa reimagines patient referrals with a secure, AI-powered framework that accelerates clinical trial recruitment. Seamlessly integrated with existing EHR systems, it enables sites to share patient information safely and efficiently, without manual back-and-forth.
            </p>
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-gray-700 dark:text-white px-6 mb-4">Key Features:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 md:gap-10 px-2 md:px-6">
            {kitsaReferralFeatures.map((feature, i) => (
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

export default CroReferralsOverview;