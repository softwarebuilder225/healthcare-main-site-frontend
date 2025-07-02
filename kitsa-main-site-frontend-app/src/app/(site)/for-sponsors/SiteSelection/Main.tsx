"use client";

import CustomButton from "@/components/SharedComponent/CustomButton";

const SiteSelectionMain = () => {
  return (
    <section className="main-section" id="site-selection">
      <div className="container mx-auto px-4 flex flex-col items-center mt-10">
        <div className="text-center mb-10 w-full max-w-4xl">
          <h2 className="text-h2 font-bold text-[#030405] dark:text-white hidden sm:block">
            <span className="text-[#0057c2]">Site Selection -</span>{" "}
            Unparalleled Insights
          </h2>
          <h3 className="text-28 font-semibold text-[#030405] dark:text-white block sm:hidden">
            <span className="text-[#0057c2]">Site Selection -</span>{" "}
            Unparalleled Insights
          </h3>
          <p className="text-body-lg text-[#525866] dark:text-gray/300 mb-3 mt-5 mx-auto max-w-2xl hidden sm:block">
            Ensure Trial Success with Data-Driven Site Decisions
          </p>
          <p className="text-base font-normal text-[#525866] dark:text-gray/300 mb-3 mt-5 mx-auto max-w-2xl block sm:hidden">
            Ensure Trial Success with Data-Driven Site Decisions
          </p>
          <div className="flex justify-center mt-6">
            <CustomButton name="Contact Us" onClick={() => {}} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SiteSelectionMain;
