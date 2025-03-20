"use client";

const FindRightSites = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h3 className="text-h3 font-semibold text-mid dark:text-white leading-tight lg:leading-tight">
              Find the Right Sites Faster ⚡
            </h3>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-32"
              />
            </div>
            <p className="text-body-lg font-normal text-low dark:text-gray-300 mb-10 mt-4">
              Accelerate Enrollment with Precision Site Selection
            </p>
            <div className="flex justify-start">
              <div
                className="p-4"
                style={{
                  borderRadius: "16px",
                  padding: "16px",
                  backgroundImage:
                    "linear-gradient(to right, rgba(51,149,255,0.03), rgba(51,149,255,0.1))",
                }}
              >
                <h3 className="text-body-lg font-bold text-primary mb-2">
                  Why It Matters
                </h3>
                <p className="text-body text-mid dark:text-gray-300">
                  By leveraging our Site Finder, sponsors can confidently select
                  sites that are not just capable but also strategically
                  positioned to meet recruitment goals efficiently.
                </p>
              </div>
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h4 className="text-h4 font-semibold text-high dark:text-white text-center leading-tight">
              Find the Right Sites Faster ⚡
            </h4>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-8"
              />
            </div>
            <p className="text-body-sm font-normal text-low dark:text-gray-300 mt-4 text-center">
              Accelerate Enrollment with Precision Site Selection
            </p>
          </div>

          {/* Map section for medium and large screens */}
          <div className="lg:col-span-6 justify-center relative hidden sm:flex">
            <div
              style={{
                width: "100%",
                height: "385px",
                minHeight: "220px",
                padding: "4px",
                position: "relative",
              }}
            >
              {/* Actual image with border applied directly */}
              <img
                src="/images/Sponsors/map.png"
                alt="Map visualization"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "16px",
                  objectFit: "cover",
                  border: "1px solid #e0e0e0",
                  backgroundColor: "white",
                }}
              />
            </div>
          </div>
          {/* Map for small screens with the new format */}
          <div className="flex flex-col gap-0 mt-4 sm:hidden">
            <div
              style={{
                width: "100%",
                height: "220px",
                minHeight: "220px",
                padding: "4px",
                position: "relative",
              }}
            >
              {/* Actual image with border applied directly */}
              <img
                src="/images/Sponsors/map.png"
                alt="Map visualization"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "16px",
                  objectFit: "cover",
                  border: "1px solid #e0e0e0",
                  backgroundColor: "white",
                }}
              />
            </div>
          </div>

          {/* Border Section only for small screens - below the map */}
          <div className="flex justify-start mt-4 sm:hidden">
            <div
              className="border border-[#E6E6E6] rounded-lg p-4"
              style={{
                borderRadius: "8px",
                padding: "16px",
                backgroundColor: "#e8efff",
              }}
            >
              <h3 className="text-base font-medium text-primary mb-2">
                Why It Matters
              </h3>
              <p className="text-base text-mid dark:text-gray-300">
                By leveraging our Site Finder, sponsors can confidently select
                sites that are not just capable but also strategically
                positioned to meet recruitment goals efficiently.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FindRightSites;
