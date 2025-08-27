"use client";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialLanding from "./clinical-trial-landing";

const PatientScreeningFailures = () => {
  const screeningImpacts = [
    {
      icon: "/images/Resource/3/icon-1-1.png",
      text: "Sponsors lose $1,200 for every failed screen"
    },
    {
      icon: "/images/Resource/3/icon-1-2.png",
      text: "CRCs spend hours manually reviewing mismatched records"
    },
    {
      icon: "/images/Resource/3/icon-1-3.png",
      text: "Inaccurate screening delays enrollment and stifles growth"
    }
  ];

  return (
    <section className="bg-[#EDF6FE] py-12">
      <div className="container mx-auto md:w-[90%] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-website-100 mb-4">
                Why Patient Screening Failures Are Costing Clinical Trial Sites Millions
              </h2>
              <p className="text-sm md:text-base text-gray-700 font-medium">
                Every failed screen wastes time, drains staff, and reduces site revenue.
              </p>
            </div>

            {/* Impact Points */}
            <div className="space-y-4">
              {screeningImpacts.map((impact, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                    <Image
                      src={impact.icon}
                      alt="Impact icon"
                      width={42}
                      height={42}
                      className="object-contain"
                    />
                  </div>
                  <div className="border-b border-gray-300 w-full">
                    <p className="text-sm md:text-base text-gray-700 p-2 pb-4">
                      {impact.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Image */}
          <div className="flex justify-end">
            <Image
              src="/images/Resource/3/hero.png"
              alt="Clinical researchers working in laboratory"
              width={600}
              height={350}
              className="rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage = () => {
  const router = useRouter();

  return (
    <>
      <section id="sub-topics-3-title" className="bg-white">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Reduce Patient Screening Failures by 80% with Intuitive Clinical Trial Software
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Kitsa's intuitive clinical trial recruitment software helps sites screen with precision, reducing failure rates, accelerating enrollment and improving patient outcomes.
              </p>
            </div>
            <div className="w-full md:w-auto flex justify-center md:justify-end mt-4 md:mt-0">
              <Button
                title="Talk to Our Team Today"
                variant="secondary"
                onClick={() => {
                  router.push("/contact");
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="sub-topics-3-title-gift-card" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      {/* Patient Screening Failures Section */}
      <PatientScreeningFailures />
      <Overview />
      <ClinicalTrialLanding />
    </>
  );
};

export default ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage;