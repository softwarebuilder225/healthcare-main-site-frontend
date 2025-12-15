"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import NextGenPatientRecruitmentOverview from "./overview";
import PrecisionScreeningBenefitsFAQ from "./clinical-trial-solutions-benefits-and-faq";

function NextGenPatientRecruitmentPage() {
  const router = useRouter();

  return (
    <>
      <section id="next-gen-patient-recruitment-hero" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Grow Revenue and Visibility with Smarter Clinical Trial Solutions
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Drive demand, reduce screening costs, and increase participation in
                new trials with Kitsa’s AI-powered clinical trial solutions.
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

      <section id="early-registration-offer-banner" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      <section id="cro-revenue-visibility-importance" className="bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] p-2">
          <div className="text-center bg-white rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden p-4">
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Why Revenue and Visibility Matter for Clinical Research Organizations
            </h3>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Clinical Research Organizations (CROs) often face high screening
              costs, limited trial participation, and low sponsor visibility.
              Standard processes and conventional clinical trial software slow
              recruitment and risk lost revenue. AI-powered clinical trial
              solutions streamline patient screening, accelerate enrollment, and
              connect sites with sponsors, boosting efficiency, revenue, and trial
              success.
            </p>
          </div>
        </div>
      </section>

      <NextGenPatientRecruitmentOverview />
      <PrecisionScreeningBenefitsFAQ />
    </>
  );
}

export default NextGenPatientRecruitmentPage;