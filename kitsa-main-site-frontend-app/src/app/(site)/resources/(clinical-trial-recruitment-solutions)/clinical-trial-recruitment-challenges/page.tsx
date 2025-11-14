"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialRecruitmentCTA from "./clinical-trial-recruitment-cta";

function Top5PatientRecruitmentChallengesPage() {
  const router = useRouter();

  return (
    <>
      <section id="seo-pillar-title" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Turn Clinical trial recruitment challenges into Opportunities with Smarter strategies
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Overcome clinical trial recruitment challenges by transforming delays into growth with Kitsa’s AI-powered screening and sponsor-ready marketplace.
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
      <section id="seo-pillar-title-footer">
        <div className="mx-auto md:w-[90%] p-2">
          <div
            className="text-center bg-white rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden p-4"
          >
            <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Is your clinical trial at risk before it even begins?
            </h3>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[80%]">
              Nearly 80% of studies miss enrollment deadlines, putting timelines, revenue, and sponsor relationships at risk. Clinical trial recruitment
            </p>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[80%]">
              challenges like manual workflows, siloed patient pools, and low sponsor visibility threaten the viability of even the most experienced sites.
            </p>
          </div>
        </div>
      </section>

      <Overview />
      <ClinicalTrialRecruitmentCTA />
    </>
  );
}

export default Top5PatientRecruitmentChallengesPage;