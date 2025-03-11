"use client";

const textData = [
  {
    title: "Historical Trial Insights",
    description: "Benchmark your protocol against past and ongoing trials.",
  },
  {
    title: "Competitive Benchmarking",
    description: "Understand how your trial compares to similar studies.",
  },
  {
    title: "Medical & Literature Analysis",
    description:
      "Use AI to refine eligibility criteria and improve trial outcomes.",
  },
  {
    title: "Subgroup Analysis",
    description: "Ensure population diversity by race, gender, age, and more.",
  },
  {
    title: "Inclusion/Exclusion Criteria Simulation",
    description:
      "Predict the impact of every individual criteria on patient enrollment.",
  },
];

const OptimizeTrial = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h2 className="text-2-5xl font-semibold text-high dark:text-white text-center sm:text-start leading-tight lg:leading-tight hidden sm:block">
              Optimize Your Trial from{" "}
              <span className="text-primary">Day One</span>
            </h2>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-24"
              />
            </div>
            <p className="text-low dark:text-gray-300 text-sm font-normal mb-10 mt-4 text-center sm:text-start">
              Design Smarter, More Inclusive Trials
            </p>
            <div className="flex justify-start">
              <div
                className="border border-[#E6E6E6] rounded-lg p-4"
                style={{
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundImage: "linear-gradient(to right, rgba(51,149,255,0.03), rgba(51,149,255,0.1))"
                }}
              >
                <h3 className="text-primary text-base font-medium mb-2">
                  Why It Matters:
                </h3>
                <p className="text-mid text-base dark:text-gray-300">
                  An optimized protocol means fewer amendments, faster
                  enrollment, and a trial designed for success from the start.
                </p>
              </div>
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h2 className="text-2xl font-semibold text-high dark:text-white text-center leading-tight">
              Optimize Your Trial from{" "}
              <span className="text-primary">Day One</span>
            </h2>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-8"
              />
            </div>
            <p className="text-low dark:text-gray-300 text-sm font-normal mt-4 text-center sm:text-start">
              Design Smarter, More Inclusive Trials
            </p>
          </div>

          {/* Texts for medium and large screens */}
          <div className="lg:col-span-6 justify-center relative hidden sm:flex">
            <div className="lg:col-span-6 justify-center relative hidden sm:flex flex-col w-full">
              <p className="text-high text-base dark:text-gray-300 mb-4">
                Kitsa helps sponsors optimize protocol design, reduce
                amendments, and improve recruitment. Our protocol feasibility
                services include:
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
                {textData.map((d, index) => (
                  <div
                    key={index}
                    className="lg:col-span-6 flex flex-col justify-start"
                  >
                    <p className="text-primary text-base dark:text-gray-300">
                      {d.title}
                    </p>
                    <p className="text-low text-sm dark:text-gray-300">
                      {d.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Texts for small screens with the new format */}
          <div className="flex flex-col gap-2 px-4 mx-auto items-center sm:hidden">
            <div className="lg:col-span-6 justify-center relative flex-col w-full">
              {textData.map((d, index) => (
                <div
                  key={index}
                  className="lg:col-span-6 flex flex-col justify-start mb-4"
                >
                  <p className="text-primary text-base dark:text-gray-300">
                    {d.title}
                  </p>
                  <p className="text-low text-sm dark:text-gray-300">
                    {d.description}
                  </p>
                  <div className="border-t border-gray-300 dark:border-gray-700 mt-4"></div>
                </div>
              ))}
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
                An optimized protocol means fewer amendments, faster enrollment,
                and a trial designed for success from the start.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OptimizeTrial;
