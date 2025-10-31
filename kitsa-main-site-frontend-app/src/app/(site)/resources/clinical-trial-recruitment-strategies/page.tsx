"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import TraditionalLimitationsCTA from "./digital-recruitment-benefits-cta";

function DigitalStrategiestoEPRPage() {
  const router = useRouter();

  return (
    <>
      <section id="seo-pillar-title" className="bg-[#EDF6FE]">
        <div className="mx-auto p-4 md:p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Unlock Growth with Smarter Clinical Trial Recruitment Strategies
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Simplify enrollment, overcome delays, and maximize trial site revenue with Kitsa’s digital-first clinical trial recruitment strategies and marketplace.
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
              Are outdated methods holding back enrollment?
            </h3>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Manual outreach and paper-based reviews leave sites struggling to fill trials. These inefficiencies wear out teams, slow timelines, and stall growth.
            </p>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Kitsa’s platform is designed to operationalize modern patient recruitment strategies in clinical trials, helping sites expand reach, improve accuracy, and understand exactly how to improve patient recruitment in clinical trials.
            </p>
          </div>
        </div>
      </section>

      <Overview />
      <TraditionalLimitationsCTA />
    </>
  );
}

export default DigitalStrategiestoEPRPage;