"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { Icon } from "@iconify/react";

const croBenefitCards = [
  { title: "Accelerate Recruitment:", desc: "Boost patient recruitment 30–40% through referrals" },
  { title: "Increase Revenue:", desc: "Access more trials and earn $1M–$4M annually" },
  { title: "Expand Diversity:", desc: "Reach underrepresented patient populations" },
  { title: "Build Sponsor Confidence:", desc: "Show speed, compliance, and scalability" },
  { title: "Save Time:", desc: "Cut 4–6 weeks of manual screening per trial" },
];

const croFaqItems = [
  {
    question: "What is clinical trial recruitment?",
    answer:
      "Clinical trial recruitment is the process of identifying and enrolling eligible participants into clinical studies to test new treatments or interventions.",
  },
  {
    question: "Why is patient referral important in clinical trial recruitment?",
    answer:
      "Patient referrals help sites access qualified participants quickly, improve trial diversity, and reduce delays. They expand the recruitment pool beyond a single site, making trials faster and more efficient.",
  },
  {
    question: "Why is secure data-sharing critical in patient recruitment?",
    answer:
      "Secure data-sharing ensures compliance with privacy regulations while enabling collaboration between multiple sites. This helps reduce errors and accelerates recruitment timelines.",
  },
  {
    question: "How can AI-powered clinical trial solutions help accelerate patient recruitment?",
    answer:
      " AI-powered clinical trial solutions can automate patient screening, match eligible participants to trials accurately, and optimize referral workflows. This reduces manual effort, lowers screening failures, and speeds up recruitment timelines across sites.",
  },
  {
    question: "How can sites start using advanced patient referral systems?",
    answer:
      "Modern solutions often offer quick integration with existing systems and guided onboarding, allowing teams to scale recruitment efficiently. Kitsa, for instance, provides one-click setup and secure referral tools to help sites start improving patient recruitment immediately.",
  },
];

const CroBenefitsAboutTestimonialFaq = () => {
  const router = useRouter();
  const [openFaqItemIndex, setOpenFaqItemIndex] = useState<number | null>(null);
  const [hoveredBenefitIndex, setHoveredBenefitIndex] = useState<number | null>(null);

  return (
    <>
      {/* Benefits cards section */}
      <section id="cro-benefits" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">
              Why Kitsa for Faster Clinical Trial Recruitment
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {croBenefitCards.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredBenefitIndex(index)}
                onMouseLeave={() => setHoveredBenefitIndex(null)}
                onTouchStart={() => setHoveredBenefitIndex(index)}
                onTouchEnd={() => setHoveredBenefitIndex(null)}
                className={`relative h-full transition-all duration-300 ease-in-out ${hoveredBenefitIndex === index ? "z-10" : ""}`}
              >
                <div
                  className={`relative rounded-2xl p-5 h-full min-h-[150px] flex flex-col justify-start border border-[#D5E2F5] bg-white shadow-sm transition-all duration-300 ease-in-out
                    ${hoveredBenefitIndex === index ? "shadow-md -translate-y-0.5 border-[#0B6EF3]" : "hover:shadow-md hover:-translate-y-0.5 hover:border-[#0B6EF3]"}`}
                >
                  {/* Corner number tab */}
                  <span
                    className="absolute -top-px right-0 bg-[#0B6EF3] text-white text-xs md:text-sm font-semibold px-3 py-1 rounded-bl-xl rounded-tr-xl shadow-sm"
                    aria-label={`Benefit ${index + 1}`}
                  >
                    {index + 1}
                  </span>

                  <h4 className="text-website-100 text-base md:text-lg font-semibold leading-snug">
                    {card.title}
                  </h4>
                  <p className="mt-1 text-sm md:text-base text-gray-700 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About section */}
      <section id="cro-about" className="bg-[#133882] py-12">
        <div className="mx-auto md:w-[80%] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">About Us</h2>
                <p className="text-sm md:text-base text-white max-w-[80%]">
                  Kitsa is an AI-powered clinical trial solutions platform and marketplace for clinical research
                  organizations, hospitals, and independent research sites. We help sites increase revenue, gain
                  visibility with Pharma sponsors, reduce administrative costs, and recruit patients faster
                  through AI-based matching, explainable insights, and secure referral networks.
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
      <section id="cro-testimonial" className="py-8 bg-[#EDF6FE]">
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

      {/* Revenue CTA */}
      <section id="cro-revenue-cta" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white mx-auto w-full sm:max-w-[80%] md:max-w-[60%]">
              Increase clinical trial participation efficiently with secure patient referrals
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
      <section id="cro-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">FAQs</h2>
          </div>
          <div className="max-w-4xl mx-auto px-6">
            {croFaqItems.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() => setOpenFaqItemIndex(openFaqItemIndex === index ? null : index)}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <button
                      type="button"
                      aria-label={openFaqItemIndex === index ? "Collapse FAQ" : "Expand FAQ"}
                      className="flex-shrink-0 ml-4 text-xl md:text-2xl text-website-100 font-light select-none"
                    >
                      {openFaqItemIndex === index ? "-" : "+"}
                    </button>
                  </div>
                  {openFaqItemIndex === index && (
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

export default CroBenefitsAboutTestimonialFaq;