"use client";

const SiteSelectionMain = () => {
  return (
    <>
      <section className="main-section">
        <div className="container mx-auto px-4 flex flex-col items-center mt-14">
          <div className="text-center mb-14 w-full max-w-4xl">
            <h2 className="text-4-5xl font-semibold text-high dark:text-white hidden sm:block">
              <span className="text-primary">Site Selection</span> : Unparalleled Insights
            </h2>
            <h2 className="text-2xl font-semibold text-high dark:text-white block sm:hidden">
              <span className="text-primary">Site Selection</span> : Unparalleled Insights
            </h2>
            <p className="text-low dark:text-gray/300 text-base sm:text-lg/8 font-normal mb-3 mt-5 mx-auto max-w-2xl">
              Ensure Trial Success with Data-Driven Site Decisions
            </p>
            <div className="flex justify-center mt-6">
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
    </>
  );
};

export default SiteSelectionMain;
