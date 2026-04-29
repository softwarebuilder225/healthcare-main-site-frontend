"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const inclusiveRecruitmentOutcomes = [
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

const diversityInclusionFAQs = [
  {
    question: "Why is diversity and inclusion in clinical trials so critical?",
    answer:
      "Greater representation ensures trial results reflect real-world populations. Without strong diversity in clinical trials, sponsors risk limited data quality, regulatory pressure, and slower adoption.",
  },
  {
    question: "How does Kitsa help address barriers to inclusion?",
    answer:
      "Yes. Through the Kitsa Marketplace, even lesser-known sites gain visibility and can access community referrals, ensuring broader representation in clinical trial patient recruitment.",
  },
  {
    question: "What results can sites expect with Kitsa's AI-driven approach?",
    answer:
      "Most sites see stronger equity metrics, faster throughput, and significant revenue growth, all while delivering on sponsor demands for diversity and inclusion in clinical trials.",
  },
];

const DiversityOutcomesCTA = () => {
  const router = useRouter();
  // For FAQ accordion open/close state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  // For inclusive recruitment outcome cards hover state
  const [hoveredOutcomeIndex, setHoveredOutcomeIndex] = useState<number | null>(
    null
  );

  return (
    <>
      {/* CTA Section: Beat recruitment challenges */}
      <section
        id="seo-pillar-diversity-recruitment-cta"
        className="py-8 bg-[#EDF6FE]"
      >
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-kitsa-navy dark:text-white md:mx-0 mx-auto">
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

      {/* Inclusive Recruitment Outcomes Section */}
      <section
        id="seo-pillar-inclusive-recruitment-outcomes"
        className="pb-4 pt-12 sm:py-16 bg-card"
      >
        <div className="mx-auto md:w-[90%] px-6">
          <div className="mb-8 sm:mb-12 px-6">
            <h2 className="text-center text-2xl md:text-3xl font-bold text-kitsa-navy dark:text-white md:mx-0 mx-auto">
              Unlock up to 40% measurable impact of inclusive recruitment
            </h2>
            <p className="text-base md:text-lg text-center text-kitsa-navy dark:text-border mt-1 md:mt-2 mx-auto max-w-[70%]">
              Sites using Kitsa achieve both equity and efficiency:
            </p>
          </div>

          {/* Inclusive Recruitment Outcome Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">
            {inclusiveRecruitmentOutcomes.map((outcome, index) => {
              const isHighlighted = hoveredOutcomeIndex === index;

              return (
                <div
                  key={index}
                  onMouseEnter={() => setHoveredOutcomeIndex(index)}
                  onMouseLeave={() => setHoveredOutcomeIndex(null)}
                  className={`
                      ${isHighlighted
                      ? "bg-primary text-white"
                      : "text-foreground hover:bg-primary hover:text-white"
                    }
                      ${index !== 0 && !isHighlighted
                      ? "lg:border-l lg:border-foreground/40"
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
                          ? "bg-card text-kitsa-navy"
                          : "bg-kitsa-navy text-white"
                        }
                        transition-colors duration-300 ease-in-out
                      `}
                    >
                      {outcome.index}
                    </div>
                  </div>
                  <p
                    className={`text-sm sm:text-base font-normal leading-relaxed mt-auto ${isHighlighted ? "text-white" : "text-foreground"
                      } transition-colors duration-300 ease-in-out`}
                  >
                    {outcome.title}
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
              router.push("/l");
            }}
          />
        </div>
      </section>

      {/* Client Success Story Section */}
      <section
        id="seo-pillar-client-success-story"
        className="py-8 bg-[#EDF6FE]"
      >
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-kitsa-navy dark:text-white md:mx-0 mx-auto">
              Client Highlight: Clinical Research Philadelphia
            </h3>
            <p className="text-base md:text-lg text-kitsa-navy dark:text-border mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw an immediate revenue increase and dramatically cut screening failures."
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section: Increase revenue */}
      <section
        id="seo-pillar-clinical-trial-revenue-cta"
        className="py-8 bg-muted"
      >
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-kitsa-navy dark:text-white md:mx-0 mx-auto">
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

      {/* FAQ Accordion Section */}
      <section
        id="seo-pillar-diversity-inclusion-faq"
        className="py-8"
      >
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-kitsa-navy dark:text-white md:mx-0 mx-auto">
              FAQs:
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {diversityInclusionFAQs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-border pb-4 cursor-pointer"
                  onClick={() =>
                    setOpenFaqIndex(
                      openFaqIndex === index ? null : index
                    )
                  }
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-kitsa-navy pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <div className="flex-shrink-0 ml-4">
                      <span className="text-xl md:text-2xl text-kitsa-navy font-light">
                        {openFaqIndex === index ? "-" : "+"}
                      </span>
                    </div>
                  </div>
                  {openFaqIndex === index && (
                    <div className="mt-3 pt-3">
                      <p className="text-foreground text-sm md:text-base leading-relaxed">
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

export default DiversityOutcomesCTA;