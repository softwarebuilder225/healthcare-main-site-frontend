"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";

const recruitmentOutcomeMetrics = [
  {
    title: "Up to $1M-$4M",
    description: "in additional site revenue annually",
  },
  {
    title: "Up to 80%",
    description: "reduction in screening failures",
  },
  {
    title: "30-40%",
    description: "more patients recruited per trial site",
  },
  {
    title: "4-6 weeks",
    description: "of manual effort saved per trial",
  },
  {
    title: "Up to 50%",
    description: "faster trial completion for Sponsors",
  },
];

const recruitmentChallengesFAQs = [
  {
    question: "What are the top barriers to recruitment today?",
    answer:
      "The most common clinical trial recruitment challenges include screening failures, small patient pools, manual workflows, lack of sponsor access, and limited resources. Together, they slow patient recruitment for clinical trials across nearly every site.",
  },
  {
    question: "How does Kitsa help sites overcome these barriers?",
    answer:
      "By applying AI-powered pre-screening and building referral-ready pipelines, Kitsa operationalizes efficient clinical trial recruitment strategies that reduce failures and expand access.",
  },
  {
    question: "Can smaller sites improve patient recruitment for clinical trials with Kitsa?",
    answer:
      "Yes. Through the Kitsa Marketplace, even community sites gain visibility with sponsors and referral opportunities, solving long-standing clinical trial recruitment challenges.",
  },
  {
    question: "What clinical trial recruitment strategies can improve enrollment success?",
    answer:
      "Effective clinical trial recruitment strategies go beyond manual outreach and siloed databases. Digital-first approaches, such as AI-powered pre-screening, referral-ready networks, and sponsor visibility, help sites identify qualified patients faster, reduce screening failures, and accelerate trial timelines.",
  },
];

const ClinicalTrialRecruitmentCTA = () => {
  const router = useRouter();
  // For recruitment outcome metric cards hover state
  const [hoveredMetricCard, setHoveredMetricCard] = useState<number | null>(null);
  // For FAQ accordion open/close state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  return (
    <>
      {/* CTA Section: Beat recruitment challenges */}
      <section id="seo-pillar-beat-recruitment-challenges-cta" className="py-8 bg-white">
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

      {/* Recruitment Outcome Metrics Section */}
      <section id="seo-pillar-recruitment-outcome-metrics" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Turn clinical trial recruitment challenges into measurable outcomes with Kitsa
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {recruitmentOutcomeMetrics.map((metric, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredMetricCard(index)}
                onMouseLeave={() => setHoveredMetricCard(null)}
                onTouchStart={() => setHoveredMetricCard(index)}
                onTouchEnd={() => setHoveredMetricCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredMetricCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-website-100 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredMetricCard === index
                      ? "shadow-lg transform scale-105 bg-white"
                      : "bg-white"
                    }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4">
                    <h3 className="text-xl md:text-2xl text-website-100 font-bold">{metric.title}</h3>
                  </div>
                  <p className="text-base text-gray-700 mt-auto">{metric.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Success Story with Rating Section */}
      <section id="seo-pillar-client-success-story" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-2 md:mb-4 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Client Highlight: Clinical Research Philadelphia
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              Kitsa transformed our patient recruitment model. We saw an immediate revenue increase and dramatically cut screening failures."
            </p>
          </div>
          <div className="flex items-center justify-center">
            {Array(5)
              .fill(null)
              .map((_, index) => (
                <Icon
                  key={index}
                  icon="material-symbols:star-rounded"
                  color="#133882"
                  width="28"
                  height="28"
                />
              ))}
          </div>
        </div>
      </section>

      {/* CTA Section: Increase revenue */}
      <section id="seo-pillar-clinical-trial-revenue-cta" className="py-8 bg-[#F6F6F6]">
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
                router.push("/for-sponsors/kscribe");
              }}
            />
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="seo-pillar-recruitment-challenges-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              FAQs:
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {recruitmentChallengesFAQs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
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

export default ClinicalTrialRecruitmentCTA;