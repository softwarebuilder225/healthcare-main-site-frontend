"use client";

const OurApproach = () => {
  return (
    <section
      id="about-section"
      className="p-8 lg:p-16"
      style={{
        background: "radial-gradient(circle, #FFFFFF 0%, #D2EBFF 100%)",
        opacity: 0.8,
        paddingBottom: 8,
      }}
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-8">
          <h2 className="text-h2 font-bold text-high dark:text-white hidden sm:block">
            Our <span className="text-primary">Approach</span>
          </h2>
          <h2 className="text-2xl font-semibold text-high dark:text-white block sm:hidden">
            Our <span className="text-primary">Approach</span>
          </h2>
        </div>
        <div className="text-center mb-14">
          <p className="text-body-lg font-normal text-mid dark:text-white/50 mx-auto text-center hidden sm:block">
            Kitsa simplifies participation in clinical trials for rural
            hospitals, community centers, and physician practices by leveraging
            advanced AI tools, sponsor relationships, and site management
            partnerships. For established clinical trial sites, the Kitsa
            platform reduces staff workload and accelerates recruitment through
            automated patient pre-screening.
          </p>
          <p className="text-base font-normal text-mid dark:text-white/50 mx-auto text-center block sm:hidden">
            Kitsa simplifies participation in clinical trials for rural
            hospitals, community centers, and physician practices by leveraging
            advanced AI tools, sponsor relationships, and site management
            partnerships. For established clinical trial sites, the Kitsa
            platform reduces staff workload and accelerates recruitment through
            automated patient pre-screening.
          </p>
        </div>
      </div>
    </section>
  );
};

export default OurApproach;
