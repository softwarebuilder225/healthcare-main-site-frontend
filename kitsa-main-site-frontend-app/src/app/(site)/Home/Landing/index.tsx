"use client";
import { HomeCardData } from "@/app/(site)/data";

const Landing = () => {
  return (
    <section id="home-section">
      <div className="container mx-auto px-4 pt-0 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="col-span-6" style={{ padding: "5.82% 0" }}>
            <h2
              className="text-h2 font-semibold mb-5 text-high dark:text-white text-start text-center hidden sm:block"
              style={{ lineHeight: "120%" }}
            >
              Making <span className="text-primary">clinical trials</span>{" "}
              accessible to anyone, anywhere!
            </h2>
            <h2
              className="text-2-5xl font-semibold mb-5 text-high dark:text-white text-start block sm:hidden"
              style={{ lineHeight: "120%" }}
            >
              Making <span className="text-primary">clinical trials</span>{" "}
              accessible to anyone, anywhere!
            </h2>
            <p className="text-low dark:text-white/50 text-base font-normal mb-10 text-start">
              Just <span className="text-primary">3%</span> of the nation's
              physicians and patients take part in clinical trial research that
              leads to new therapies. Nearly <span className="text-primary">80%</span> of clinical trials fail to meet
              enrollment timelines often contributing to costly delays.
            </p>

            {/* Image shown only on small screens, aligned with the paragraph above */}
            <div className="block sm:hidden mb-10">
              <img
                src="/images/Landing/banner-image.png"
                alt="Clinical trials illustration"
                className="w-auto h-auto max-w-full mx-auto"
              />
            </div>

            <div className="container mx-auto">
              <div className="grid grid-cols-3 lg:grid-cols-3 gap-y-20">
                {HomeCardData.map((items, i) => (
                  <div className="relative" key={i}>
                    <div className="work-img-bg flex justify-center items-center absolute left-0 right-0 mx-auto">
                      <img
                        src={items.imgSrc}
                        alt={items.heading}
                        className="mx-auto w-auto h-auto max-w-[48px] max-h-[48px]"
                      />
                    </div>
                    <h3 className="text-h4 text-high-light dark:text-white font-semibold text-center mt-20 hidden sm:block">
                      {items.heading}
                    </h3>
                    <h3 className="text-sm text-high-light dark:text-white font-semibold text-center mt-16 block sm:hidden">
                      {items.heading}
                    </h3>

                    <p className="text-base font-normal text-mid-light dark:text-white/50 text-center mt-2 hidden sm:block">
                      {items.subheading}
                    </p>
                    <p className="text-xs font-normal text-mid-light dark:text-white/50 text-center mt-2 block sm:hidden">
                      {items.subheading}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Image for medium and large screens only */}
          <div className="col-span-6 hidden sm:flex justify-center relative items-center">
            <img
              src="/images/Landing/banner-image.png"
              alt="Clinical trials illustration"
              className="w-auto h-auto max-w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Landing;
