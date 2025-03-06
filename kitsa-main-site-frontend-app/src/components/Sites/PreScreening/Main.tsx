"use client";

const PreScreeningMain = () => {
  return (
    <>
      <section className="ark-main-section">
        <div className="container mx-auto px-4 flex flex-col items-center mt-14">
          <div className="text-center mb-14 w-full max-w-4xl">
            <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white">
              Pre-Screening:{" "}
              <span className="text-primary">Fast, Accurate, Smart</span>
            </h2>
            <p className="text-black dark:text-white text-base/8 font-normal mb-3 mt-5 mx-auto max-w-2xl">
              Kitsa's AI-powered pre-screening platform connects to your EHR to
              identify eligible patients quickly, and kickstart your trials from
              day zero.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default PreScreeningMain;
