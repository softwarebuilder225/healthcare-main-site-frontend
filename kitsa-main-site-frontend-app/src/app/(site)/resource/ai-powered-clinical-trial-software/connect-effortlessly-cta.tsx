"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const sitesCards = [
  {
    title: "Up to $1M-$4M",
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
    question: "How does Kitsa's clinical trial software help trial sites increase revenue?",
    answer: "Kitsa automates patient screening and reduces failure rates by up to 80%, allowing trial sites to recruit more patients in less time. This efficiency can unlock $1M-$4M in additional annual revenue, making it one of the most impactful clinical trial software solutions available."
  },
  {
    question: "What makes Kitsa different from other clinical trial site management tools?",
    answer: "Unlike basic tools, Kitsa goes beyond keyword matching. Its AI uses advanced inferencing to analyze over 50 eligibility criteria and integrates seamlessly with EHRs. It's a complete clinical trial site management solution that improves throughput, traceability, and compliance."
  },
  {
    question: "Can small or rural trial sites also benefit from Kitsa's clinical trial services?",
    answer: "Yes. Kitsa's built-in marketplace helps smaller or lesser-known sites get discovered by sponsors. This levels the playing field and enables these sites to access more clinical trial services and revenue-generating opportunities."
  },
  {
    question: "What kind of results can I expect after adopting Kitsa?",
    answer: "Most sites see a 30-40% increase in patient recruitment, a dramatic drop in screening failures, and $2M+ in annual revenue gains. With Kitsa's intelligent clinical trial services, sites complete trials faster and increase profitability—without increasing overhead."
  }
];

const ConnectEffortlesslyCTA = () => {
  const router = useRouter();
  // For expertise cards
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  // For FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <section id="seo-pillar-site-management-shortcomings" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Connect Effortlessly with Pharma and Other Trial Sites.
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

      <section id="seo-pillar-site-management-shortcomings" className="py-8">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-start mb-4 md:mb-8 lg:max-w-[70%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Drive Bigger revenue and improve screening with Kitsa Marketplace and AI-powered clinical trial software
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
                  className={`border border-website-100 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredCard === index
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

      <section id="seo-pillar-client-highlight" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-center mb-4 md:mb-8 mx-auto px-6"
          >
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Client Highlight: Clinical Research Philadelphia
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw an immediate $2.25M revenue increase and dramatically cut screening failures."
            </p>
          </div>
        </div>
      </section>

      <section id="seo-pillar-clinical-trial-revenue" className="py-8 bg-[#F6F6F6]">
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

      <section id="seo-pillar-faq" className="py-8">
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

export default ConnectEffortlesslyCTA;