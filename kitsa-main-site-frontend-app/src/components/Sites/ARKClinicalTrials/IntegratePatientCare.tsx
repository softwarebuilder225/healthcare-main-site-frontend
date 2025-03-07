"use client";

const IntegratePatientCare = () => {
  return (
    <>
      <section className="relative p-0">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 my-16 lg:space-x-2">
            {/* Order changed for responsive layout - content first on mobile */}
            <div className="lg:col-span-6 flex flex-col justify-center order-1 lg:order-2 p-6">
              <h2 className="text-2xl lg:text-4xl font-semibold text-black dark:text-white text-center sm:text-start leading-tight lg:leading-tight">
                <span className="text-primary">Integrate</span> Clinical Trial
                Patient Care
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm font-normal mt-4 text-center sm:text-start">
                ARK Clinical Trials by Adaptive Research and Kitsa is designed
                to simplify and enhance your clinical trial capabilities.
              </p>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-2 order-2 lg:order-1 p-6">
              <div
                className="border rounded-lg p-4"
                style={{
                  height: "49px",
                  padding: "12.8px 16px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Curious about bringing clinical trials to your patients?
              </div>
              <div
                className="border rounded-lg p-4"
                style={{
                  height: "49px",
                  padding: "12.8px 16px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Want to seamlessly integrate clinical trials into your practice?
              </div>
              <div
                className="border rounded-lg p-4"
                style={{
                  height: "49px",
                  padding: "12.8px 16px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Ready to scale your trial operations to the next level?
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default IntegratePatientCare;
