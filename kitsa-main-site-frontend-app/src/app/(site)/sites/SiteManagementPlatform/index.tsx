"use client";

import Image from "next/image";

const SiteManagementPlatform = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-14">
          <h2 className="text-h2 font-bold text-primary mb-2 hidden sm:block">Site Management Platform</h2>
          <h3 className="text-28 font-semibold text-primary mb-2 block sm:hidden">
            Site Management Platform
          </h3>
          <p className="text-body text-secondary hidden sm:block">
            Our comprehensive platform streamlines every aspect of clinical
            trial site management
          </p>
          <p className="text-body-sm font-normal text-primary block sm:hidden">
            Our comprehensive platform streamlines every aspect of clinical
            trial site management
          </p>
        </div>

        <div className="rounded-[24px] bg-[#FAFAFA] p-8 relative">
          {/* Grid container with background line */}
          <div className="relative">
            {/* Background line */}
            <div
              className="absolute inset-0 z-0"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                src="/images/Sites/background-line.png"
                alt="Background Flow Line"
                width={900}
                height={450}
                className="object-contain"
              />
            </div>

            {/* First row */}
            <div className="flex flex-wrap justify-center gap-12 mb-16 relative z-10">
              {/* Card 1 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(6deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#FFF4EC] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    1
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Update your Kitsa listing
                  </h3>
                </div>
              </div>

              {/* Card 2 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(-6deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#F8EDFE] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    2
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Receive feasibility requests from Sponsors
                  </h3>
                </div>
              </div>

              {/* Card 3 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(1.96deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#F0F7FF] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    3
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Execute CDA & Run Budgeting
                  </h3>
                </div>
              </div>
            </div>

            {/* Second row */}
            <div className="flex flex-wrap justify-center gap-12 relative z-10">
              {/* Card 4 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(-5.44deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#FEEFEF] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    4
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Study Startup
                  </h3>
                </div>
              </div>

              {/* Card 5 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(1.96deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#E9EFFF] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    5
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Automate pre-screening with Kitsa
                  </h3>
                </div>
              </div>

              {/* Card 6 */}
              <div
                className="w-[235px] p-3 bg-white rounded-[24px] shadow-md h-fit"
                style={{ transform: "rotate(-5.44deg)" }}
              >
                <div className="flex justify-center w-full">
                  <Image
                    src="/images/Sites/site_mng_brand.png"
                    alt="Brand"
                    width={37.45}
                    height={37.58}
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 mb-4"></div> {/* 16px space */}
                <div className="p-6 bg-[#E9F8FF] rounded-[16px] h-fit">
                  <div className="font-bold text-body text-tertiary figma-hand mb-2">
                    6
                  </div>
                  <h3 className="font-bold text-body-lg text-primary mt-2">
                    Transfer data to CTMS
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SiteManagementPlatform;
