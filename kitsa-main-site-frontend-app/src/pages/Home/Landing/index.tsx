"use client";
import { HomeCardData } from "@/api/data";

const Landing = () => {
  return (
    <section id="home-section">
      <div className="container mx-auto px-4 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="col-span-6" style={{ padding: "5.82% 0" }}>
            <h2 className="text-4xl font-semibold mb-5 text-high dark:text-white md:4px lg:text-start text-center">
              Making <span className="text-primary">clinical trials</span>{" "}
              accessible to anyone, anywhere!
            </h2>
            <p className="text-low dark:text-white/50 text-base font-normal mb-10 lg:text-start text-center">
              Just <span className="text-primary">3%</span> of the nation's
              physicians and patients take part in clinical trial research that
              leads to new therapies. Nearly 80% of clinical trials fail to meet
              enrollment timelines often contributing to costly delays.
            </p>
            <div className="container mx-auto">
              <div className="grid sm:grid-cols-1 lg:grid-cols-3 gap-y-20 gap-x-5">
                {HomeCardData.map((items, i) => (
                  <div
                    className="relative from-black/5 to-white dark:from-white/5 dark:to-black"
                    key={i}
                  >
                    <div className="work-img-bg flex justify-center items-center absolute left-0 right-0 mx-auto">
                      <img
                        src={items.imgSrc}
                        alt={items.heading}
                        className="mx-auto w-auto h-auto max-w-[48px] max-h-[48px]"
                      />
                    </div>
                    <h3 className="text-h4 text-high-light dark:text-white font-semibold text-center mt-20">
                      {items.heading}
                    </h3>
                    <p className="text-base font-normal text-low dark:text-white/50 text-center mt-2">
                      {items.subheading}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="col-span-6 flex justify-center relative items-center">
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
