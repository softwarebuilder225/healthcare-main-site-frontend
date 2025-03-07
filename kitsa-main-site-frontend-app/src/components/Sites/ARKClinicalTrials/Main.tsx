"use client";

import Image from "next/image";

const ARKClinicalTrial = () => {
  return (
    <>
      <section className="ark-main-section pt-4">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md flex justify-center mt-14">
          <div className="text-center mb-14 lg:max-w-80% px-6">
            <div className="w-auto flex justify-center mb-5">
              <Image
                src="/images/Sites/ark-logo.png"
                alt="ark-png"
                width={231}
                height={41}
                className="max-w-full object-contain"
              />
            </div>
            <h2 className="text-4-5xl font-semibold text-black dark:text-white mx-auto hidden sm:block">
              <span className="text-primary">Site Startup:</span> ARK Clinical
              Trials
            </h2>
            <h2 className="text-2xl font-semibold text-black dark:text-white mx-auto block sm:hidden">
              <span className="text-primary">Site Startup:</span> ARK Clinical
              Trials
            </h2>
            <p className="text-black dark:text-white text-base sm:text-lg/8 font-normal mb-3 mt-5 lg:max-w-70% mx-auto">
              Lowering the barriers for community practices and research sites
              by seamlessly integrating clinical trials into clinical care.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default ARKClinicalTrial;
