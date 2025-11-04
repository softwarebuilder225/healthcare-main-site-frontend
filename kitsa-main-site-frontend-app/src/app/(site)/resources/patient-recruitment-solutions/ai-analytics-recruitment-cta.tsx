"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";

const aiDrivenEnrollmentMetrics = [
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

const aiRecruitmentSolutionsFAQs = [
  {
    question: "Why are patient recruitment solutions important for clinical trials?",
    answer:
      "Patient recruitment solutions help clinical trial sites find and enroll qualified patients faster. They reduce manual effort, improve efficiency, and ensure trials meet sponsor diversity and enrollment requirements.",
  },
  {
    question: "How can clinical trial recruitment software improve enrollment?",
    answer:
      "Advanced clinical trial recruitment software automates patient screening across 50+ eligibility criteria, integrates seamlessly with EHRs, and supports referral-ready pipelines. This enables faster and more accurate clinical trial patient enrollment while reducing screening failures.",
  },
  {
    question: "How do sites ensure diversity in clinical trial patient enrollment?",
    answer:
      "Sites ensure diversity by using AI-powered patient recruitment solutions to identify qualified patients from underrepresented communities, reduce bias in manual screening, and expand referral networks, enabling more equitable and diverse clinical trial patient enrollment.",
  },
  {
    question: "How does Kitsa enhance clinical trial patient recruitment?",
    answer:
      "Kitsa combines AI inferencing, explainable AI, traceable data, and a marketplace of Pharma connections to accelerate enrollment, improve diversity, reduce screening failures, and boost site revenue.",
  },
];

const AIAnalyticsRecruitmentCTA = () => {
  const router = useRouter();
  // For AI-driven enrollment metric cards hover state
  const [hoveredMetricCard, setHoveredMetricCard] = useState<number | null>(null);
  // For FAQ accordion open/close state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  return (
    <>
      {/* CTA Section: Boost patient recruitment with AI */}
      <section id="seo-pillar-ai-recruitment-boost-cta" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Boost Your Patient Recruitment by 30%
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Schedule Your Demo!"
              variant="secondary"
              onClick={() =>
                window.open("https://meet.kitsa.com/prescreen-demo", "_blank")
              }
            />
          </div>
        </div>
      </section>

      {/* AI-Driven Enrollment Metrics Section */}
      <section id="seo-pillar-ai-enrollment-metrics" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Maximize Clinical Trial Patient Enrollment with AI-Driven Recruitment Solutions
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {aiDrivenEnrollmentMetrics.map((metric, index) => (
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
                    <h3 className="text-xl md:text-2xl text-website-100 font-bold">
                      {metric.title}
                    </h3>
                  </div>
                  <p className="text-base text-gray-700 mt-auto">
                    {metric.description}
                  </p>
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
              "Kitsa transformed our patient recruitment model. We saw an immediate
              $2.25M revenue increase and dramatically cut screening failures."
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

      {/* CTA Section: Drive diversity and revenue */}
      <section id="seo-pillar-diversity-revenue-cta" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Drive Diversity and Revenue in Clinical Trials, See Results Fast!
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
      <section id="seo-pillar-ai-recruitment-solutions-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              FAQs:
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {aiRecruitmentSolutionsFAQs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() =>
                    setOpenFaqIndex(
                      openFaqIndex === index ? null : index
                    )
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

export default AIAnalyticsRecruitmentCTA;