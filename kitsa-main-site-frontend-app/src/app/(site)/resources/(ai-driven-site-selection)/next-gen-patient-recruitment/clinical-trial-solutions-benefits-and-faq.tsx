"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { Icon } from "@iconify/react";

const clinicalTrialSolutionFaqs = [
  {
    question: "How can clinical research organizations increase revenue with AI?",
    answer:
      "AI-powered clinical trial solutions reduce screening failures, automate referrals, and connect sites with Pharma sponsors. For example, Kitsa uses a fine-tuned AI model to match patients precisely, provide explainable insights, and accelerate recruitment, helping sites earn $1M–$4M more annually while saving weeks of manual work.",
  },
  {
    question: "How can clinical research organizations improve trial visibility?",
    answer:
      "Clinical trial management software, like Kitsa, connects sites with Pharma sponsors and new trials automatically. This increases visibility, strengthens pipelines, and reduces the time spent on manual business development and networking.",
  },
  {
    question: "How do clinical trial solutions save time and reduce costs?",
    answer:
      "By automating patient screening, referrals, and trial discovery, clinical trial software can save 4–6 weeks per trial. This reduces operational costs and allows staff to focus on higher-value tasks like patient engagement.",
  },
  {
    question: "How quickly can organizations start using AI clinical trial management software?",
    answer:
      "Modern clinical trial software offers one-click deployment, easy integration with existing systems, and guided onboarding, enabling sites to start recruiting patients in days instead of weeks.",
  },
  {
    question: "Why are AI-powered clinical trial solutions important for organizations?",
    answer:
      "They help sites recruit patients faster, cut costs, and access more trials efficiently. Advanced AI-powered clinical trial management software ensures precise patient matching, reduces screening time, and makes recruitment scalable.",
  },
];

const clinicalTrialSolutionBenefitCards = [
  { description: "Earn $1M–$4M more annually" },
  { description: "Recruit patients faster with AI screening" },
  { description: "Save weeks of manual pre-screening effort" },
  { description: "Increase trial participation and site visibility" },
  { description: "Access new trials via Kitsa marketplace" },
];

const ClinicalTrialSolutionsBenefitsAndFaq = () => {
  const router = useRouter();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [hoveredBenefitCardIndex, setHoveredBenefitCardIndex] = useState<number | null>(null);

  return (
    <>
      {/* Benefits cards section */}
      <section id="clinical-trial-solution-benefits" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">
              Benefits for Clinical Research Organizations Using Kitsa
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {clinicalTrialSolutionBenefitCards.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredBenefitCardIndex(index)}
                onMouseLeave={() => setHoveredBenefitCardIndex(null)}
                onTouchStart={() => setHoveredBenefitCardIndex(index)}
                onTouchEnd={() => setHoveredBenefitCardIndex(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredBenefitCardIndex === index ? "z-10" : ""}`}
              >
                <div
                  className={`relative rounded-xl p-5 h-full flex flex-col justify-center border border-[#D5E2F5] bg-white shadow-sm transition-all duration-300 ease-in-out ${hoveredBenefitCardIndex === index ? "shadow-md scale-[1.03]" : ""}`}
                >
                  <span
                    className="absolute -top-px right-0 bg-[#0B6EF3] text-white text-sm font-semibold px-3 py-1 rounded-bl-lg rounded-tr-lg shadow-sm"
                    aria-label={`Benefit ${index + 1}`}
                  >
                    {index + 1}
                  </span>
                  <p className="text-sm md:text-base text-website-100 font-medium leading-snug text-center px-2">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About section */}
      <section id="clinical-trial-solution-about" className="bg-[#133882] py-12">
        <div className="mx-auto md:w-[80%] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">About Us</h2>
                <p className="text-sm md:text-base text-white max-w-[80%]">
                  Kitsa is an AI-powered clinical trial solutions platform and marketplace for clinical research organizations, hospitals, and independent research sites. We help sites increase revenue, gain visibility with Pharma sponsors, reduce administrative costs, and recruit patients faster through AI-based matching, explainable insights, and secure referral networks.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Image
                src="/images/Resources/about-us-hero.png"
                alt="Researchers collaborating in clinical trial environment"
                width={450}
                height={350}
                className="rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section id="clinical-trial-solution-testimonial" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-2 md:mb-4 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white">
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

      {/* Revenue CTA */}
      <section id="clinical-trial-solution-revenue-cta" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white mx-auto w-full sm:max-w-[80%] md:max-w-[60%]">
              Drive trial participation and revenue with advanced clinical trial management software.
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

      {/* FAQ */}
      <section id="clinical-trial-solution-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">FAQs</h2>
          </div>
          <div className="max-w-4xl mx-auto px-6">
            {clinicalTrialSolutionFaqs.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <button
                      type="button"
                      aria-label={openFaqIndex === index ? "Collapse FAQ" : "Expand FAQ"}
                      className="flex-shrink-0 ml-4 text-xl md:text-2xl text-website-100 font-light select-none"
                    >
                      {openFaqIndex === index ? "-" : "+"}
                    </button>
                  </div>
                  {openFaqIndex === index && (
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

export default ClinicalTrialSolutionsBenefitsAndFaq;