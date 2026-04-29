"use client";

import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";

const SponsorHero = () => {
  const router = useRouter();

  return (
    <section className="main-section" id="pre-screening">
      <div className="container mx-auto px-4 flex flex-col items-center">
        <div className="text-center mb-4 w-full max-w-xl pt-14">
          <h2 className="text-[40px] leading-[1.3] font-bold text-kitsa-navy dark:text-white hidden sm:block">
            Find the Best Sites, Reach New Patient Populations
          </h2>
          <h3 className="text-[28px] leading-[1.3] font-semibold text-kitsa-navy dark:text-white block sm:hidden">
            Find the Best Sites, Reach New Patient Populations
          </h3>
        </div>
        <div className="text-center mb-8 w-full max-w-2xl">
          <p className="text-base font-normal text-muted-foreground dark:text-gray/300 mx-auto max-w-4xl mt-4 hidden sm:block">
            Empower rural and community healthcare providers for predictable
            trial success. Kitsa helps sponsors identify the perfect sites for
            their clinical trials.
          </p>
          <p className="text-sm font-normal text-muted-foreground dark:text-gray/300 mx-auto max-w-2xl mt-4 block sm:hidden">
            Empower rural and community healthcare providers for predictable
            trial success. Kitsa helps sponsors identify the perfect sites for
            their clinical trials.
          </p>
        </div>
        <div className="flex justify-center mb-14">
          <Button
            title="Get Started"
            variant="secondary"
            onClick={() => {
              router.push("/contact");
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default SponsorHero;
