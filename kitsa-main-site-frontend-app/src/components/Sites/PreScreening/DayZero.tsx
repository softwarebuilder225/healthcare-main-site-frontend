"use client";
import Image from "next/image";

const PreScreeningDayZero = () => {
  return (
    <section className="relative pt-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 flex flex-col justify-center p-6">
            <h2 className="text-2xl lg:text-4xl font-semibold text-black dark:text-white text-start leading-tight lg:leading-tight">
              How do we match Clinical Trials with the Right Patients on{" "}
              <span className="text-primary">Day Zero</span>?
            </h2>
          </div>
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="grid grid-cols-2 p-4 w-full max-w-md relative">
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
              <div className="p-6 flex items-center justify-center">
                <span className="text-2xl text-primary">+</span>
              </div>

              {/* Card 2 - Top Right */}
              <div className="p-6 flex items-center justify-center">
                <span className="text-2xl text-primary">+</span>
              </div>

              {/* Card 3 - Bottom Left */}
              <div className="p-6 flex items-center justify-center">
                <span className="text-2xl text-primary">+</span>
              </div>

              {/* Card 4 - Bottom Right */}
              <div className="p-6 flex items-center justify-center">
                <span className="text-2xl text-primary">+</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreScreeningDayZero;
