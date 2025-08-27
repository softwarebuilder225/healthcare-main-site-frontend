"use client";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import Overview from "./overview";
import ClinicalTrialLanding from "./clinical-trial-landing";

const SiteSelectionDelaysCost = () => {
  const screeningImpacts = [
    {
      icon: "/images/Resource/4/icon-1-1.png",
      text: "Sponsors waste weeks vetting underperforming or unknown sites"
    },
    {
      icon: "/images/Resource/4/icon-1-2.png",
      text: "Smaller trial sites miss out due to lack of visibility"
    },
    {
      icon: "/images/Resource/4/icon-1-3.png",
      text: "Feasibility reviews are slow, manual, and hard to scale"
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
                Why Site Selection Delays Are a Hidden Cost in Clinical Trial Services
              </h2>
              <p className="text-sm md:text-base text-gray-700 font-medium">
                The longer it takes to find and onboard the right site, the more timelines stretch and budgets balloon. Unfortunately, clinical trial site selection is still driven by outdated networks, incomplete data, and lack of transparency.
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
            <div className="relative">
              <Image
                src="/images/Resource/4/hero.png"
                alt="Clinical researchers working in laboratory"
                width={600}
                height={350}
                className="rounded-2xl w-full"
              />
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-2 md:mt-4 mx-auto md:mx-0">The longer it takes to find and onboard the right site, the more timelines stretch and budgets balloon. Unfortunately, clinical trial site selection is still driven by outdated networks, incomplete data, and lack of transparency.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const FasterClinicalTrialSiteSelectionPage = () => {
  const router = useRouter();

  return (
    <>
      <section id="sub-topics-4-title" className="bg-white">
        <div className="mx-auto p-4 md:p-6 mt-12 md:mt-14">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-center px-0 md:px-6 gap-6 md:gap-0">
            <div className="w-full md:w-auto text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white mx-auto md:mx-0">
                Accelerate Clinical Trial Site Selection Timelines by 50% with Smarter Coordination
              </h3>
              <p className="text-sm md:text-base text-website-100 dark:text-gray-300 mt-1 md:mt-2 mx-auto md:mx-0">
                Kitsa helps streamline clinical trial site selection by connecting sponsors with high-performing trial sites.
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

      <section id="sub-topics-4-title-gift-card" className="bg-[#7FBCA2]">
        <div className="container mx-auto p-2">
          <h3 className="text-center text-xl md:text-2xl font-bold text-white mx-auto md:mx-0">
            The first 100 sites to register receive a $25 gift card.
          </h3>
        </div>
      </section>

      {/* Patient Screening Failures Section */}
      <SiteSelectionDelaysCost />
      <Overview />
      <ClinicalTrialLanding />
    </>
  );
};

export default FasterClinicalTrialSiteSelectionPage;