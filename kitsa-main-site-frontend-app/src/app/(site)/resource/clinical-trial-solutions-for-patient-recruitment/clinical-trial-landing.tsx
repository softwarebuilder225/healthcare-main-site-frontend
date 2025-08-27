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
    question: "How is Kitsa different from other clinical trial solutions?",
    answer: "Most clinical trial solutions rely on keyword-based searches and limited patient matching. Kitsa stands apart with fine-tuned large language models, deep inferencing, and explainable AI—enabling highly accurate screening, even from unstructured data sources like PDFs or visit summaries."
  },
  {
    question: "Can smaller or rural sites benefit from Kitsa's clinical trial solutions?",
    answer: "Yes. Kitsa was designed to level the playing field for lesser-known clinical trial sites. Through its built-in marketplace, these sites gain visibility, connect with pharma sponsors, and expand their trial participation pipeline—all through a centralized clinical trial solution."
  },
  {
    question: "Is Kitsa's clinical trial software compatible with existing EHR systems?",
    answer: "Absolutely. Kitsa integrates seamlessly with EHR and practice management systems. It can extract and transform unstructured patient data into structured formats, making it accessible and useful for accurate screening and referrals."
  },
  {
    question: "How does Kitsa's clinical trial solution support compliance and data privacy?",
    answer: "Kitsa enables controlled, HIPAA-compliant data sharing between sites. The clinical trial software gives providers full control over what patient data is shared, ensuring compliance while unlocking secure referral pathways and audit-ready traceability."
  }
];

const ClinicalTrialLanding = () => {
  const router = useRouter();
  // For expertise cards
  const [hoveredTransformResultCard, setHoveredTransformResultCard] = useState<number | null>(null);
  // For FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-1-boost-patient-recruitment" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Boost Your Patient Recruitment by 30%
            </h2>
          </div>

          <div className="w-full md:w-auto flex justify-center mt-4">
            <Button
              title="Unlock efficiency with Kitsa!"
              variant="secondary"
              onClick={() => {
                router.push("/contact");
              }}
            />
          </div>
        </div>
      </section>

      <section id="sub-topics-1-site-management-shortcomings" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-start mb-4 md:mb-8 lg:max-w-[70%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Transform Results with Clinical Trial Software Built for Speed, Scale, and Accuracy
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

      <section id="sub-topics-1-client-highlight" className="py-8 bg-[#EDF6FE]">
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

      <section id="sub-topics-1-clinical-trial-revenue" className="py-8 bg-[#F6F6F6]">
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

      <section id="sub-topics-1-faq" className="py-8">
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