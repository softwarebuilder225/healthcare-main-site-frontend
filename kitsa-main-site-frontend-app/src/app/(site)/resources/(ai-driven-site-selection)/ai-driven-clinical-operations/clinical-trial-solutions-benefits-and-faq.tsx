"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { Icon } from "@iconify/react";


const clinicalTrialSolutionsFAQs = [
  {
    question: "What is clinical trial solutions software used for?",
    answer:
      "Clinical trial solutions software automates patient enrollment, screening, and site operations. It improves efficiency, ensures regulatory compliance, and reduces manual errors.",
  },
  {
    question: "How does AI improve patient recruitment for clinical trials?",
    answer:
      "AI analyzes EHR data, matches patients against multiple eligibility criteria, and reduces screening failures—accelerating recruitment and supporting more diverse trial populations.",
  },
  {
    question: "How much revenue can clinical trial management software help generate?",
    answer:
      "Many sites report $1M–$4M additional annual revenue through reduced screening failures, faster patient enrollment, and more trials. Kitsa helps sites achieve these results with one-click setup, AI-powered patient screening, and access to the Kitsa Marketplace for pharma connections.",
  },
  {
    question: "What is explainable AI in clinical trial solutions?",
    answer:
      "Explainable AI shows why patients are matched or excluded, providing traceability and confidence for audits and regulatory compliance.",
  },
  {
    question: "How do I get started with Kitsa?",
    answer:
      "Kitsa offers one-click setup, seamless EHR integration, and full onboarding support to get your site recruiting faster.",
  },
];

const clinicalTrialSolutionsBenefitMetrics = [
  { title: "Up to $1M–$4M", description: "in additional site revenue annually" },
  { title: "Up to 80%", description: "reduction in screening failures" },
  { title: "30–40%", description: "more patients recruited per trial site" },
  { title: "4–6 weeks", description: "of manual effort saved per trial" },
  { title: "Up to 50%", description: "faster trial completion for sponsors" },
];

const ClinicalTrialSolutionsBenefitsFAQ = () => {
  const router = useRouter();
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);
  const [hoveredBenefitMetricCard, setHoveredBenefitMetricCard] = useState<number | null>(null);

  return (
    <>
      <section id="clinical-trial-solutions-benefits-metrics" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Benefits of Choosing Kitsa’s Clinical Trial Solutions
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {clinicalTrialSolutionsBenefitMetrics.map((metric, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredBenefitMetricCard(index)}
                onMouseLeave={() => setHoveredBenefitMetricCard(null)}
                onTouchStart={() => setHoveredBenefitMetricCard(index)}
                onTouchEnd={() => setHoveredBenefitMetricCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredBenefitMetricCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-website-100 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredBenefitMetricCard === index ? "shadow-lg transform scale-105 bg-white" : "bg-white"
                    }`}
                  style={{ transformOrigin: "50% 50% 0px" }}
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

      <section id="clinical-trial-solutions-about" className="bg-[#133882] py-12">
        <div className="mx-auto md:w-[80%] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">About Us</h2>
                <p className="text-sm md:text-base text-white max-w-[80%]">
                  Kitsa is an AI-powered clinical trial solutions platform and marketplace designed for hospitals, rural
                  clinics, and independent research sites. We help sites cut screening failures, recruit patients faster,
                  and increase revenue through AI-based patient matching, explainable insights, and secure referral networks.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Image
                src="/images/Resources/about-us-hero.png"
                alt="Clinical researchers working in laboratory"
                width={450}
                height={350}
                className="rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="clinical-trial-solutions-testimonial" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-2 md:mb-4 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Real Stories from Our Clients
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw immediate multi-<br />million-dollar revenue potential and dramatically cut screening failures."
              <br /><span className="font-bold">- Clinical Research Philadelphia</span>
            </p>
          </div>
          <div className="flex items-center justify-center" aria-hidden="true">
            {Array(5)
              .fill(null)
              .map((_, index) => (
                <Icon key={index} icon="material-symbols:star-rounded" color="#133882" width="28" height="28" />
              ))}
          </div>
        </div>
      </section>

      <section id="clinical-trial-solutions-revenue-cta" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Unlock Faster Trials with AI-Powered Clinical Trial Solutions Today
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Request a Demo"
              variant="secondary"
              onClick={() => {
                router.push("https://meet.kitsa.com/kscribe");
              }}
            />
          </div>
        </div>
      </section>

      <section id="clinical-trial-solutions-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">FAQs</h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {clinicalTrialSolutionsFAQs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() => setFaqOpenIndex(faqOpenIndex === index ? null : index)}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">{faq.question}</h3>
                    <button
                      type="button"
                      aria-label={faqOpenIndex === index ? "Collapse FAQ" : "Expand FAQ"}
                      className="flex-shrink-0 ml-4 text-xl md:text-2xl text-website-100 font-light select-none"
                    >
                      {faqOpenIndex === index ? "-" : "+"}
                    </button>
                  </div>
                  {faqOpenIndex === index && (
                    <div className="mt-3 pt-3">
                      <p className="text-gray-700 text-sm md:text-base leading-relaxed">{faq.answer}</p>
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

export default ClinicalTrialSolutionsBenefitsFAQ;