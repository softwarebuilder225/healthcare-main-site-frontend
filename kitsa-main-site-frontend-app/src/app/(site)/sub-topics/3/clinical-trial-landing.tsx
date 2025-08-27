"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";

const performanceMetrics = [
  {
    title: "$1M–$4M",
    description:
      "in additional site revenue annually",
  },
  {
    title: "Up to 80%",
    description:
      "reduction in screening failures",
  },
  {
    title: "30–40%",
    description: "more patients recruited per trial site",
  },
  {
    title: "4–6 weeks",
    description: "of manual effort saved per trial",
  },
  {
    title: "Up to 50%",
    description: "faster trial completion for Sponsors",
  },
];

const faqData = [
  {
    question: "How does Kitsa’s clinical trial recruitment software reduce screening failures?",
    answer: "Kitsa uses AI to evaluate over 50 screening criteria—including structured and unstructured data—matching patients accurately and explaining every decision. This reduces failures by up to 80%."
  },
  {
    question: "Why are manual screening methods no longer effective for trial sites?",
    answer: "Manual methods are slow, error-prone, and rely on limited criteria. Most clinical trial site management teams miss qualified patients simply because they can’t process data efficiently, especially in complex formats like PDFs or visit notes."
  },
  {
    question: "Can this clinical trial solution improve trial diversity?",
    answer: "Yes. By surfacing qualified patients from underserved regions and zip codes, Kitsa enables sites to recruit more inclusively, meeting sponsor expectations around trial diversity."
  },
  {
    question: "How does Kitsa support multi-site clinical trial site management?",
    answer: "Kitsa allows compliant, controlled data sharing between trial sites, enabling secure referrals and collaboration across locations, without compromising privacy or compliance."
  },
  {
    question: "Is Kitsa a full clinical trial solution or just recruitment software?",
    answer: "Kitsa is a comprehensive clinical trial solution—combining AI-driven recruitment, referral management, EHR integration, and sponsor visibility into a single platform."
  },
];

const ClinicalTrialLanding = () => {
  const router = useRouter();
  // For expertise cards
  const [hoveredTransformResultCard, setHoveredTransformResultCard] = useState<number | null>(null);
  // For FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-2-metrics" className="py-8 bg-white">
        <div className="container mx-auto p-2">
          <div
            className="text-start mb-4 md:mb-8 lg:max-w-[70%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Drive Bigger revenue and improve screening with an AI-powered clinical trial recruitment software
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {performanceMetrics.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredTransformResultCard(index)}
                onMouseLeave={() => setHoveredTransformResultCard(null)}
                onTouchStart={() => setHoveredTransformResultCard(index)}
                onTouchEnd={() => setHoveredTransformResultCard(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredTransformResultCard === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-website-100 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredTransformResultCard === index
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                    }`}
                  style={{
                    transformOrigin: "50% 50% 0px",
                  }}
                >
                  <div className="mb-4">
                    <h3 className="text-xl md:text-2xl text-website-100 font-bold">{card.title}</h3>
                  </div>
                  <p className="text-base text-gray-700 mt-auto">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sub-topics-2-client-highlight" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-2 md:mb-4 mx-auto px-6"
          >
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Real Stories from Our Clients
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw an immediate increase<br /> in revenue of $2.25M and quickly reduced our screening failures."
              <br />
              -Clinical Research Philadelphia
            </p>
          </div>
          <div className="flex items-center justify-center">
            {Array(5).fill(null).map((_, index) => (
              <Icon
                key={index} // Provide a unique key for each element
                icon="material-symbols:star-rounded"
                color="#133882"
                width="28"
                height="28"
              />
            ))}
          </div>
        </div>
      </section>

      <section id="sub-topics-2-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              FAQs:
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-6">
            {faqData.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <div className="flex-shrink-0 ml-4">
                      <span className="text-xl md:text-2xl text-website-100 font-light">
                        {openFaq === index ? '-' : '+'}
                      </span>
                    </div>
                  </div>
                  {openFaq === index && (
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

export default ClinicalTrialLanding;