"use client";
import Image from "next/image";
import { HomeCardData } from "@/app/api/data";

const Landing = () => {
  return (
    <section id="home-section" className="home-section">
      <div className="container mx-auto px-4 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="col-span-6" style={{ padding: "5.82% 0" }}>
            <h2 className="text-4-5xl font-semibold mb-5 text-black dark:text-white md:4px lg:text-start text-center">
              Making <span style={{ color: "#309ce1" }}>clinical trials</span>{" "}
              accessible to anyone, anywhere!
            </h2>
            <p className="text-black/55 dark:text-white/50 lg:text-lg font-normal mb-10 lg:text-start text-center">
              Just <span style={{ color: "#309ce1" }}>3%</span> of the nation’s
              physicians and patients take part in clinical trial research that
              leads to new therapies. Nearly 80% of clinical trials fail to meet
              enrollment timelines often contributing to costly delays.
            </p>
            <div className="md:flex align-middle justify-center lg:justify-start responsive_shadow">
              <div className="container mx-auto">
                <div className="grid sm:grid-cols-1 lg:grid-cols-3 gap-y-20 gap-x-5">
                  {HomeCardData.map((items, i) => (
                    <div
                      className="relative from-black/5 to-white dark:from-white/5 dark:to-black"
                      key={i}
                    >
                      <div className="work-img-bg flex justify-center items-center absolute left-0 right-0 mx-auto">
                        <Image
                          src={items.imgSrc}
                          alt={items.heading}
                          width={50}
                          height={70}
                          style={{ width: 'auto', height: 'auto' }}
                          className="mx-auto"
                        />
                      </div>
                      <h3 className="text-base text-black dark:text-white font-semibold text-center mt-20">
                        {items.heading}
                      </h3>
                      <p className="text-sm font-normal text-black/50 dark:text-white/50 text-center mt-2">
                        {items.subheading}
                      </p>
                      {i === 0 && (
                        <p className="text-black/55 dark:text-white/50 lg:text-xs font-normal mb-8 mt-8 text-center">
                        <em>
                          *as per{" "}
                          <a
                            href="http://www.clinicaltrials.gov"
                            className="text-primary hover:underline"
                          >
                            clinicaltrials.gov
                          </a>
                        </em>
                      </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-6 flex justify-center relative items-center">
          <Image
              src="/images/Landing/banner-image.png"
              alt="nothing"
              width={1000}
              height={805}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Landing;
