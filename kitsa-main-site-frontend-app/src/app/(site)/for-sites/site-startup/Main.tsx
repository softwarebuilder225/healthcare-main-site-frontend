"use client";

import Image from "next/image";

const ARKClinicalTrial = () => {
  return (
    <section className="main-section pt-4" id="ark-clinical-trials">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md flex justify-center mt-14">
        <div className="text-center mb-14 lg:max-w-80% px-6">
          <div className="w-auto flex justify-center mb-5">
            <Image
              src="/images/Sites/ark-logo.png"
              alt="ark-png"
              width={223}
              height={40}
              className="max-w-full object-contain"
            />
          </div>
          <h2 className="text-[40px] leading-[1.3] font-bold text-primary dark:text-white mx-auto hidden sm:block">
            <span className="text-[#0057c2]">Site Startup -</span> ARK Clinical
            Trials
          </h2>
          <h2 className="text-[28px] leading-[1.3] font-semibold text-primary dark:text-white mx-auto block sm:hidden">
            <span className="text-[#0057c2]">Site Startup -</span> ARK Clinical
            Trials
          </h2>
          <p className="text-lg font-normal text-[#2b303b] dark:text-gray/300 mb-3 mt-5 lg:max-w-70% mx-auto hidden sm:block">
            Lowering the barriers for community practices and research sites by
            seamlessly integrating clinical trials into clinical care.
          </p>
          <p className="text-base font-normal text-[#2b303b] dark:text-gray/300 mb-3 mt-5 lg:max-w-70% mx-auto block sm:hidden">
            Lowering the barriers for community practices and research sites by
            seamlessly integrating clinical trials into clinical care.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ARKClinicalTrial;
