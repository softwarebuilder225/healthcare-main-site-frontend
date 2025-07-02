"use client";

import CustomButton from "@/components/SharedComponent/CustomButton";

const PartnerWithKitsa = () => {
  return (
    <section
      className="relative mt-4 sm:mt-0"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(51,149,255,0.03), rgba(51,149,255,0.1))",
      }}
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center px-6">
          <h3 className="text-h3 font-semibold text-[#0057c2] dark:text-white mx-auto hidden sm:block">
            Partner with Kitsa for Smarter Clinical Trials
          </h3>
          <h4 className="text-h4 font-semibold text-[#0057c2] dark:text-white mx-auto block sm:hidden">
            Partner with Kitsa for Smarter Clinical Trials
          </h4>
          <p className="text-body-lg font-normal text-[#030405] dark:text-gray-300 mb-3 mt-4 hidden sm:block">
            Let’s redefine clinical trial success - together
          </p>
          <p className="text-base font-normal text-[#030405] dark:text-gray-300 mb-3 mt-4 block sm:hidden">
            Let’s redefine clinical trial success - together
          </p>
          <div className="flex justify-center mt-8">
            <CustomButton name="Contact Us to learn more" onClick={() => {}} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnerWithKitsa;
