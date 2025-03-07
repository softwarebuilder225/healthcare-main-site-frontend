import React, { FC } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";

const Footer: FC = () => {
  return (
    <footer className="pt-10 md:pt-16 bg-darkmode footer-section">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-8 md:pb-16">
          {/* First section - Links and Sites */}
          <div className="grid grid-cols-2 gap-6 md:gap-10">
            <div className="">
              <h4 className="text-primary mb-4 md:mb-9 font-semibold text-base">
                Links
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="/"
                    className="text-white hover:text-primary text-sm"
                  >
                    Home
                  </NextLink>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="/about-us/"
                    className="text-white hover:text-primary text-sm"
                  >
                    Team
                  </NextLink>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="/contact/"
                    className="text-white hover:text-primary text-sm"
                  >
                    Contact Us
                  </NextLink>
                </li>
              </ul>
            </div>
            <div className="">
              <h4 className="text-primary mb-4 md:mb-9 font-semibold text-base">
                Sites
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="/sites/"
                    className="text-white hover:text-primary text-sm"
                  >
                    Pre-Screening
                  </NextLink>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="/sites/"
                    className="text-white hover:text-primary text-sm"
                  >
                    ARK Clinical Trials
                  </NextLink>
                </li>
              </ul>
            </div>
          </div>

          {/* Second section - Sponsors and Contact Us */}
          <div className="grid grid-cols-2 gap-6 md:gap-10">
            <div className="">
              <h4 className="text-primary mb-4 md:mb-9 font-semibold text-base">
                Sponsors
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="mailto:contact@kitsa.ai"
                    className="text-white hover:text-primary text-sm"
                  >
                    Protocol Feasibility
                  </NextLink>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <NextLink
                    href="tel:+19082802100"
                    className="text-white hover:text-primary text-sm"
                  >
                    Site Selection
                  </NextLink>
                </li>
              </ul>
            </div>
            <div className="">
              <h4 className="text-primary mb-4 md:mb-9 font-semibold text-base">
                Contact Us
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <Icon
                    icon="material-symbols:mail-outline"
                    width="20"
                    height="20"
                    className="text-white"
                  />
                  <NextLink
                    href="mailto:contact@kitsa.ai"
                    className="text-white hover:text-primary text-sm"
                  >
                    contact@kitsa.ai
                  </NextLink>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Icon
                    icon="material-symbols:call-outline"
                    width="20"
                    height="20"
                    className="text-white"
                  />
                  <NextLink
                    href="tel:+19082802100"
                    className="text-white hover:text-primary text-sm"
                  >
                    +1 908 280 2100
                  </NextLink>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom section with logo, copyright, and social links */}
        <div className="border-t border-grey/15 border-white/15 py-6 md:py-10">
          {/* For medium and large screens - horizontal layout */}
          <div className="hidden md:flex justify-between items-center">
            <div className="flex flex-wrap justify-center items-center">
              <NextLink
                href="/"
                className="flex items-center text-black dark:text-white text-2xl font-semibold gap-4"
              >
                <div className="w-auto h-auto">
                  <Image
                    src="/images/Logo/logo.png"
                    alt="logo"
                    width={120}
                    height={50}
                    className="w-[100px] md:w-[110px] lg:w-[120px] h-auto"
                    style={{ objectFit: "contain" }}
                    quality={100}
                    priority
                  />
                </div>
              </NextLink>
              <p className="text-sm text-white px-5 border-r border-grey/15 border-white/15">
                © 2025 Kitsa Inc. All Rights Reserved
              </p>
              <NextLink
                href="/privacy-policy/"
                className="text-sm text-white px-5 border-r border-grey/15 border-white/15 hover:text-primary"
                target="_blank"
              >
                Privacy policy
              </NextLink>
              <NextLink
                href="/terms-and-conditions/"
                className="text-sm text-white px-5 hover:text-primary"
                target="_blank"
              >
                Terms & conditions
              </NextLink>
            </div>
            <div className="flex gap-6 items-center">
              <NextLink
                href="https://www.facebook.com/kitsaai"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:facebook-f"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
              <NextLink
                href="https://www.instagram.com/kitsa.ai/"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:instagram"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
              <NextLink
                href="https://www.linkedin.com/company/kitsa"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:linkedin"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
            </div>
          </div>

          {/* For small screens - vertical stacked layout in the specified order */}
          <div className="flex flex-col md:hidden w-full">
            {/* Logo - centered */}
            <div className="flex px-2 mb-6">
              <NextLink
                href="/"
                className="flex items-center text-black dark:text-white text-2xl font-semibold"
              >
                <div className="w-auto h-auto">
                  <Image
                    src="/images/Logo/logo.png"
                    alt="logo"
                    width={80}
                    height={50}
                    className="w-[80px] h-auto sm:w-[100px]"
                    style={{ objectFit: "contain" }}
                    quality={100}
                    priority
                  />
                </div>
              </NextLink>
            </div>

            {/* Social Media Icons - centered */}
            <div className="flex px-2 gap-6 items-center mb-6">
              <NextLink
                href="https://www.facebook.com/kitsaai"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:facebook-f"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
              <NextLink
                href="https://www.instagram.com/kitsa.ai/"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:instagram"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
              <NextLink
                href="https://www.linkedin.com/company/kitsa"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
              >
                <Icon
                  icon="fa6-brands:linkedin"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-black"
                />
              </NextLink>
            </div>

            {/* Text content - left aligned */}
            <div className="flex flex-col px-2">
              {/* Privacy Policy */}
              <NextLink
                href="/privacy-policy/"
                className="text-sm text-white hover:text-primary mb-3 text-left"
              >
                Privacy policy
              </NextLink>

              {/* Terms & Conditions */}
              <NextLink
                href="/terms-and-conditions/"
                className="text-sm text-white hover:text-primary mb-3 text-left"
                target="_blank"
              >
                Terms & conditions
              </NextLink>

              {/* Copyright */}
              <p className="text-sm text-white text-left">
                © 2025 Kitsa Inc. All Rights Reserved
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
