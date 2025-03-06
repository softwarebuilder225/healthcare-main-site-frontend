"use client";
import Image from "next/image";

const PreScreeningPatientRecruitment = () => {
  return (
    <section className="relative p-0">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 flex flex-col justify-center p-6">
            <h2 className="text-2xl lg:text-4xl font-semibold text-black dark:text-white text-start leading-tight lg:leading-tight">
              Transform{" "}
              <span className="text-primary">Patient Recruitment</span> with
              Precision and Speed
            </h2>
            <p className="text-black dark:text-white lg:text-lg font-normal mb-10 mt-4">
              Streamline your clinical trial recruitment with Kitsa's AI-powered
              pre-screening, ensuring you find eligible patients faster and more
              accurately.
            </p>
            <div className="col-span-7 flex justify-start">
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

export default PreScreeningPatientRecruitment;
