"use client";

import Button from "@/components/ui/Button";

const PreScreeningMain = () => {
  return (
    <section className="main-section" id="pre-screening">
      <div className="container mx-auto px-4 flex flex-col items-center mt-14">
        <div className="text-center mb-14 w-full max-w-4xl">
          <h2 className="text-[40px] leading-[1.3] font-bold text-primary dark:text-white hidden sm:block">
            Empowering <span className="text-[#0057c2]">Clinical Trial</span>{" "}
            Sites
          </h2>
          <h3 className="text-[28px] leading-[1.3] font-semibold text-primary dark:text-white block sm:hidden">
            Empowering <span className="text-[#0057c2]">Clinical Trial</span>{" "}
            Sites
          </h3>
          <p className="text-base font-normal text-primary dark:text-gray/300 mx-auto max-w-4xl mt-4 hidden sm:block">
            Irrespective of size or location, Kitsa helps you integrate clinical
            trials into your standard of care and bring trials to your community
            through intuitive AI tools that augment your team and reduce
            workload.
          </p>
          <p className="text-sm font-normal text-primary dark:text-gray/300 mx-auto max-w-2xl mt-4 block sm:hidden">
            Irrespective of size or location, Kitsa helps you integrate clinical
            trials into your standard of care and bring trials to your community
            through intuitive AI tools that augment your team and reduce
            workload.
          </p>
          <div className="flex justify-center mt-6">
            <Button title="Get Started" variant="secondary" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreScreeningMain;
