"use client";

const PreScreeningDayZero = () => {
  return (
    <section className="relative pt-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Heading - shown on all screen sizes */}
          <div className="lg:col-span-6 flex flex-col justify-center p-6">
            <h2 className="text-2-5xl font-semibold text-high dark:text-white text-center sm:text-start leading-tight lg:leading-tight hidden sm:block">
              How do we match Clinical Trials with the Right Patients on{" "}
              <span className="text-primary">Day Zero</span>?
            </h2>
            <h2 className="text-2xl font-semibold text-high dark:text-white text-center sm:text-start leading-tight lg:leading-tight block sm:hidden">
              How do we match Clinical Trials with the Right Patients on{" "}
              <span className="text-primary">Day Zero</span>?
            </h2>
            <div className="mt-auto w-full flex justify-end">
              <img
                src="/images/line-stroke.svg"
                alt="line-stroke-day-zero"
                className="w-auto h-auto max-w-[64px] max-h-[12px] mr-8 sm:mr-32"
              />
            </div>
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
                  <img
                    src="/images/Sites/day-zero-icon-1.svg"
                    alt="AI-Powered Icon"
                    className="w-auto h-auto max-w-[40px] max-h-[40px]"
                  />
                </div>
                <h3 className="text-base font-medium">AI-Powered</h3>
                <p className="text-low dark:text-gray-300 text-xs mt-1">
                  Identify eligible patients with over 90% accuracy
                </p>
              </div>

              {/* Card 2 - Top Right */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <img
                    src="/images/Sites/day-zero-icon-2.svg"
                    alt="CRC Validation Icon"
                    className="w-auto h-auto max-w-[40px] max-h-[40px]"
                  />
                </div>
                <h3 className="text-base font-medium">
                  Experienced CRC Validation
                </h3>
                <p className="text-low dark:text-gray-300 text-xs mt-1">
                  Human in the loop ensures reliability
                </p>
              </div>

              {/* Card 3 - Bottom Left */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <img
                    src="/images/Sites/day-zero-icon-3.svg"
                    alt="EHR Integration Icon"
                    className="w-auto h-auto max-w-[40px] max-h-[40px]"
                  />
                </div>
                <h3 className="text-base font-medium">
                  Seamless EHR Integration
                </h3>
                <p className="text-low dark:text-gray-300 text-xs mt-1">
                  Connect directly with your EHR system
                </p>
              </div>

              {/* Card 4 - Bottom Right */}
              <div className="p-4 flex flex-col justify-center">
                <div className="text-2xl mb-3">
                  <img
                    src="/images/Sites/day-zero-icon-4.svg"
                    alt="HIPAA Compliant Icon"
                    className="w-auto h-auto max-w-[40px] max-h-[40px]"
                  />
                </div>
                <h3 className="text-base font-medium">
                  HIPAA Compliant Platform
                </h3>
                <p className="text-low dark:text-gray-300 text-xs mt-1">
                  Secure by Design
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
                <img
                  src="/images/Sites/day-zero-icon-1.svg"
                  alt="AI-Powered Icon"
                  className="w-auto h-auto max-w-[40px] max-h-[40px]"
                />
              </div>
              <h3 className="text-base font-medium text-high dark:text-white mb-1">
                AI-Powered
              </h3>
              <p className="text-xs text-low dark:text-gray-300">
                Identify eligible patients with over 90% accuracy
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
                <img
                  src="/images/Sites/day-zero-icon-2.svg"
                  alt="CRC Validation Icon"
                  className="w-auto h-auto max-w-[40px] max-h-[40px]"
                />
              </div>
              <h3 className="text-base font-medium text-high dark:text-white mb-1">
                Experienced CRC Validation
              </h3>
              <p className="text-xs text-low dark:text-gray-300">
                Human in the loop ensures reliability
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
                <img
                  src="/images/Sites/day-zero-icon-3.svg"
                  alt="EHR Integration Icon"
                  className="w-auto h-auto max-w-[40px] max-h-[40px]"
                />
              </div>
              <h3 className="text-base font-medium text-high dark:text-white mb-1">
                Seamless EHR Integration
              </h3>
              <p className="text-xs text-low dark:text-gray-300">
                Connect directly with your EHR system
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
                <img
                  src="/images/Sites/day-zero-icon-4.svg"
                  alt="HIPAA Compliant Icon"
                  className="w-auto h-auto max-w-[40px] max-h-[40px]"
                />
              </div>
              <h3 className="text-base font-medium text-high dark:text-white mb-1">
                HIPAA Compliant Platform
              </h3>
              <p className="text-xs text-low dark:text-gray-300">
                Secure by Design
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreScreeningDayZero;
