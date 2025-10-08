"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import { FileText, ShieldCheck, CircleDollarSign } from "lucide-react";

const ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage = () => {
  const router = useRouter();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lineHeights, setLineHeights] = useState<number[]>([]);

  const expertiseCards = [
    {
      imgSrc: <FileText size={36} color={"#2563EB"} />,
      percentage: "90%",
      title: "Faster Protocol Development",
      description:
        "KScribe delivers the first draft by handling research and data aggregation, giving your writers month of head start",
    },
    {
      imgSrc: <ShieldCheck size={36} color={"#2563EB"} />,
      percentage: "100%",
      title: "Control",
      description:
        "Make it yours: use your templates, apply your best practices, and interactivity shape the protocol your way",
    },
    {
      imgSrc: <CircleDollarSign size={36} color={"#2563EB"} />,
      percentage: "60%",
      title: "Cost and Time Savings",
      description: "Deliver protocols faster, at lower cost, and with uncompromising quality",
    },
  ];

  const workflowSteps = [
    {
      number: 1,
      title: "Compile your Research",
      description: "With just a few key inputs, KScribe aggregates your research from public sources, subscriptions, internal reports, and reference protocols - all in one place.",
    },
    {
      number: 2,
      title: "Generate Protocol Sections",
      description: "Generate sections from a protocol summary, then let each team refine and validate their part with KScribe chat - ensuring accuracy and data traceability.",
    },
    {
      number: 3,
      title: "Integrated Secure Collaboration",
      description: "Writers and reviewers work seamlessly in defined workflows - editing, commenting, and tracking every version.",
    },
    {
      number: 4,
      title: "Approve and Finalize",
      description: "Reviewers finalize the protocol with approvals, ensuring completeness, and export it in their own protocol template.",
    },
  ];

  // Auto-cycle through steps
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, 3000); // Change step every 3 seconds

    return () => clearInterval(interval);
  }, [workflowSteps.length]);

  // Calculate line heights when refs change
  useEffect(() => {
    const calculateHeights = () => {
      const heights = stepRefs.current.map((current, index) => {
        if (index >= stepRefs.current.length - 1) return 0;

        const next = stepRefs.current[index + 1];
        if (!current || !next) return 22; // default height

        const currentRect = current.querySelector('div > div')?.getBoundingClientRect();
        const nextRect = next.querySelector('div > div')?.getBoundingClientRect();

        if (currentRect && nextRect) {
          return nextRect.top - currentRect.bottom;
        }
        return 22;
      });

      setLineHeights(heights);
    };

    calculateHeights();
    window.addEventListener('resize', calculateHeights);

    return () => window.removeEventListener('resize', calculateHeights);
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="bg-[#EDF6FE] py-8 sm:py-12 lg:py-16 mt-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[90%]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="space-y-4 sm:space-y-6">
              <Chip
                label="Protocol Designer"
                className="bg-blue-100 text-[#0057C2] px-3 py-1 rounded-full text-sm w-fit"
              />
              <div className="space-y-4 sm:space-y-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-website-100 leading-tight">
                  KScribe Delivers Near-Final
                  <br className="hidden md:inline" />
                  Protocols in Hours
                </h1>
                <Button
                  title="Request a Demo"
                  variant="secondary"
                  onClick={() => router.push("/contact-us")}
                />
              </div>
            </div>

            {/* Right Image */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md lg:max-w-none">
                <Image
                  src="/images/Sponsors/kscribe-hero.jpg"
                  alt="KScribe Protocol Designer"
                  width={600}
                  height={350}
                  className="rounded-2xl w-full h-auto"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-8 sm:py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Section Header */}
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-website-100 mb-4 sm:mb-6">
              Reimagine Protocol Development with KScribe
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-gray-700 leading-relaxed">
              KScribe delivers ready-to-review protocols within a fully compliant, ring-fenced environment. Your IP remains encrypted, confidential, and never exposed - ensuring agentic AI accelerates your work without compromising ownership or compliance.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
            {expertiseCards.map((card, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                onTouchStart={() => setHoveredCard(index)}
                onTouchEnd={() => setHoveredCard(null)}
                className={`
                  relative h-full transition-all duration-300 ease-in-out
                  ${hoveredCard === index ? "z-10" : ""}
                `}
              >
                <div
                  className={`
                    border border-gray-200 rounded-2xl p-4 sm:p-6 h-full flex flex-col
                    transition-all duration-300 ease-in-out bg-white
                    ${hoveredCard === index ? "shadow-lg transform scale-105" : "shadow-sm"}
                  `}
                >
                  <div className="flex items-start justify-between mb-4 sm:mb-6">
                    <div className="flex-1">
                      <h3 className="text-xl sm:text-2xl font-bold text-website-100 mb-2">
                        {card.percentage}
                      </h3>
                      <h4 className="text-sm sm:text-base font-semibold text-gray-700">
                        {card.title}
                      </h4>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 ml-4">
                      {card.imgSrc}
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div className="text-center">
            <Button
              title="Request a Demo"
              variant="secondary"
              onClick={() => router.push("/contact-us")}
            />
          </div>
        </div>
      </section>

      {/* Workflow Steps Section */}
      <section className="bg-[#EDF6FE] py-8 sm:py-12 lg:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[90%]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-website-100">
                Streamline your Protocol
                <br />
                Workflow in Four Steps
              </h2>
              <Button
                title="See the Process in Action"
                variant="secondary"
                onClick={() => router.push("/contact-us")}
              />
            </div>

            {/* Right Content - Steps */}
            <div className="relative">
              {workflowSteps.map((step, index) => (
                <div
                  key={step.number}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  onClick={() => setActiveStep(index)}
                  className={`
                    relative flex gap-2.5 sm:gap-3 cursor-pointer items-center
                    transition-all duration-500 ease-in-out
                    ${index <= activeStep ? 'opacity-100' : 'opacity-60'}
                    ${index < workflowSteps.length - 1 ? 'mb-2.5 sm:mb-3' : ''}
                  `}
                >
                  {/* Step Number */}
                  <div className="flex-shrink-0 relative z-10">
                    <div
                      className={`
                        w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center
                        text-white font-bold text-xs sm:text-sm
                        transition-all duration-500 ease-in-out
                        relative z-10 bg-[#1E90FF]
                        ${activeStep === index
                          ? 'scale-110 shadow-lg'
                          : 'scale-100'
                        }
                      `}
                    >
                      {step.number}
                    </div>

                    {/* Connecting Line */}
                    {index < workflowSteps.length - 1 && (
                      <div
                        className="absolute left-1/2 -translate-x-1/2 w-0.5 overflow-hidden z-0"
                        style={{
                          top: '100%',
                          height: `${lineHeights[index] || 22}px`
                        }}
                      >
                        {/* Background line (gray) */}
                        <div className="w-full h-full bg-[#E5E7EB]" />
                        {/* Animated line (blue) */}
                        <div
                          className="absolute top-0 left-0 w-full h-full bg-[#1E90FF] transition-transform duration-700 ease-in-out origin-top"
                          style={{
                            transform: index < activeStep ? 'scaleY(1)' : 'scaleY(0)'
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Step Content */}
                  <div
                    className={`
                      flex-1 bg-white rounded-lg p-2.5 sm:p-3
                      transition-all duration-500 ease-in-out
                      ${activeStep === index
                        ? 'shadow-lg transform translate-x-1'
                        : 'shadow-sm'
                      }
                    `}
                  >
                    <h3 className="text-xs sm:text-sm font-bold text-[#0057C2] mb-1">
                      {step.title}
                    </h3>
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 flex justify-center">
        <div className="bg-[#EDF6FE] pt-12 rounded-[50px] w-full md:w-[90%]">
          <div className="container mx-auto">
            <div className="mb-8 sm:mb-12 px-6">
              {/* Title */}
              <h2 className="text-center text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
                Why Choose Kitsa Protocol Designer for your Trials?
              </h2>
              <p className="text-center text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
                Kitsa Protocol Designer delivers ready-to-review protocols in hours, giving your team a competitive edge. It minimizes costly amendments by catching issues early, learning from past revisions, and benchmarking against competitor trials. Built on the latest research and data, every protocol is accurate.
              </p>
            </div>

            {/* Trial Screening Failure Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-6 mb-8">

            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage;