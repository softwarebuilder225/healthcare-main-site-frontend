import React, { FC } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";

const Footer: FC = () => {
  return (
    <footer className="pt-10 md:pt-16 bg-darkmode footer-section">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-8 md:pb-16">
          <div>
            <h4 className="text-black text-white mb-4 md:mb-9 font-semibold text-xl">
              About Kitsa Inc.
            </h4>
            <p className="text-base font-medium text-white mt-5">
              Kitsa accelerates patient recruitment through it’s network of
              providers and cutting-edge automation of patient discovery for
              clinical trials. Through its self-service, HIPAA compliant
              platform and pharma relationships, it lowers the barrier for small
              providers and their patients to participate in Clinical Trials.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10">
            <div className="">
              <h4 className="text-black text-white mb-4 md:mb-9 font-semibold text-xl">
                Contact us
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <Icon
                    icon="material-symbols:mail-outline"
                    width="20"
                    height="20"
                    className="text-white"
                  />
                  <Link
                    href="mailto:contact@kitsa.ai"
                    className="text-white/70 hover:text-primary text-base"
                  >
                    contact@kitsa.ai
                  </Link>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Icon
                    icon="material-symbols:call-outline"
                    width="20"
                    height="20"
                    className="text-white"
                  />
                  <Link
                    href="tel:+19082802100"
                    className="text-white/70 hover:text-primary text-base"
                  >
                    +1 908 280 2100
                  </Link>
                </li>
              </ul>
            </div>
            <div className="">
              <h4 className="text-black text-white mb-4 md:mb-9 font-semibold text-xl">
                Follow us on
              </h4>
              <div className="flex gap-6 items-center">
                <Link
                  href="https://www.facebook.com/kitsaai"
                  className="group bg-white hover:bg-primary rounded-full shadow-xl p-3"
                  target="_blank"
                >
                  <Icon
                    icon="fa6-brands:facebook-f"
                    width="16"
                    height="16"
                    className=" group-hover:text-white text-black"
                  />
                </Link>
                <Link
                  href="https://www.linkedin.com/company/kitsa"
                  className="group bg-white hover:bg-primary rounded-full shadow-xl p-3"
                  target="_blank"
                >
                  <Icon
                    icon="fa6-brands:linkedin"
                    width="16"
                    height="16"
                    className=" group-hover:text-white text-black"
                  />
                </Link>
                <Link
                  href="https://www.instagram.com/kitsa.ai/"
                  className="group bg-white hover:bg-primary rounded-full shadow-xl p-3"
                  target="_blank"
                >
                  <Icon
                    icon="fa6-brands:instagram"
                    width="16"
                    height="16"
                    className=" group-hover:text-white text-black"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-grey/15 border-white/15 py-6 md:py-10 flex justify-center items-center">
          <div className="flex flex-wrap justify-center items-center">
            <p className="text-sm text-white/70 dark:text-white/70 px-5 border-r border-grey/15 border-white/15 mb-3 md:mb-0">
              © 2025 Kitsa Inc. All Rights Reserved
            </p>
            <Link
              href="/privacy-policy.html"
              className="text-sm text-white/70 dark:text-white/70 px-5 border-r border-grey/15 border-white/15 hover:text-primary mb-3 md:mb-0"
              target="_blank"
            >
              Privacy policy
            </Link>
            <Link
              href="/terms-and-conditions.html"
              className="text-sm text-white/70 dark:text-white/70 px-5 hover:text-primary mb-3 md:mb-0"
              target="_blank"
            >
              Terms & conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
