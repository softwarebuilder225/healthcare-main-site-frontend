"use client";
import { Icon } from "@iconify/react";
import CustomButton from "@/components/SharedComponent/CustomButton";

const ARKPatientCare = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left side content - normal layout for medium and large screens */}
          <div className="lg:col-span-6 flex-col justify-center p-6 hidden sm:flex">
            <h3 className="text-h3 font-bold text-[#030405] dark:text-white leading-tight lg:leading-tight">
              How Can <span className="text-[#0057c2]">ARK Help</span>?
            </h3>
            <div className="mt-auto w-full flex justify-center mb-10">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px]"
              />
            </div>
            <div className="col-span-7 flex justify-start">
              <CustomButton name="Contact Us" onClick={() => {}} />
            </div>
          </div>

          {/* Left side content for small screens - without button */}
          <div className="flex-col justify-center p-2 block sm:hidden">
            <h4 className="text-h4 font-semibold text-[#030405] dark:text-white text-center leading-tight lg:leading-tight block sm:hidden">
              How Can <span className="text-[#0057c2]">ARK Help</span>?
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
              className="bg-white flex items-start bg-white rounded-lg shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] hover:shadow-lg transition-shadow duration-300"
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
              <p className="text-body-lg text-[#030405]">
                Reach more patients by offering innovative therapies
              </p>
            </div>
            <div
              className="bg-white flex items-start bg-white rounded-lg shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] hover:shadow-lg transition-shadow duration-300"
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
              <p className="text-body-lg text-[#030405]">
                Augment your team with trained trial personnel to run clinical
                trials
              </p>
            </div>
            <div
              className="bg-white flex items-start bg-white rounded-lg shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] hover:shadow-lg transition-shadow duration-300"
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
              <p className="text-body-lg text-[#030405]">
                Use automation and advanced patient engagement to accelerate
                recruitment
              </p>
            </div>
            <div
              className="bg-white flex items-start bg-white rounded-lg shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] hover:shadow-lg transition-shadow duration-300"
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
              <p className="text-body-lg text-[#030405]">
                Recommend trials based on your patient cohorts
              </p>
            </div>
            <div
              className="bg-white flex items-start bg-white rounded-lg shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] hover:shadow-lg transition-shadow duration-300"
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
              <p className="text-body-lg text-[#030405]">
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
