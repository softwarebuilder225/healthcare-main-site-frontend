"use client";

const OurApproach = () => {
  return (
    <section id="about-section" style={{
      background: "radial-gradient(circle, #FFFFFF 0%, #D2EBFF 100%)",
      opacity: 0.8,
      paddingBottom: 8
    }}>
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md" >
        <div className="text-center mb-8">
          <h2 className="text-4xl font-semibold text-high dark:text-white">
            Our <span className="text-primary">Approach</span>
          </h2>
        </div>
        <div className="text-center mb-14">
          <p className="text-mid dark:text-white/50 text-lg font-normal mx-auto text-center">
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
