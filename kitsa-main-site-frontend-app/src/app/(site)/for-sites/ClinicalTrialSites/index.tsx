"use client";

import CustomButton from "@/components/SharedComponent/CustomButton";

const ClinicalTrialSites = () => {
  return (
    <section className="main-section" id="site-management">
      <div className="container mx-auto px-4 flex flex-col items-center mt-14">
        <div className="text-center mb-14 w-full max-w-5xl">
          <h2 className="text-h2 font-bold text-primary dark:text-white hidden sm:block">
            Empowering <span className="text-[#0057c2]">Clinical Trial</span>{" "}
            Sites
          </h2>
          <h3 className="text-28 font-semibold text-primary dark:text-white block sm:hidden">
            Empowering <span className="text-[#0057c2]">Clinical Trial</span>{" "}
            Sites
          </h3>
          <p className="text-body font-normal text-primary dark:text-gray/300 mt-4 hidden sm:block">
            Kitsa enables healthcare providers of all sizes to seamlessly
            integrate clinical trials into their standard of care. Through our
            marketplace model, sites can easily share their capabilities and
            preferences with Pharma, and get automatically matched to relevant
            trials based on their experience. Our AI-powered patient discovery
            tools connect to your EHR, pre-screen eligible patients, and help
            you consistently meet or exceed recruitment targets — all with
            minimal disruption to your workflow.
          </p>
          <p className="text-body-sm font-normal text-primary dark:text-gray/300 mt-4 block sm:hidden">
            Kitsa enables healthcare providers of all sizes to seamlessly
            integrate clinical trials into their standard of care. Through our
            marketplace model, sites can easily share their capabilities and
            preferences with Pharma, and get automatically matched to relevant
            trials based on their experience. Our AI-powered patient discovery
            tools connect to your EHR, pre-screen eligible patients, and help
            you consistently meet or exceed recruitment targets — all with
            minimal disruption to your workflow.
          </p>
          <div className="flex justify-center mt-6">
            <CustomButton name="Get Started" onClick={() => {}} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ClinicalTrialSites;
