"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialSolutionsBenefitsAndFAQ from "./clinical-trial-solutions-benefits-and-faq";

function PrecisionClinicalTrialSolutionsPage() {
  const router = useRouter();

  return (
    <>
      <section id="clinical-trial-solutions-hero" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Precision Clinical Trial Solutions: AI-Powered Patient Screening
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Identify the right patients faster, and increase recruitment by 30-40% with Kitsa’s AI-powered clinical trial solution.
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

      <section id="registration-offer-banner" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      <section id="screening-accuracy-importance" className="bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] p-2">
          <div className="text-center bg-white rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden p-4">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Precision Clinical Trial Solutions Matter for Screening Accuracy
            </h3>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Manual screening methods are slow, costly, and carry a high risk of errors. Sites may spend weeks reviewing records using conventional clinical trial management software, yet still face high screening failures and lost revenue. AI-powered clinical trial solutions enable faster, more accurate screening, reduce recruitment delays, and improve sponsor confidence, ensuring reliable trial outcomes.
            </p>
          </div>
        </div>
      </section>

      <Overview />
      <ClinicalTrialSolutionsBenefitsAndFAQ />
    </>
  );
}

export default PrecisionClinicalTrialSolutionsPage;