"use client";

const Kitsa = () => {
  return (
    <>
      <section className="p-0">
        <div className="container mx-auto w-full px-4">
          {/* Container for the overlapping arrangement - only visible on lg screens and above */}
          <div className="hidden lg:flex lg:justify-center">
            <div className="relative w-full max-w-screen-xl h-[350px]">
              {/* Logo Section (Left and Top) */}
              <div className="absolute left-0 top-0 z-10 w-[45%] h-[70%]">
                <div
                  className="w-full h-full flex items-center justify-center bg-primary bg-opacity-15 rounded-2xl lg:ml-[20%] border-1 border-primary/30"
                  style={{ backgroundColor: "rgba(51, 149, 255, 0.15)" }}
                >
                  <img
                    src="/images/Logo/logo.png"
                    alt="logo"
                    className="w-[180px] h-auto"
                    style={{ objectFit: "contain" }}
                  />
                </div>
              </div>
              {/* Text Section (Right and Bottom) */}
              <div className="absolute lg:right-[20px] top-[70px] z-20">
                <div
                  className="w-full h-full bg-background dark:bg-gray-800 p-6 rounded-2xl shadow-sm border-1 border-border dark:border-foreground/40"
                  style={{ maxWidth: "600px" }}
                >
                  <p className="text-lg text-[#2b303b] dark:text-border">
                    Kitsa provides tailored solutions to enhance clinical trial
                    site selection and protocol feasibility. Our customizable
                    offerings adapt to each sponsor's specific needs, including
                    deployment in secure environments without external API
                    calls, local model hosting, fine-tuning LLMs and SLMs on
                    proprietary datasets, and seamless integration with
                    sponsor-specific information.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stacked layout (shown on all screens below lg) */}
          <div className="lg:hidden flex flex-col items-center mt-10">
            <div
              className="flex items-center justify-center bg-primary bg-opacity-15 rounded-lg mb-4 border-1 border-primary/30"
              style={{
                backgroundColor: "rgba(51, 149, 255, 0.15)",
                width: "100%",
                height: "130px",
              }}
            >
              <img
                src="/images/Logo/logo.png"
                alt="logo"
                className="w-[150px] sm:w-[180px] h-auto"
                style={{ objectFit: "contain" }}
              />
            </div>
            <div className="w-full mx-auto bg-background dark:bg-gray-800 p-5 sm:p-6 rounded-lg shadow-sm border-1 border-border dark:border-foreground/40">
              <p className="text-lg text-[#2b303b] dark:text-border">
                Kitsa provides tailored solutions to enhance clinical trial site
                selection and protocol feasibility. Our customizable offerings
                adapt to each sponsor's specific needs, including deployment in
                secure environments without external API calls, local model
                hosting, fine-tuning LLMs and SLMs on proprietary datasets, and
                seamless integration with sponsor-specific information.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Kitsa;
