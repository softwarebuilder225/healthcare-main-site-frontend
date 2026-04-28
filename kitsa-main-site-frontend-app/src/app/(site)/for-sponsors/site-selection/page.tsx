"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage = () => {
  const router = useRouter();

  return (
    <>
      {/* Hero Section */}
      <section className="bg-[#EDF6FE] py-8 sm:py-12 lg:py-16 mt-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[90%]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-4 sm:space-y-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-kitsa-navy leading-tight text-center sm:text-left">
                  Site Selection, Reinvented
                  <br className="hidden md:inline" />
                  {" "}Through a Unique Market
                  <br className="hidden md:inline" />
                  {" "}Network & AgenticAI
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-foreground leading-relaxed max-w-xl text-center sm:text-left mx-auto sm:mx-0">
                  Access every active site in the U.S., enriched with deep data and powered by trained AgenticAI, precisely matching your protocol to the right sites in 50% less time and at lower cost.
                </p>
                <div className="pt-2 flex justify-center sm:justify-start">
                  <Button
                    title="Get Started"
                    variant="secondary"
                    onClick={() => router.push("/contact")}
                  />
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="flex justify-center lg:justify-end mt-8 lg:mt-0">
              <div className="relative w-full max-w-[320px] sm:max-w-md lg:max-w-none h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px]">
                {/* Main Monitor - Background */}
                <div className="absolute top-0 right-0 w-[85%] sm:w-[80%] lg:w-[85%] z-10">
                  <Image
                    src="/images/Sponsors/site-selection-main-hero.png"
                    alt="Site-Selection-Main-Monitor"
                    width={600}
                    height={350}
                    className="rounded-xl sm:rounded-2xl w-full h-auto"
                    priority
                  />
                </div>

                {/* Tablet - Middle Layer */}
                <div className="absolute bottom-8 sm:bottom-12 left-0 w-[42%] sm:w-[38%] lg:w-[40%] z-20">
                  <Image
                    src="/images/Sponsors/site-selection-small-hero.png"
                    alt="Site-Selection-Small-Hero"
                    width={300}
                    height={220}
                    className="rounded-lg w-full h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-2 sm:py-4 lg:py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="bg-[#F8FBFF] rounded-2xl py-4 px-4 sm:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {[
                "Site Owned Profiles",
                "Census Data",
                "SDOH",
                "Disease Heat Map",
                "Equipment",
                "Site Staff"
              ].map((feature, index) => (
                <button
                  key={index}
                  className="bg-card rounded-xl h-[45px] px-8 flex items-center justify-center hover:bg-muted-foreground/30 hover:shadow-md transition-all group"
                >
                  <p className="text-primary text-base font-medium whitespace-nowrap group-hover:text-white transition-colors">
                    {feature}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Site Selection Process Section */}
      <section className="bg-card py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1e3a8a] mb-4">
              Site Selection Process
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Follow these four essential steps to identify and secure the best site for you
            </p>
          </div>

          {/* Process Steps */}
          <div className="w-full flex justify-center">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[600px] sm:min-w-[700px] md:min-w-0 md:w-full">
                <Image
                  src="/images/Sponsors/site-selection-process.png"
                  alt="Site-Selection-Process"
                  width={1400}
                  height={800}
                  className="rounded-xl sm:rounded-2xl w-full h-auto"
                  priority
                />
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center mt-12 sm:mt-16">
            <Button
              title="Start Site Selection Journey"
              variant="secondary"
              onClick={() => router.push("https://meet.kitsa.com/site-selection-demo")}
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default ClinicalTrialRecruitmentSoftwareForScreeningSuccessPage;