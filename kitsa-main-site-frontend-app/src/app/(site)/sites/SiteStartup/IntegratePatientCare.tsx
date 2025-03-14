"use client";

const IntegratePatientCare = () => {
  return (
    <>
      <section className="relative p-0">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 my-16 lg:space-x-2">
            {/* Order changed for responsive layout - content first on mobile */}
            <div className="lg:col-span-6 flex flex-col justify-center order-1 lg:order-2 p-6">
              <h3 className="text-h3 font-semibold text-high dark:text-white leading-tight lg:leading-tight hidden sm:block">
                <span className="text-primary">Integrate</span> Clinical Trial
                Patient Care
              </h3>
              <h4 className="text-h4 font-semibold text-high dark:text-white text-center leading-tight lg:leading-tight block sm:hidden">
                <span className="text-primary">Integrate</span> Clinical Trial
                Patient Care
              </h4>
              <p className="text-body-lg font-normal text-low dark:text-gray-300 mt-4 hidden sm:block">
                ARK Clinical Trials by Adaptive Research and Kitsa is designed
                to simplify and enhance your clinical trial capabilities.
              </p>
              <p className="text-body font-normal text-low dark:text-gray-300 mt-4 text-center block sm:hidden">
                ARK Clinical Trials by Adaptive Research and Kitsa is designed
                to simplify and enhance your clinical trial capabilities.
              </p>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1 p-6">
              <div className="relative w-full max-w-lg h-64 mx-auto hidden sm:block">
                {/* Question 1 - Top left */}
                <div
                  className="absolute left-0 top-2 bg-white border border-gray-200 rounded-lg p-4 max-w-xs z-30"
                  style={{
                    boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)",
                  }}
                >
                  <p className="text-sm font-medium text-gray-800">
                    Curious about bringing clinical trials to your patients?
                  </p>
                </div>
                {/* Question 2 - Top right */}
                <div
                  className="absolute left-52 top-16 bg-white border border-gray-200 rounded-lg p-4 max-w-xs z-20"
                  style={{
                    boxShadow: "0 20px 25px -5px rgba(59, 130, 246, 0.2)",
                  }}
                >
                  <p className="text-sm font-medium text-gray-800">
                    Want to seamlessly integrate clinical trials into your
                    practice?
                  </p>
                </div>
                {/* Question 3 - Bottom left */}
                <div
                  className="absolute left-8 top-32 bg-white border border-gray-200 rounded-lg p-4 max-w-xs z-10"
                  style={{
                    boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)",
                  }}
                >
                  <p className="text-sm font-medium text-gray-800">
                    Ready to scale your trial operations to the next level?
                  </p>
                </div>
              </div>
              <div className="space-y-2 block sm:hidden">
                <div
                  className="border rounded-lg p-4"
                  style={{
                    padding: "12.8px 16px",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <p className="text-base text-high">
                    Curious about bringing clinical trials to your patients?
                  </p>
                </div>
                <div
                  className="border rounded-lg p-4"
                  style={{
                    padding: "12.8px 16px",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <p className="text-base text-high">
                    Want to seamlessly integrate clinical trials into your
                    practice?
                  </p>
                </div>
                <div
                  className="border rounded-lg p-4"
                  style={{
                    padding: "12.8px 16px",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <p className="text-base text-high">
                    Ready to scale your trial operations to the next level?
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default IntegratePatientCare;
