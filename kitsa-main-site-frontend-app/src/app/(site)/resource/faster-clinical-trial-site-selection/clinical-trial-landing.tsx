"use client";
import { useState } from "react";
import { Icon } from "@iconify/react";

const benetits = [
  {
    bold: "50% faster site selection ",
    text: "with centralized data and real-time discovery",
  },
  {
    bold: "Expanded access ",
    text: "to non-traditional, high-performing trial sites",
  },
  {
    bold: "Improved feasibility accuracy ",
    text: "through AI-assisted matching",
  },
  {
    bold: "Reduced administrative overhead ",
    text: "and vetting delays",
  },
  {
    bold: "Better diversity outcomes ",
    text: "through more inclusive site discovery",
  },
  {
    bold: "Streamlined onboarding ",
    text: "with fewer back-and-forth steps",
  },
];

const faqData = [
  {
    question: "What is the biggest barrier in clinical trial site selection today?",
    answer: "Most sponsors still rely on outdated lists or limited networks, which slows down identification, vetting, and onboarding. Kitsa streamlines this with real-time access to verified, high-performing trial sites."
  },
  {
    question: "How does Kitsa improve sponsor-site collaboration?",
    answer: "Kitsa offers two-way visibility: sponsors can discover and contact sites based on actual performance, and trial sites can showcase capabilities, availability, and past trial success, making clinical trial site selection more dynamic and data-informed."
  },
  {
    question: "Can Kitsa help identify diverse or underrepresented sites?",
    answer: "Yes. Kitsa's marketplace includes high-quality community clinics, rural hospitals, and non-branded sites often overlooked in traditional clinical trial services, helping sponsors expand reach and improve trial representation."
  },
  {
    question: "How does Kitsa reduce feasibility timelines?",
    answer: "With centralized metrics, eligibility insights, and AI-based site matching, Kitsa allows sponsors to review pre-screening logic and performance indicators immediately, cutting weeks from traditional feasibility outreach."
  },
  {
    question: "Is Kitsa a full clinical trial solution or just for site matching?",
    answer: "Kitsa is a complete clinical trial solution—supporting patient recruitment, screening, referral sharing, EHR integration, and site-sponsor coordination in one platform."
  },
];

const ClinicalTrialLanding = () => {
  // For FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <section id="sub-topics-4-benefits" className="py-8 bg-white">
        <div className="container mx-auto md:w-[90%] px-6">
          <div
            className="text-start mb-4 md:mb-8 lg:max-w-[70%] px-6"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Benefits for Sponsors and Sites
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6">
            {benetits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div className="text-left">
                  <span className="text-lg font-bold text-[#133882] leading-tight">
                    {benefit.bold}
                  </span>
                  <span className="text-lg text-gray-700 leading-tight">
                    {benefit.text}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sub-topics-4-client-highlight" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div
            className="text-center mb-2 md:mb-4 mx-auto px-6"
          >
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Real Stories from Our Clients
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa helped us discover and onboard sites we would’ve otherwise missed—<br /> cutting weeks from our startup timeline."
              <br />
              — Clinical Trial Operations Lead, Mid-Size Biotech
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

      <section id="sub-topics-4-faq" className="py-8">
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