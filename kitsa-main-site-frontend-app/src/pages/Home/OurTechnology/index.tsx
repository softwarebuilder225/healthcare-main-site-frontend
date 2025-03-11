"use client";

const OurTechnology = () => {
  return (
    <section
      id="about-section"
      style={{
        background: "radial-gradient(circle, #FFFFFF 0%, #D2EBFF 100%)",
        opacity: 0.8,
        paddingBottom: 8,
      }}
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-semibold text-high dark:text-white hidden sm:block">
            Our <span className="text-primary">Technology</span>
          </h2>
          <h2 className="text-2-5xl font-semibold text-high dark:text-white block sm:hidden">
            Our <span className="text-primary">Technology</span>
          </h2>
        </div>
        <div className="text-center mb-4">
          <h3 className="text-2-5xl font-semibold text-high dark:text-white hidden sm:block">
            Kitsa Seeker: <span className="text-primary">Fine-tuned LLM</span>{" "}
            for precise EHR and Clinical Trial Matching
          </h3>
          <h3 className="text-2xl font-semibold text-high dark:text-white block sm:hidden">
            Kitsa Seeker: <span className="text-primary">Fine-tuned LLM</span>{" "}
            for precise EHR and Clinical Trial Matching
          </h3>
        </div>
        <div className="text-center mb-14">
          <p className="text-low dark:text-white/50 text-lg font-normal mx-auto text-center hidden sm:block">
            At Kitsa, we leverage cutting-edge artificial intelligence to solve
            one of healthcare’s most critical challenges — matching the right
            patients to the right clinical trials at scale. Our proprietary
            fine-tuned Large Language Model (LLM) – Seeker - surpasses the
            performance of leading open-source and proprietary models, including
            GPT-4, specifically for clinical trial matching applications.
          </p>
          <p className="text-low dark:text-white/50 text-base font-normal mx-auto text-center block sm:hidden">
            At Kitsa, we leverage cutting-edge artificial intelligence to solve
            one of healthcare’s most critical challenges — matching the right
            patients to the right clinical trials at scale. Our proprietary
            fine-tuned Large Language Model (LLM) – Seeker - surpasses the
            performance of leading open-source and proprietary models, including
            GPT-4, specifically for clinical trial matching applications.
          </p>
        </div>
      </div>
    </section>
  );
};

export default OurTechnology;
