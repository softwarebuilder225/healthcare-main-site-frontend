"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialRecruitmentCTA from "./clinical-trial-recruitment-cta";

function ClinicalTrialRecruitmentSolutionsPage() {
  const router = useRouter();

  return (
    <>
      <section id="seo-pillar-title" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Unlock Growth with AI-Powered Clinical Trial Recruitment Strategies and Services
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Simplify patient matching, accelerate enrollment, and maximize trial site revenue with Kitsa’s expert clinical trial recruitment strategies and solutions.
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
      <section id="seo-pillar-title-gift-card" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>
      <section id="seo-pillar-title-footer" className="bg-[#EDF6FE]">
        <div className="mx-auto md:w-[90%] p-2">
          <div
            className="text-center bg-white rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden p-4"
          >
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Are you losing revenue to inefficient processes?
            </h3>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Manual patient screening drains staff capacity, delays timelines, and leaves revenue on the table. These persistent clinical trial recruitment challenges slow trials and frustrate sponsors.
            </p>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Kitsa was designed to transform clinical trial recruitment with precision AI and a sponsor-ready marketplace—so sites recruit faster, scale smarter, and grow revenue.
            </p>
          </div>
        </div>
      </section>

      <Overview />
      <ClinicalTrialRecruitmentCTA />
    </>
  );
}

export default ClinicalTrialRecruitmentSolutionsPage;