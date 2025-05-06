"use client";

import CustomButton from "@/components/SharedComponent/CustomButton";

const Finds = () => {
  return (
    <section
      className="main-section"
      id="find-best-site"
      style={{ backgroundColor: "#F8FAFF" }}
    >
      <div className="container mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          {/* Left side content - visible on medium and large screens */}
          <div className="flex flex-col justify-center hidden sm:flex">
            <h2 className="text-4xl font-bold text-primary dark:text-white leading-tight">
              Find the Best Sites, Reach New Patient Populations
            </h2>
            <p className="text-lg font-normal text-primary dark:text-gray-300 mt-4">
              Empower rural and community healthcare providers for predictable
              trial success. Kitsa helps sponsors identify the perfect sites for
              their clinical trials.
            </p>
            <div className="flex justify-start mt-6">
              <CustomButton name="Get Started" onClick={() => {}} />
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h4 className="text-2xl font-semibold text-high dark:text-white text-center leading-tight">
              Find the Best Sites, Reach New Patient Populations
            </h4>
            <p className="text-base font-normal text-low dark:text-gray-300 mt-4 text-center">
              Empower rural and community healthcare providers for predictable
              trial success. Kitsa helps sponsors identify the perfect sites for
              their clinical trials.
            </p>
            <div className="flex justify-center mt-6">
              <CustomButton name="Get Started" onClick={() => {}} />
            </div>
          </div>

          {/* Image container for medium and large screens */}
          <div className="hidden sm:flex items-center justify-center h-auto">
            <img
              src="/images/Sponsors/main.png"
              alt="Clinical trials dashboard"
              className="w-full rounded-2xl"
            />
          </div>

          {/* Image for small screens */}
          <div className="mt-6 sm:hidden flex items-center justify-center h-auto">
            <img
              src="/images/Sponsors/main.png"
              alt="Clinical trials dashboard"
              className="w-full rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Finds;
