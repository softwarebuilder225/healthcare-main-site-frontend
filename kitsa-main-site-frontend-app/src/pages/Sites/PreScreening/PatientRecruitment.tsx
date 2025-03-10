"use client";
import Image from "next/image";

const PreScreeningPatientRecruitment = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left side content - visible on medium and large screens */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6 hidden sm:flex">
            <h2 className="text-2-5xl font-semibold text-black dark:text-white text-center sm:text-start leading-tight lg:leading-tight hidden sm:block">
              Transform{" "}
              <span className="text-primary">Patient Recruitment</span> with
              Precision and Speed
            </h2>
            <h2 className="text-2xl font-semibold text-black dark:text-white text-center sm:text-start leading-tight lg:leading-tight block sm:hidden">
              Transform{" "}
              <span className="text-primary">Patient Recruitment</span> with
              Precision and Speed
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm font-normal mb-10 mt-4 text-center sm:text-start">
              Streamline your clinical trial recruitment with Kitsa's AI-powered
              pre-screening, ensuring you find eligible patients faster and more
              accurately.
            </p>
            <div className="flex justify-start">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                  paddingTop: "2px",
                }}
              >
                Contact Us
              </button>
            </div>
          </div>

          {/* Same content for small screens only - at the top */}
          <div className="flex flex-col justify-center p-6 sm:hidden">
            <h2 className="text-2xl font-semibold text-black dark:text-white text-center leading-tight">
              Transform{" "}
              <span className="text-primary">Patient Recruitment</span> with
              Precision and Speed
            </h2>
            <p className="text-black dark:text-white text-sm font-normal mb-0 md:mb-10 mt-4 text-center">
              Streamline your clinical trial recruitment with Kitsa's AI-powered
              pre-screening, ensuring you find eligible patients faster and more
              accurately.
            </p>
          </div>

          {/* Cards section for medium and large screens */}
          <div className="lg:col-span-6 justify-center relative hidden sm:flex">
            <div className="grid grid-cols-2 p-4 w-full relative">
              {/* Central plus divider (horizontal and vertical lines with gradient) */}
              <div className="absolute inset-0 flex justify-center">
                {/* Vertical gradient line */}
                <div className="w-px h-full bg-gradient-to-t from-transparent via-gray-300 to-transparent"></div>
              </div>
              <div className="absolute inset-0 flex items-center">
                {/* Horizontal gradient line */}
                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
              </div>

              {/* Card 1 - Top Left */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <Image
                    src="/images/Sites/recruitment-1.png"
                    alt="nothing"
                    width={40}
                    height={40}
                    className="max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-medium">
                  No Overlooked Patients
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                  Identify all eligible patients with AI-driven accuracy,
                  ensuring no one is missed.
                </p>
              </div>

              {/* Card 2 - Top Right */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <Image
                    src="/images/Sites/recruitment-2.png"
                    alt="nothing"
                    width={40}
                    height={40}
                    className="max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-medium">Reduced Workload</h3>
                <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                  Streamline patient recruitment workflows & allow teams to
                  focus on critical trial activities.
                </p>
              </div>

              {/* Card 3 - Bottom Left */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <Image
                    src="/images/Sites/recruitment-3.png"
                    alt="nothing"
                    width={40}
                    height={40}
                    className="max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-medium">Accelerated Success</h3>
                <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                  Start trials sooner with pre-qualified patients ready for
                  enrollment on day zero.
                </p>
              </div>

              {/* Card 4 - Bottom Right */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <Image
                    src="/images/Sites/recruitment-4.png"
                    alt="nothing"
                    width={40}
                    height={40}
                    className="max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-medium">Improved Inclusion</h3>
                <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                  Enhance trial diversity by identifying & including
                  underrepresented patient populations.
                </p>
              </div>
            </div>
          </div>

          {/* Cards for small screens with the new format */}
          <div className="flex flex-col gap-2 px-4 sm:hidden">
            {/* Card 1 */}
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col"
              style={{
                height: "158px",
                padding: "24px 16px",
                borderRadius: "8px",
              }}
            >
              <div className="text-2xl mb-3">
                <Image
                  src="/images/Sites/recruitment-1.png"
                  alt="recruitment-1"
                  width={40}
                  height={40}
                  className="max-w-full object-contain"
                />
              </div>
              <h3 className="text-base font-medium text-black dark:text-white mb-1">
                No Overlooked Patients
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Identify all eligible patients with AI-driven accuracy, ensuring
                no one is missed.
              </p>
            </div>

            {/* Card 2 */}
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col"
              style={{
                height: "158px",
                padding: "24px 16px",
                borderRadius: "8px",
              }}
            >
              <div className="text-2xl mb-3">
                <Image
                  src="/images/Sites/recruitment-2.png"
                  alt="recruitment-2"
                  width={40}
                  height={40}
                  className="max-w-full object-contain"
                />
              </div>
              <h3 className="text-base font-medium text-black dark:text-white mb-1">
                Reduced Workload
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Streamline patient recruitment workflows & allow teams to focus
                on critical trial activities.
              </p>
            </div>

            {/* Card 3 */}
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col"
              style={{
                height: "158px",
                padding: "24px 16px",
                borderRadius: "8px",
              }}
            >
              <div className="text-2xl mb-3">
                <Image
                  src="/images/Sites/recruitment-3.png"
                  alt="recruitment-3"
                  width={40}
                  height={40}
                  className="max-w-full object-contain"
                />
              </div>
              <h3 className="text-base font-medium text-black dark:text-white mb-1">
                Accelerated Success
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Start trials sooner with pre-qualified patients ready for
                enrollment on day zero.
              </p>
            </div>

            {/* Card 4 */}
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col"
              style={{
                height: "158px",
                padding: "24px 16px",
                borderRadius: "8px",
              }}
            >
              <div className="text-2xl mb-3">
                <Image
                  src="/images/Sites/recruitment-4.png"
                  alt="recruitment-4"
                  width={40}
                  height={40}
                  className="max-w-full object-contain"
                />
              </div>
              <h3 className="text-base font-medium text-black dark:text-white mb-1">
                Improved Inclusion
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Enhance trial diversity by identifying & including
                underrepresented patient populations.
              </p>
            </div>
          </div>

          {/* Button only for small screens - below the cards */}
          <div className="flex justify-center sm:hidden">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
                paddingTop: "2px",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreScreeningPatientRecruitment;
