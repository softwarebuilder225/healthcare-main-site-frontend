"use client";

const textData = [
  {
    title: "Comprehensive Site Profiles:",
    description:
      "View past and ongoing trials conducted at each site, investigator experience, and recruitment history.",
  },
  {
    title: "Demographic & SDOH Data:",
    description:
      "Gain insights into the socioeconomic and demographic characteristics of the site's surrounding area.",
  },
  {
    title: "Real-World Evidence (RWE) Integration:",
    description:
      "Understand patient populations and disease prevalence in target locations.",
  },
];

const SelectRightSite = () => {
  return (
    <section className="relative pt-0 py-8">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h2 className="text-2-5xl font-semibold text-primary text-center sm:text-start leading-tight lg:leading-tight hidden sm:block">
              Selecting the right site is key to a trial's success
            </h2>
            <p className="text-low dark:text-gray-300 text-sm font-normal mb-10 mt-4 text-center sm:text-start">
              Kitsa merges open-source and proprietary data into an interactive
              map, helping sponsors pinpoint top-performing sites.
            </p>
            <div className="flex justify-start">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                }}
              >
                Contact Us
              </button>
            </div>
          </div>
          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center sm:hidden">
            <h2 className="text-2xl font-semibold text-primary dark:text-white text-center leading-tight">
              Selecting the right site is key to a trial's success
            </h2>
            <p className="text-low dark:text-white text-sm font-normal mb-0 md:mb-10 mt-4 text-center">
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
                    <h3 className="text-high text-base font-semibold dark:text-white mb-1">
                      {d.title}
                    </h3>
                    <p className="text-low dark:text-gray-300 text-sm">
                      {d.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="mb-4 flex">
                <div className="mr-2 mt-2">
                  <div className="h-2 w-2 rounded-full bg-black"></div>
                </div>
                <div>
                  <h3 className="text-high text-base font-semibold dark:text-white mb-1">
                    Kitsa-Enabled Site Advantage:
                  </h3>
                  <p className="text-low dark:text-gray-300 text-sm">
                    Access{" "}
                    <span style={{ color: "#FF5722" }}>
                      real-time data on eligible patients
                    </span>{" "}
                    for your protocol, helping you identify high-potential sites
                    with lower competition.
                  </p>
                </div>
              </div>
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
                  <h3 className="text-high text-base font-semibold dark:text-white mb-1">
                    {d.title}
                  </h3>
                  <p className="text-low dark:text-gray-300 text-sm">
                    {d.description}
                  </p>
                </div>
              </div>
            ))}
            <div className="p-4 flex">
              <div className="mr-2 mt-2">
                <div className="h-2 w-2 rounded-full bg-black"></div>
              </div>
              <div>
                <h3 className="text-high text-base font-semibold dark:text-white mb-1">
                  Kitsa-Enabled Site Advantage:
                </h3>
                <p className="text-low dark:text-gray-300 text-sm">
                  Access{" "}
                  <span style={{ color: "#FF5722" }}>
                    real-time data on eligible patients
                  </span>{" "}
                  for your protocol, helping you identify high-potential sites
                  with lower competition.
                </p>
              </div>
            </div>
          </div>
          {/* Button only for small screens - below the cards */}
          <div className="flex justify-center sm:hidden">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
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
export default SelectRightSite;
