import React, { FC } from "react";
import { Metadata } from "next";
import { LeadershipTeamsData, AdvosoryTeamsData } from "@/app/(site)/data";

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  keywords: [
    "Meet Our Team",
    "Leadership",
    "Ajay Nyamati",
    "Rohit Banga",
    "Advisory",
    "Tracy Harman Blumenfeld",
    "Kashinath Yadalam",
    "Deepak Behera",
  ],
  openGraph: {
    url: "https://kitsa.site",
    type: "website",
    title: "Kitsa",
    description: "Making clinical trials accessible to anyone, anywhere!",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.site",
  },
};

const AboutUs: FC = () => {
  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center items-center p-6">
            <h2 className="text-3xl lg:text-5xl font-semibold text-high dark:text-white text-center">
              Meet <span className="text-primary">Our Team</span>
            </h2>
          </div>
          <div className="lg:col-span-5 hidden lg:flex justify-center relative h-64 w-full">
            {/* Image hidden on mobile, visible on md and up screens */}
            <img
              src="/images/AboutUs/meet-our-team-2.png"
              alt="Team member"
              className="w-auto h-auto max-w-full max-h-full object-contain absolute inset-0"
            />
          </div>
        </div>
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-primary dark:text-white whitespace-nowrap">
              Leadership
            </h2>
            <div className="ml-32 h-0.5 bg-primary w-24 sm:w-32 md:w-40"></div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 md:gap-10 lg:gap-20 pb-8">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-20">
            {LeadershipTeamsData?.map((item, index) => (
              <div
                key={index}
                className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-0 md:gap-1"
              >
                <div className="w-full sm:col-span-4 lg:col-span-5 flex items-start justify-center sm:justify-start pr-2 mb-4 sm:mb-0">
                  <div className="w-auto">
                    <img
                      src={item.imgSrc}
                      alt={item.name}
                      className="w-auto h-auto max-w-full max-h-[251px]"
                    />
                  </div>
                </div>
                <div className="w-full sm:col-span-8 lg:col-span-7 flex flex-col justify-center items-center text-center">
                  <h2 className="text-xl lg:text-2xl font-semibold text-high dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-primary text-base font-normal mb-3">
                    {item.role}
                  </p>
                  <p className="text-high dark:text-white md:text-base font-normal mb-10 mt-2 text-start">
                    {item.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-primary dark:text-white whitespace-nowrap">
              Advisory
            </h2>
            <div className="ml-36 h-0.5 bg-primary w-24 sm:w-32 md:w-40"></div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 md:gap-10 lg:gap-20 pb-16">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-20">
            {AdvosoryTeamsData?.map((item, index) => (
              <div
                key={index}
                className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-0 md:gap-1"
              >
                <div className="w-full sm:col-span-4 lg:col-span-5 flex items-start justify-center sm:justify-start pr-2 mb-4 sm:mb-0">
                  <div className="w-auto">
                    <img
                      src={item.imgSrc}
                      alt={item.name}
                      className="w-auto h-auto max-w-full max-h-[251px]"
                    />
                  </div>
                </div>
                <div className="w-full sm:col-span-8 lg:col-span-7 flex flex-col justify-center items-center text-center">
                  <h2 className="text-xl lg:text-2xl font-semibold text-high dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-primary text-base font-normal mb-3">
                    {item.role}
                  </p>
                  <p className="text-high dark:text-white md:text-base font-normal mb-10 mt-2 text-start">
                    {item.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
