"use client";

import CustomButton from "@/components/SharedComponent/CustomButton";

const textData = [
  {
    title: "Comprehensive Site Profiles",
    description:
      "View past and ongoing trials conducted at each site, investigator experience, and recruitment history.",
  },
  {
    title: "Demographic & SDOH Data",
    description:
      "Gain insights into the socioeconomic and demographic characteristics of the site's surrounding area.",
  },
  {
    title: "Real-World Evidence (RWE) Integration",
    description:
      "Understand patient populations and disease prevalence in target locations.",
  },
  {
    title: "Kitsa-Enabled Site Advantage",
    description:
      "Access real-time data on eligible patients for your protocol, helping you identify high-potential sites with lower competition.",
  },
];

const SelectRightSite = () => {
  return (
    <section className="relative pt-0 py-8">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h3 className="text-h3 font-semibold text-[#0057c2] leading-tight lg:leading-tight">
              Selecting the right site is key to a trial's success
            </h3>
            <p className="text-body-lg font-normal text-[#525866] dark:text-gray-300 mb-10 mt-4">
              Kitsa merges open-source and proprietary data into an interactive
              map, helping sponsors pinpoint top-performing sites.
            </p>
            <div className="flex justify-start">
              <CustomButton name="Contact Us" onClick={() => {}} />
            </div>
          </div>
          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h4 className="text-h4 font-semibold text-[#0057c2] dark:text-white text-center leading-tight">
              Selecting the right site is key to a trial's success
            </h4>
            <p className="text-body-sm font-normal text-[#525866] dark:text-white mb-0 md:mb-10 mt-4 text-center">
              Kitsa merges open-source and proprietary data into an interactive
              map, helping sponsors pinpoint top-performing sites.
            </p>
          </div>
          {/* Section section for medium and large screens */}
          <div className="lg:col-span-6 justify-center relative hidden sm:flex">
            <div className="flex flex-col">
              {textData.map((d, index) => (
                <div className="mb-4 flex" key={index}>
                  <div className="mr-2 mt-2">
                    <div className="h-2 w-2 rounded-full bg-black"></div>
                  </div>
                  <div>
                    <h3 className="text-body-lg font-bold text-[#030405] dark:text-white mb-1">
                      {d.title}
                    </h3>
                    <p className="text-body text-[#2b303b] dark:text-gray-300">
                      {d.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Section for small screens with the new format */}
          <div className="flex flex-col gap-2 px-4 sm:hidden">
            {textData.map((d, index) => (
              <div key={index} className="p-4 flex">
                <div className="mr-2 mt-2">
                  <div className="h-2 w-2 rounded-full bg-black"></div>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#030405] dark:text-white mb-1">
                    {d.title}
                  </h3>
                  <p className="text-sm text-[#525866] dark:text-gray-300">
                    {d.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {/* Button only for small screens - below the cards */}
          <div className="flex justify-center sm:hidden">
            <CustomButton name="Contact Us" onClick={() => {}} />
          </div>
        </div>
      </div>
    </section>
  );
};
export default SelectRightSite;
