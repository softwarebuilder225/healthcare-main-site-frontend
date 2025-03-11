"use client";
import Image from "next/image";

const FindRightSites = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h2 className="text-2-5xl font-semibold text-high dark:text-white text-center sm:text-start leading-tight lg:leading-tight hidden sm:block">
              Find the Right Sites, Faster ⚡
            </h2>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-32"
              />
            </div>
            <p className="text-low dark:text-gray-300 text-sm font-normal mb-10 mt-4 text-center sm:text-start">
              Accelerate Enrollment with Precision Site Selection
            </p>
            <div className="flex justify-start">
              <div
                className="border border-[#E6E6E6] rounded-lg p-4"
                style={{
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundImage:
                    "linear-gradient(to right, rgba(51,149,255,0.03), rgba(51,149,255,0.1))",
                }}
              >
                <h3 className="text-primary text-base font-medium mb-2">
                  Why It Matters:
                </h3>
                <p className="text-mid text-base dark:text-gray-300">
                  By leveraging our Site Finder, sponsors can confidently select
                  sites that are not just capable but also strategically
                  positioned to meet recruitment goals efficiently.
                </p>
              </div>
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h2 className="text-2xl font-semibold text-high dark:text-white text-center leading-tight">
              Find the Right Sites, Faster ⚡
            </h2>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-8"
              />
            </div>
            <p className="text-low dark:text-gray-300 text-sm font-normal mt-4 text-center sm:text-start">
              Accelerate Enrollment with Precision Site Selection
            </p>
          </div>

          {/* Map section for medium and large screens */}
          <div className="lg:col-span-6 justify-center relative hidden sm:flex">
            <div
              className="relative w-full min-h-[220px] md:h-[385px]"
              style={{ position: "relative" }}
            >
              <Image
                src="/images/Sponsors/map.png"
                alt="Map visualization"
                fill={true}
                style={{ objectFit: "contain" }}
                priority
              />
            </div>
          </div>
          {/* Map for small screens with the new format */}
          <div className="flex flex-col gap-2 px-4 sm:hidden">
            <div
              className="relative w-full h-[220px] min-h-[220px]"
              style={{ position: "relative" }}
            >
              <Image
                src="/images/Sponsors/map.png"
                alt="Map visualization"
                fill={true}
                style={{ objectFit: "contain" }}
                priority
              />
            </div>
          </div>

          {/* Border Section only for small screens - below the map */}
          <div className="flex justify-start sm:hidden">
            <div
              className="border border-[#E6E6E6] rounded-lg p-4"
              style={{
                borderRadius: "8px",
                padding: "16px",
                backgroundColor: "#e8efff",
              }}
            >
              <h3 className="text-primary text-base font-medium mb-2">
                Why It Matters:
              </h3>
              <p className="text-mid text-base dark:text-gray-300">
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
