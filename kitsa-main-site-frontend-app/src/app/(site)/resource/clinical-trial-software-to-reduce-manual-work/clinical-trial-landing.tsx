"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";

const performanceMetrics = [
  {
    title: "$1M-$4M",
    description:
      "in additional site revenue annually",
  },
  {
    title: "Up to 80%",
    description:
      "reduction in screening failures",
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

const faqData = [
  {
    question: "How can I reduce the time spent screening patients for clinical trials?",
    answer: "Manual patient screening often takes 1-2 hours per record. Kitsa's clinical trial recruitment software automates this process using AI, cutting that time dramatically and saving up to 6 weeks per trial."
  },
  {
    question: "How do I fix a high screening failure rate at my trial site?",
    answer: "Screening failures often stem from limited pre-screening criteria and human error. Kitsa's AI-based clinical trial recruitment software evaluates 50+ data points per patient to reduce failures by up to 80%."
  },
  {
    question: "How do I get more trial opportunities for my site?",
    answer: "Many high-performing sites go unnoticed simply because they lack brand recognition or connections with sponsors. Kitsa changes that by offering a built-in marketplace that connects trial sites with pharmaceutical sponsors actively looking for qualified partners. This visibility gives smaller and rural sites a real chance to compete for high-value trials, expanding their pipeline and revenue through a truly democratized clinical trial solution."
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
      <section id="sub-topics-2-hero" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Discover how top-performing trial sites are cutting inefficiencies by up to 6 weeks with Kitsa.
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Claim your site NOW!"
              variant="secondary"
              onClick={() => {
                router.push("/for-sites");
              }}
            />
          </div>
        </div>
      </section>

      <section id="sub-topics-2-metrics" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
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

      <section id="sub-topics-2-clinical-trial-revenue" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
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