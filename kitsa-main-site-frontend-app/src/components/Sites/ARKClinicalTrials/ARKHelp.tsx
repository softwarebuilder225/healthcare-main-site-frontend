"use client";
import { Icon } from "@iconify/react";

const ARKPatientCare = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left side content - normal layout for medium and large screens */}
          <div className="lg:col-span-6 flex-col justify-center p-6 hidden sm:flex">
            <h2 className="text-2xl lg:text-4xl font-semibold text-black dark:text-white text-start leading-tight lg:leading-tight md:mb-10">
              How Can <span className="text-primary">ARK Help</span>?
            </h2>
            <div className="col-span-7 flex justify-start">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                  paddingTop: "2px",
                }}
              >
                Contact Us
              </button>
            </div>
          </div>

          {/* Left side content for small screens - without button */}
          <div className="flex-col justify-center p-6 sm:hidden">
            <h2 className="text-2xl font-semibold text-black dark:text-white text-center leading-tight md:mb-6">
              How Can <span className="text-primary">ARK Help</span>?
            </h2>
          </div>

          {/* Right side content with checklist items */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-2 order-2 lg:order-1 p-6">
            <div
              className="border rounded-lg flex items-start"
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
              <span>Reach more patients by offering innovative therapies</span>
            </div>
            <div
              className="border rounded-lg flex items-start"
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
              <span>
                Augment your team with trained trial personnel to run clinical
                trials
              </span>
            </div>
            <div
              className="border rounded-lg flex items-start"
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
              <span>
                Use automation and advanced patient engagement to accelerate
                recruitment
              </span>
            </div>
            <div
              className="border rounded-lg flex items-start"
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
              <span>Recommend trials based on your patient cohorts</span>
            </div>
            <div
              className="border rounded-lg flex items-start"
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
              <span>Provide best practices and SOPs</span>
            </div>
          </div>

          {/* Button for small screens - appears below text items */}
          <div className="flex justify-center sm:hidden order-3">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
                paddingTop: "2px",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ARKPatientCare;
