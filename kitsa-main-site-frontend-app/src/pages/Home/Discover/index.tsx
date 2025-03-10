"use client";

import { Icon } from "@iconify/react";

const discoverData = [
  {
    imgSrc: "/images/Discover/for-providers.svg",
    titile: "For Providers",
    descriptions: [],
  },
  {
    imgSrc: "/images/Discover/for-clinical-trial-sites.svg",
    titile: "For Clinical Trial Sites",
    descriptions: [],
  },
  {
    imgSrc: "/images/Discover/for-patients-registries.svg",
    titile: "For Patients Registries",
    descriptions: [],
  },
  {
    imgSrc: "/images/Discover/for-sponsors-and-pharma.svg",
    titile: "For Sponsors & Pharma",
    descriptions: [],
  },
];

const Discover = () => {
  return (
    <section>
      <div
        className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md"
        id="gallery-section"
      >
        <div className="text-center mb-4">
          <h2 className="text-4xl font-semibold text-high dark:text-white">
            Discover How{" "}
            <span className="text-primary">Kitsa Can Assist You</span>!
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-2 px-6">
          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "400px",
              padding: "24px 16px",
              borderRadius: "8px",
            }}
          >
            <div className="text-2xl mb-3">
              <img
                src={"/images/Discover/for-providers.svg"}
                alt={"nothing"}
                className="w-auto h-auto max-w-[64px] max-h-[64px]"
              />
            </div>
            <h3 className="text-mid text-xl font-bold mb-1">For Providers</h3>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Instantly find eligible patient cohorts within your{" "}
                <strong>EHR system</strong> - no extra burden on your clinical
                staff.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Simplify patient referrals and seamlessly participate in trials
                as a <strong>Sub-investigator or Principal Investigator</strong>
                .
              </p>
            </div>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "400px",
              padding: "24px 16px",
              borderRadius: "8px",
            }}
          >
            <div className="text-2xl mb-3">
              <img
                src={"/images/Discover/for-clinical-trial-sites.svg"}
                alt={"nothing"}
                className="w-auto h-auto max-w-[64px] max-h-[64px]"
              />
            </div>
            <h3 className="text-mid text-xl font-bold mb-1">
              For Clinical Trial Sites
            </h3>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Get <strong>day-zero recruitment</strong> with an automated list
                of highly matched patients.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Retain <strong>full control</strong> over final pre-screening
                decisions.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Expand patient access with Kitsa’s growing{" "}
                <strong>provider network</strong>.
              </p>
            </div>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "400px",
              padding: "24px 16px",
              borderRadius: "8px",
            }}
          >
            <div className="text-2xl mb-3">
              <img
                src={"/images/Discover/for-patients-registries.svg"}
                alt={"nothing"}
                className="w-auto h-auto max-w-[64px] max-h-[64px]"
              />
            </div>
            <h3 className="text-mid text-xl font-bold mb-1">
              For Patients Registries
            </h3>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                <strong>Real-time AI matching</strong> connects patient health
                data with the most relevant trials.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                Live automated recommendations for{" "}
                <strong>patients and providers</strong>.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                A <strong>guided process</strong> that simplifies trial
                participation.
              </p>
            </div>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "400px",
              padding: "24px 16px",
              borderRadius: "8px",
            }}
          >
            <div className="text-2xl mb-3">
              <img
                src={"/images/Discover/for-sponsors-and-pharma.svg"}
                alt={"nothing"}
                className="w-auto h-auto max-w-[64px] max-h-[64px]"
              />
            </div>
            <h3 className="text-mid text-xl font-bold mb-1">
              For Sponsors & Pharma
            </h3>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                <strong>Kitsa InSites</strong> provides advanced{" "}
                <strong>Protocol Feasibility Analysis</strong> and unique site
                identification.
              </p>
            </div>
            <div
              className="flex items-start"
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
              <p className="text-h4 text-mid-light">
                <strong>Real-time enrollment monitoring</strong> to optimize
                recruitment strategies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Discover;
