"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { Icon } from "@iconify/react";


const clinicalTrialSolutionFaqs = [
  {
    question: "What are clinical trial solutions used for?",
    answer:
      "Clinical trial software helps sites screen patients faster, organize trial data, and manage studies more efficiently. They reduce errors, save time, and ensure recruitment meets all regulations. For example, Kitsa is an AI-powered clinical trial management software that helps sites find the right patients, reduce screening failures, and speed up enrollment.",
  },
  {
    question: "How does AI improve patient screening accuracy?",
    answer:
      "AI analyzes patient records using advanced medical, language, and mathematical inferencing to match them to trial requirements. This reduces errors, saves weeks of manual work, and helps sites enroll patients faster.",
  },
  {
    question: "How can clinical trial management software help sites increase revenue?",
    answer:
      "AI-powered clinical trial management software, like Kitsa, helps sites recruit patients faster, reduce screening failures, and participate in more trials. By streamlining patient screening and improving operational efficiency, sites can generate $1M–$4M in additional annual revenue while maximizing trial opportunities.",
  },
  {
    question: "What is explainable AI in clinical trial solutions?",
    answer:
      "Explainable AI shows exactly why a patient is selected or excluded, helping sites stay compliant and confident during audits.",
  },
  {
    question: "How can sites start using AI for patient screening?",
    answer:
      "Modern clinical trial software for example Kitsa offers one-click setup, easy integration with existing records, and onboarding support, allowing sites to start recruiting patients faster.",
  },
];

const clinicalTrialSolutionBenefitCards = [
  {
    imgSrc: "/images/Resources/profile-review-icon.png",
    description: "Cut screening failures by 80% efficiently",
  },
  {
    imgSrc: "/images/Resources/talent-search-icon.png",
    description: "Recruit patients faster and more accurately",
  },
  {
    imgSrc: "/images/Resources/calendar-icon.png",
    description: "Save 4–6 weeks per trial cycle",
  },
  {
    imgSrc: "/images/Resources/team-wellness-icon.png",
    description: "Access new trials via Kitsa marketplace",
  },
  {
    imgSrc: "/images/Resources/mentorship-icon.png",
    description: "Improve trial diversity with inclusive screening",
  },
];

const ClinicalTrialSolutionsBenefitsAndFAQ = () => {
  const router = useRouter();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [hoveredBenefitCardIndex, setHoveredBenefitCardIndex] = useState<number | null>(null);

  return (
    <>
      {/* Benefits cards section */}
      <section id="clinical-trial-solution-benefits-cards" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">
              Benefits of Choosing Kitsa’s Clinical Trial Solution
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
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredBenefitCardIndex === index ? "z-10" : ""
                  }`}
              >
                <div
                  className={`border border-[#133882] rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredBenefitCardIndex === index
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                    }`}
                  style={{ transformOrigin: "50% 50% 0px" }}
                >
                  <div className="mb-4 w-12 h-12 rounded-[12.8px] flex-shrink-0">
                    <Image
                      src={card.imgSrc}
                      alt="Clinical trial solution benefit icon"
                      width={48}
                      height={48}
                      className="object-contain w-12 h-12"
                    />
                  </div>
                  <p className="text-base text-[#133882] mt-auto">{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About section */}
      <section id="clinical-trial-solution-about-platform" className="bg-[#133882] py-12">
        <div className="mx-auto md:w-[80%] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">About Us</h2>
                <p className="text-sm md:text-base text-white max-w-[80%]">
                  Kitsa is an AI-powered clinical trial solution and marketplace for hospitals, rural clinics, and
                  independent research sites. It cuts screening failures, accelerates recruitment, and increases revenue
                  through AI patient matching, explainable insights, and secure referral networks.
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
      <section id="clinical-trial-solution-testimonials" className="py-8 bg-[#EDF6FE]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-2 md:mb-4 mx-auto px-6">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white">
              Real Stories from Our Clients
            </h3>
            <p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
              "Kitsa transformed our patient recruitment model. We saw an immediate increase<br /> in revenue of $2.25M and
              quickly reduced our screening failures."
              <br />- Clinical Research Philadelphia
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
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">
              Achieve faster patient recruitment with precise clinical trial solutions.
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
      <section id="clinical-trial-solution-faqs" className="py-8">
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

export default ClinicalTrialSolutionsBenefitsAndFAQ;