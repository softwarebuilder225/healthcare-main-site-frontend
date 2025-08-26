"use client";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import SeoPillarOverview from "./overview";
import ConnectEffortlesslyCTA from "./connect-effortlessly-cta";

const SeoPillarPage = () => {
  const router = useRouter();

  return (
    <>
      <section id="seo-pillar-title" className="bg-[#EDF6FE]">
        <div className="container mx-auto p-6 mt-10 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h2 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Unlock up to $4M in Annual Revenue with AI-Powered Clinical Trial Software & Marketplace
              </h2>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Simplify patient recruitment, minimize delays, and maximize trial site revenue with Kitsa’s clinical trial software and marketplace.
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
          <h2 className="text-xl text-center md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h2>
        </div>
      </section>
      <section id="seo-pillar-title-footer">
        <div className="container mx-auto p-2">
          <div
            className="text-center bg-white rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1),0_4px_16px_-4px_rgba(0,0,0,0.1)] overflow-hidden p-4"
          >
            <h2 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
              Are you losing revenue due to a broken clinical trial site management?
            </h2>
            <p className="text-sm md:text-base text-center text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto max-w-[70%]">
              Manual patient screening drains trial site revenue, wears out your team, and delays the process.
              Kitsa’s clinical trial software and marketplace is built to improve accuracy in patient screening, accelerating enrollment, and ensuring profitability.
            </p>
          </div>
        </div>
      </section>

      <SeoPillarOverview />
      <ConnectEffortlesslyCTA />
    </>
  );
};

export default SeoPillarPage;
