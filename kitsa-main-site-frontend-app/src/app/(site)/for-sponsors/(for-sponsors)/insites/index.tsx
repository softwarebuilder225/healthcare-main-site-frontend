"use client";

const InSites = () => {
  return (
    <>
      <section className="relative pb-4 pt-12 sm:py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-8 sm:mb-12 mx-auto lg:max-w-[60%]">
            <h2 className="text-[40px] leading-[1.3] font-bold text-primary dark:text-white mx-auto hidden sm:block">
              InSites - Intuitive Site Search
            </h2>
            <h4 className="text-2xl leading-[1.4] font-semibold text-primary dark:text-white mx-auto block sm:hidden">
              InSites - Intuitive Site Search
            </h4>
            <p className="text-base font-normal text-secondary dark:text-border mt-2 hidden sm:block">
              Find the perfect sites for your clinical trials with our
              comprehensive search platform.
            </p>
            <p className="text-base font-normal text-secondary dark:text-border mt-2 block sm:hidden">
              Find the perfect sites for your clinical trials with our
              comprehensive search platform.
            </p>
          </div>
          <div>
            <div className="border border-border rounded-3xl overflow-hidden shadow-lg">
              <img
                src="/images/Sponsors/demosites.png"
                alt="Clinical trials dashboard showing an interactive world map interface with site details"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default InSites;