"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const digitalRecruitmentBenefits = [
  {
    index: "1",
    title: "Up to $1M–$4M in additional site revenue annually",
  },
  {
    index: "2",
    title: "Up to 80% reduction in screening failures",
  },
  {
    index: "3",
    title: "30–40% more patients recruited per trial site",
  },
  {
    index: "4",
    title: "4–6 weeks of manual effort saved per trial",
  },
  {
    index: "5",
    title: "Up to 50% faster trial completion for sponsors",
  },
];

const digitalRecruitmentFAQs = [
  {
    question:
      "How do digital-first clinical trial recruitment strategies improve outcomes?",
    answer:
      "They reduce manual workloads, expand patient visibility, and increase accuracy. By adopting these methods, sites see faster and more reliable patient recruitment strategies in clinical trials that directly impact revenue.",
  },
  {
    question: "What makes Kitsa's approach different?",
    answer:
      "Unlike traditional vendors, Kitsa's AI applies advanced inferencing across 50+ criteria and explains each decision. This ensures traceability, compliance, and clear answers on how to improve patient recruitment in clinical trials.",
  },
  {
    question: "Can smaller sites benefit from digital recruitment?",
    answer:
      "Yes. The Kitsa Marketplace helps small and rural sites attract sponsor attention and build referral-ready pipelines, making modern patient recruitment strategies in clinical trials accessible to all.",
  },
];

const DigitalRecruitmentBenefitsCTA = () => {
  const router = useRouter();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [hoveredBenefitIndex, setHoveredBenefitIndex] = useState<number | null>(
    null
  );

  return (
    <>
      <section
        id="seo-pillar-recruitment-challenge-cta"
        className="py-8 bg-[#EDF6FE]"
      >
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Beat recruitment challenges with Kitsa!
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Get in Touch"
              variant="secondary"
              onClick={() => {
                router.push("/contact");
              }}
            />
          </div>
        </div>
      </section>

      <section
        id="sub-topics-1-traditional-limitations"
        className="pb-4 pt-12 sm:py-16 bg-white"
      >
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Drive measurable results with digital-first strategies
            </h2>
          </div>

          {/* Digital Recruitment Benefits Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {digitalRecruitmentBenefits.map((item, index) => {
              const isHighlighted = hoveredBenefitIndex === index;

              return (
                <div
                  key={index}
                  onMouseEnter={() => setHoveredBenefitIndex(index)}
                  onMouseLeave={() => setHoveredBenefitIndex(null)}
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
                    transitionProperty:
                      "background-color, color, box-shadow, border-radius, filter",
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
                    className={`text-sm sm:text-base font-normal leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-gray-700"
                      } transition-colors duration-300 ease-in-out`}
                  >
                    {item.title}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="w-full md:w-auto flex justify-center">
          <Button
            title="Claim your site NOW!"
            variant="secondary"
            onClick={() => {
              router.push("/contact");
            }}
          />
        </div>
      </section>

      <section id="seo-pillar-client-highlight" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Client Highlight: Clinical Research Philadelphia
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw an
              immediate $2.25M revenue increase and dramatically cut screening
              failures."
            </p>
          </div>
        </div>
      </section>

      <section id="seo-pillar-clinical-trial-revenue" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Increase Your Clinical Trial Revenue by Up to $4M!
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Get Started Now!"
              variant="secondary"
              onClick={() => {
                router.push("/contact");
              }}
            />
          </div>
        </div>
      </section>

      <section id="seo-pillar-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              FAQs:
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {digitalRecruitmentFAQs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() =>
                    setOpenFaqIndex(openFaqIndex === index ? null : index)
                  }
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <div className="flex-shrink-0 ml-4">
                      <span className="text-xl md:text-2xl text-website-100 font-light">
                        {openFaqIndex === index ? "-" : "+"}
                      </span>
                    </div>
                  </div>
                  {openFaqIndex === index && (
                    <div className="mt-3 pt-3">
                      <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default DigitalRecruitmentBenefitsCTA;