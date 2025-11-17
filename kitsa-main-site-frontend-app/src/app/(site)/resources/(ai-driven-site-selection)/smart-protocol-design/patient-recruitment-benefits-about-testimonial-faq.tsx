"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { Icon } from "@iconify/react";

const patientRecruitmentBenefitCards = [
  { description: "Recruit diverse patients faster and accurately" },
  { description: "Reduce screening failures by up to 80%" },
  { description: "Save 4–6 weeks per trial cycle automatically" },
  { description: "Increase revenue by $1M–$4M through trials" },
  { description: "Ensure compliance and transparency to sponsors" },
];

const patientRecruitmentFaqItems = [
  {
    question: "How do clinical trial solutions improve patient recruitment?",
    answer:
      "Clinical trial solutions streamline patient identification and screening, enabling sites to recruit eligible participants faster and more efficiently while reducing administrative effort.",
  },
  {
    question: "Can clinical trial recruitment be made more diverse and compliant?",
    answer:
      "Yes. AI-powered clinical trial recruitment expands access to underrepresented populations, ensures HIPAA-compliant data handling, and maintains regulatory standards for all trials.",
  },
  {
    question: "How do patient recruitment tools accelerate trial timelines?",
    answer:
      "Patient recruitment tools automate matching, optimize referrals, and reduce screening failures, cutting weeks off trial cycles and improving overall efficiency.",
  },
  {
    question: "What features should a clinical trial solution include for best outcomes?",
    answer:
      "Effective clinical trial solutions offer AI-powered screening, diversity insights, compliant referrals, marketplace access to sponsors, and seamless integration with existing EHR systems.",
  },
  {
    question: "How can sites boost recruitment, improve diversity, and maintain compliance?",
    answer:
      "Comprehensive clinical trial solutions help sites recruit patients faster, reduce screening failures, and ensure representative participation. Platforms like Kitsa provide AI-driven matching, secure referrals, and actionable insights to maximize trial outcomes.",
  },
];


function PatientRecruitmentBenefitsAboutTestimonialFaq() {
  const router = useRouter();

  const [openPatientRecruitmentFaqIndex, setOpenPatientRecruitmentFaqIndex] = useState<number | null>(null);
  const [hoveredBenefitCardIndex, setHoveredBenefitCardIndex] = useState<number | null>(null);

  return (
    <>
      <section id="patient-recruitment-benefits" className="py-8 bg-white">
        <div className="mx-auto md:w-[90%] px-6">
          <div className="text-start mb-4 md:mb-8 px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">
              Top Advantages of Using Kitsa for Patient Recruitment
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
            {patientRecruitmentBenefitCards.map((card, index) => (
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
                  className={`relative rounded-xl p-5 h-full flex flex-col justify-center border border-[#133882] bg-white shadow-xl transition-all duration-300 ease-in-out ${hoveredBenefitCardIndex === index ? "shadow-md scale-[1.03]" : ""
                    }`}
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

      <section id="patient-recruitment-about" className="bg-[#133882] py-12">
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

      <section id="patient-recruitment-testimonial" className="py-8 bg-[#EDF6FE]">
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

      <section id="patient-recruitment-cta" className="py-8 bg-[#F6F6F6]">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white mx-auto w-full sm:max-w-[80%] md:max-w-[60%]">
              Achieve Compliance and Efficient Patient Enrollment Now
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

      <section id="patient-recruitment-faq" className="py-8">
        <div className="container mx-auto p-2">
          <div className="text-center mb-4 md:mb-8 mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white">FAQs</h2>
          </div>
          <div className="max-w-4xl mx-auto px-6">
            {patientRecruitmentFaqItems.map((faq, index) => (
              <div key={index} className="mb-4">
                <div
                  className="border-b border-gray-300 pb-4 cursor-pointer"
                  onClick={() =>
                    setOpenPatientRecruitmentFaqIndex(
                      openPatientRecruitmentFaqIndex === index ? null : index
                    )
                  }
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
                      {faq.question}
                    </h3>
                    <button
                      type="button"
                      aria-label={openPatientRecruitmentFaqIndex === index ? "Collapse FAQ" : "Expand FAQ"}
                      className="flex-shrink-0 ml-4 text-xl md:text-2xl text-website-100 font-light select-none"
                    >
                      {openPatientRecruitmentFaqIndex === index ? "-" : "+"}
                    </button>
                  </div>
                  {openPatientRecruitmentFaqIndex === index && (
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
}

export default PatientRecruitmentBenefitsAboutTestimonialFaq;