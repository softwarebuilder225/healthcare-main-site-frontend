"use client";
import React, { FC } from "react";
import Image from "next/image";
import { TeamsData } from "@/app/api/data";

const AboutUs: FC = () => {
  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mt-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-10 lg:gap-16 pb-16">
          <div className="company-section text-center sm:text-center md:text-right flex justify-center md:justify-end">
            <div className="w-[328px] h-[205px] relative">
              <Image
                src="/images/AboutUs/meet-our-team-1.png"
                alt="Team member"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 328px"
              />
            </div>
          </div>
          <div className="information-section text-center flex flex-col justify-center">
            <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white">
              Meet <span className="text-primary">Our Team</span>
            </h2>
            <p className="text-black dark:text-white text-lg font-normal mb-3">
              A passionate group of Innovators
            </p>
          </div>
          <div className="more-section text-center sm:text-center md:text-left flex justify-center md:justify-start">
            <div className="w-[328px] h-[205px] relative">
              <Image
                src="/images/AboutUs/meet-our-team-2.png"
                alt="Team member"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 328px"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 md:gap-10 lg:gap-20 pb-16 mt-20">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-20">
            {TeamsData?.map((item, index) => (
              <div
                key={index}
                className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-0 md:gap-1"
              >
                <div className="w-full sm:col-span-4 lg:col-span-5 flex items-start justify-center sm:justify-start pr-2 mb-4 sm:mb-0">
                  <div className="w-auto">
                    <Image
                      src={item.imgSrc}
                      alt={item.imgSrc}
                      width={187}
                      height={251}
                      className="max-w-full object-contain"
                    />
                  </div>
                </div>
                <div className="w-full sm:col-span-8 lg:col-span-7 flex flex-col justify-center">
                  <h2 className="text-xl lg:text-2xl font-semibold text-black dark:text-white text-center sm:text-start">
                    {item.name}
                  </h2>
                  <p className="text-primary text-base font-normal mb-3 text-center sm:text-start">
                    {item.role}
                  </p>
                  <p className="text-black dark:text-white md:text-base font-normal mb-10 text-center sm:text-start mt-2">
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
