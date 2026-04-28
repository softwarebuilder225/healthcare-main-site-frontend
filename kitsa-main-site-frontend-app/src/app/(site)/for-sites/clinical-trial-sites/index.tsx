"use client";

import React from "react";

import SiteSearchBox from "@/components/ui/SiteSearchBox";

const ClinicalTrialSites = () => {
  return (
    <>
      <section className="main-section" id="site-management">
        <div className="container mx-auto px-8 md:px-16 flex flex-col items-center">
          <div className="text-center mb-14 w-full max-w-5xl pt-14">
            <h2 className="text-[40px] leading-[1.3] font-bold text-kitsa-navy dark:text-white hidden sm:block">
              Empowering Clinical Trial Sites
            </h2>
            <h3 className="text-[28px] leading-[1.3] font-semibold text-kitsa-navy dark:text-white block sm:hidden">
              Empowering Clinical Trial Sites
            </h3>
            <p className="text-base font-normal text-muted-foreground dark:text-gray/300 mt-4 hidden sm:block">
              <span>
                Kitsa enables healthcare providers of all sizes to integrate
                clinical trials into their standard of care. Through our{" "}
                <span className="text-red-600">marketplace</span> model, sites
                can showcase their capabilities, get discovered by sponsors, and
                be automatically matched to relevant trials based on experience.
                <br />
                <br />
                Our AI-powered tools connect to your EHR to pre-screen patients
                and help you consistently meet or exceed recruitment targets
                with minimal disruption to your workflow.
              </span>
            </p>
            <p className="text-sm font-normal text-muted-foreground dark:text-gray/300 mt-4 block sm:hidden">
              Kitsa enables healthcare providers of all sizes to seamlessly
              integrate clinical trials into their standard of care. Through our
              marketplace model, sites can easily share their capabilities and
              preferences with Pharma, and get automatically matched to relevant
              trials based on their experience. Our AI-powered patient discovery
              tools connect to your EHR, pre-screen eligible patients, and help
              you consistently meet or exceed recruitment targets — all with
              minimal disruption to your workflow.
            </p>

            <div className="flex justify-center mt-8">
              <SiteSearchBox />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ClinicalTrialSites;
