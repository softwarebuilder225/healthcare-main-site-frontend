"use client";
import Image from "next/image";

const ARKPatientCare = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center p-6">
            <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white text-start leading-tight lg:leading-tight">
              Integrate clinical trial into patient care
            </h2>
            <div className="flex items-start mt-6">
              <svg
                aria-hidden="true"
                className="e-font-icon-svg e-fas-check-double w-5 h-5 mr-2 text-primary fill-current flex-shrink-0 mt-1.5"
                viewBox="0 0 512 512"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M505 174.8l-39.6-39.6c-9.4-9.4-24.6-9.4-33.9 0L192 374.7 80.6 263.2c-9.4-9.4-24.6-9.4-33.9 0L7 302.9c-9.4 9.4-9.4 24.6 0 34L175 505c9.4 9.4 24.6 9.4 33.9 0l296-296.2c9.4-9.5 9.4-24.7.1-34zm-324.3 106c6.2 6.3 16.4 6.3 22.6 0l208-208.2c6.2-6.3 6.2-16.4 0-22.6L366.1 4.7c-6.2-6.3-16.4-6.3-22.6 0L192 156.2l-55.4-55.5c-6.2-6.3-16.4-6.3-22.6 0L68.7 146c-6.2 6.3-6.2 16.4 0 22.6l112 112.2z"></path>
              </svg>
              <p className="text-black dark:text-white lg:text-lg font-normal text-start">
                Curious about bringing clinical trials to your patients?
              </p>
            </div>
            <div className="flex items-start mt-6">
              <svg
                aria-hidden="true"
                className="e-font-icon-svg e-fas-check-double w-5 h-5 mr-2 text-primary fill-current flex-shrink-0 mt-1.5"
                viewBox="0 0 512 512"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M505 174.8l-39.6-39.6c-9.4-9.4-24.6-9.4-33.9 0L192 374.7 80.6 263.2c-9.4-9.4-24.6-9.4-33.9 0L7 302.9c-9.4 9.4-9.4 24.6 0 34L175 505c9.4 9.4 24.6 9.4 33.9 0l296-296.2c9.4-9.5 9.4-24.7.1-34zm-324.3 106c6.2 6.3 16.4 6.3 22.6 0l208-208.2c6.2-6.3 6.2-16.4 0-22.6L366.1 4.7c-6.2-6.3-16.4-6.3-22.6 0L192 156.2l-55.4-55.5c-6.2-6.3-16.4-6.3-22.6 0L68.7 146c-6.2 6.3-6.2 16.4 0 22.6l112 112.2z"></path>
              </svg>
              <p className="text-black dark:text-white lg:text-lg font-normal text-start">
                Ready to scale your trial operations to the next level?
              </p>
            </div>
            <div className="flex items-start mt-6">
              <svg
                aria-hidden="true"
                className="e-font-icon-svg e-fas-check-double w-5 h-5 mr-2 text-primary fill-current flex-shrink-0 mt-1.5"
                viewBox="0 0 512 512"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M505 174.8l-39.6-39.6c-9.4-9.4-24.6-9.4-33.9 0L192 374.7 80.6 263.2c-9.4-9.4-24.6-9.4-33.9 0L7 302.9c-9.4 9.4-9.4 24.6 0 34L175 505c9.4 9.4 24.6 9.4 33.9 0l296-296.2c9.4-9.5 9.4-24.7.1-34zm-324.3 106c6.2 6.3 16.4 6.3 22.6 0l208-208.2c6.2-6.3 6.2-16.4 0-22.6L366.1 4.7c-6.2-6.3-16.4-6.3-22.6 0L192 156.2l-55.4-55.5c-6.2-6.3-16.4-6.3-22.6 0L68.7 146c-6.2 6.3-6.2 16.4 0 22.6l112 112.2z"></path>
              </svg>
              <p className="text-black dark:text-white lg:text-lg font-normal text-start">
                Want to seamlessly integrate clinical trials into your practice?
              </p>
            </div>
            <p className="text-black dark:text-white lg:text-lg font-normal mb-10 mt-6">
              ARK Clinical Trials by Adaptive Research and Kitsa is designed to
              simplify and enhance your clinical trial capabilities.
            </p>
          </div>
          <div className="lg:col-span-5 flex justify-center relative">
            <Image
              src="/images/Sites/ark-patient-care.png"
              alt="Patient care illustration"
              width={461}
              height={453}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ARKPatientCare;
