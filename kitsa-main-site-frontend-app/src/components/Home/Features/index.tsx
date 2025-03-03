"use client";

const Features = () => {
  return (
    <section id="about-section" className="about-section">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white lg:max-w-60% mx-auto">
            Our <span style={{ color: "#309ce1" }}>Approach</span>
          </h2>
        </div>
        <div className="text-center mb-14">
          <p className="text-black/55 dark:text-white/50 lg:text-lg font-normal mb-10 lg:max-w-70% mx-auto text-center">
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

export default Features;
