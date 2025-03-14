"use client";

const OurTechnology = () => {
  return (
    <section
      id="about-section"
      style={{
        backgroundColor: "#E0F0FB",
        paddingBottom: 8,
      }}
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        {/* Using flex column for small screens, and row for md/lg */}
        <div className="flex flex-col md:flex-row px-6 gap-6">
          {/* Left side section */}
          <div className="w-full md:w-5/12 lg:w-4/12 order-first">
            <div className="text-center">
              <h3 className="text-h3 font-semibold text-high dark:text-white hidden sm:block">
                Our Technology
              </h3>
              <h4 className="text-h4 font-semibold text-high dark:text-white block sm:hidden">
                Our Technology
              </h4>
            </div>
          </div>

          {/* Right side section - placed first in the column for small screens */}
          <div className="w-full md:w-7/12 lg:w-8/12 order-last">
            <div className="mb-8">
              <h3 className="text-h3 font-semibold text-primary dark:text-white hidden sm:block">
                Kitsa Seeker
              </h3>
              <h4 className="text-h4 font-semibold text-primary dark:text-white text-center block sm:hidden">
                Kitsa Seeker
              </h4>
            </div>
            <div className="mb-4">
              <h3 className="text-h4 font-semibold text-mid dark:text-white hidden sm:block">
                Kitsa Seeker -{" "}
                <span className="text-primary">Fine-tuned LLM</span> for precise
                EHR and Clinical Trial Matching
              </h3>
              <h3 className="text-h5 font-semibold text-mid dark:text-white text-center block sm:hidden">
                Kitsa Seeker -{" "}
                <span className="text-primary">Fine-tuned LLM</span> for precise
                EHR and Clinical Trial Matching
              </h3>
            </div>
            <div className="mb-14">
              <p className="text-low dark:text-white/50 text-lg font-normal mx-auto hidden sm:block">
                At Kitsa, we leverage cutting-edge artificial intelligence to
                solve one of healthcare's most critical challenges - matching
                the right patients to the right clinical trials at scale. Our
                proprietary fine-tuned Large Language Model (LLM) - Seeker -
                surpasses the performance of leading open-source and proprietary
                models, including GPT-4, specifically for clinical trial
                matching applications.
              </p>
              <p className="text-low dark:text-white/50 text-base font-normal mx-auto text-center block sm:hidden">
                At Kitsa, we leverage cutting-edge artificial intelligence to
                solve one of healthcare's most critical challenges - matching
                the right patients to the right clinical trials at scale. Our
                proprietary fine-tuned Large Language Model (LLM) - Seeker -
                surpasses the performance of leading open-source and proprietary
                models, including GPT-4, specifically for clinical trial
                matching applications.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurTechnology;
