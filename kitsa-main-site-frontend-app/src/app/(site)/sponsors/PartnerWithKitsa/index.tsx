"use client";

const PartnerWithKitsa = () => {
  return (
    <>
      <section
        className="relative p-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(51,149,255,0.03), rgba(51,149,255,0.1))",
        }}
      >
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <div className="text-center px-6">
            <h2 className="text-4xl font-semibold text-high dark:text-white mx-auto hidden sm:block">
              Partner with Kitsa for Smarter Clinical Trials
            </h2>
            <h2 className="text-3xl font-semibold text-high dark:text-white mx-auto block sm:hidden">
              Partner with Kitsa for Smarter Clinical Trials
            </h2>
            <p className="text-high dark:text-gray-300 text-base font-normal mb-3 mt-4">
              Let’s redefine clinical trial success—together.
            </p>
            <div className="flex justify-center mt-8">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[244px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                }}
              >
                Contact Us to learn more
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default PartnerWithKitsa;
