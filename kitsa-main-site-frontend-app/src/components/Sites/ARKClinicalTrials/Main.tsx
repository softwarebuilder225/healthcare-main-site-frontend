"use client";

import Image from "next/image";

const ARKClinicalTrial = () => {
  return (
    <>
      <section className="ark-main-section">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md flex justify-center mt-14">
          <div className="text-center mb-14 lg:max-w-60%">
            <div className="w-auto flex justify-center mb-5">
              <Image
                src="/images/Sites/ark-logo.png"
                alt="ark-png"
                width={231}
                height={41}
                className="max-w-full object-contain"
              />
            </div>
            <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white lg:max-w-60% mx-auto">
              <span style={{ color: "#aa182c" }}>ARK</span>{" "}
              <span className="text-primary">Clinical Trials</span>
            </h2>
            <p className="text-black dark:text-white text-base/8 font-normal mb-3 mt-5">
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
