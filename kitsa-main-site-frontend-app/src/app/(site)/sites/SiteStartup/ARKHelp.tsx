"use client";
import { Icon } from "@iconify/react";

const ARKPatientCare = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left side content - normal layout for medium and large screens */}
          <div className="lg:col-span-6 flex-col justify-center p-6 hidden sm:flex">
            <h3 className="text-h3 font-bold text-high dark:text-white leading-tight lg:leading-tight">
              How Can <span className="text-primary">ARK Help</span>?
            </h3>
            <div className="mt-auto w-full flex justify-center mb-10">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px]"
              />
            </div>
            <div className="col-span-7 flex justify-start">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-lg transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                }}
              >
                Contact Us
              </button>
            </div>
          </div>

          {/* Left side content for small screens - without button */}
          <div className="flex-col justify-center p-2 block sm:hidden">
            <h4 className="text-h4 font-semibold text-high dark:text-white text-center leading-tight lg:leading-tight block sm:hidden">
              How Can <span className="text-primary">ARK Help</span>?
            </h4>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px]"
              />
            </div>
          </div>

          {/* Right side content with checklist items - updated with shadow instead of border */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 order-2 lg:order-1 p-2">
            <div
              className="rounded-lg flex items-start shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
              style={{
                minHeight: "49px",
                padding: "12.8px 16px",
                borderRadius: "8px",
              }}
            >
              <Icon
                icon="fa6-solid:circle-check"
                width="16"
                height="16"
                className="text-green-500 mr-2 flex-shrink-0 mt-0.5"
              />
              <p className="text-body-lg text-high">
                Reach more patients by offering innovative therapies
              </p>
            </div>
            <div
              className="rounded-lg flex items-start shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
              style={{
                minHeight: "49px",
                padding: "12.8px 16px",
                borderRadius: "8px",
              }}
            >
              <Icon
                icon="fa6-solid:circle-check"
                width="16"
                height="16"
                className="text-green-500 mr-2 flex-shrink-0 mt-0.5"
              />
              <p className="text-body-lg text-high">
                Augment your team with trained trial personnel to run clinical
                trials
              </p>
            </div>
            <div
              className="rounded-lg flex items-start shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
              style={{
                minHeight: "49px",
                padding: "12.8px 16px",
                borderRadius: "8px",
              }}
            >
              <Icon
                icon="fa6-solid:circle-check"
                width="16"
                height="16"
                className="text-green-500 mr-2 flex-shrink-0 mt-0.5"
              />
              <p className="text-body-lg text-high">
                Use automation and advanced patient engagement to accelerate
                recruitment
              </p>
            </div>
            <div
              className="rounded-lg flex items-start shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
              style={{
                minHeight: "49px",
                padding: "12.8px 16px",
                borderRadius: "8px",
              }}
            >
              <Icon
                icon="fa6-solid:circle-check"
                width="16"
                height="16"
                className="text-green-500 mr-2 flex-shrink-0 mt-0.5"
              />
              <p className="text-body-lg text-high">
                Recommend trials based on your patient cohorts
              </p>
            </div>
            <div
              className="rounded-lg flex items-start shadow-md hover:shadow-lg transition-shadow duration-300 bg-white"
              style={{
                minHeight: "49px",
                padding: "12.8px 16px",
                borderRadius: "8px",
              }}
            >
              <Icon
                icon="fa6-solid:circle-check"
                width="16"
                height="16"
                className="text-green-500 mr-2 flex-shrink-0 mt-0.5"
              />
              <p className="text-body-lg text-high">
                Provide best practices and SOPs
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ARKPatientCare;