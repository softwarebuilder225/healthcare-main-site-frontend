import React, { FC } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useNavigation } from "@/context/NavigationContext";

const Footer: FC = () => {
  const { setIsNavigating } = useNavigation();

  const handleClick = () => {
    setIsNavigating(true);
  };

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
                  <Link
                    to="/"
                    className="text-white hover:text-primary text-sm"
                    onClick={handleClick}
                  >
                    Home
                  </Link>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Link
                    to="/about-us/"
                    className="text-white hover:text-primary text-sm"
                    onClick={handleClick}
                  >
                    Team
                  </Link>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Link
                    to="/contact/"
                    className="text-white hover:text-primary text-sm"
                    onClick={handleClick}
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
            <div className="">
              <h4 className="text-primary mb-4 md:mb-9 font-semibold text-base">
                Sites
              </h4>
              <ul>
                <li className="pb-5 flex items-center gap-3">
                  <Link
                    to="/sites/"
                    className="text-white hover:text-primary text-sm"
                    onClick={handleClick}
                  >
                    Pre-Screening
                  </Link>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Link
                    to="/sites/"
                    className="text-white hover:text-primary text-sm"
                    onClick={handleClick}
                  >
                    ARK Clinical Trials
                  </Link>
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
                  <a
                    href="mailto:contact@kitsa.com"
                    className="text-white hover:text-primary text-sm"
                  >
                    Protocol Feasibility
                  </a>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <a
                    href="tel:+19082802100"
                    className="text-white hover:text-primary text-sm"
                  >
                    Site Selection
                  </a>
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
                  <a
                    href="mailto:contact@kitsa.com"
                    className="text-white hover:text-primary text-sm"
                  >
                    contact@kitsa.com
                  </a>
                </li>
                <li className="pb-5 flex items-center gap-3">
                  <Icon
                    icon="material-symbols:call-outline"
                    width="20"
                    height="20"
                    className="text-white"
                  />
                  <a
                    href="tel:+19082802100"
                    className="text-white hover:text-primary text-sm"
                  >
                    +1 908 280 2100
                  </a>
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
              <Link
                to="/"
                className="flex items-center text-high dark:text-white text-2xl font-semibold gap-4"
                onClick={handleClick}
              >
                <div className="w-auto h-auto">
                  <img
                    src="/images/Logo/logo.png"
                    alt="logo"
                    className="w-[100px] md:w-[110px] lg:w-[120px] h-auto"
                    style={{ objectFit: "contain" }}
                  />
                </div>
              </Link>
              <p className="text-sm text-white px-5 border-r border-grey/15 border-white/15">
                © 2025 Kitsa Inc. All Rights Reserved
              </p>
              <Link
                to="/privacy-policy/"
                className="text-sm text-white px-5 border-r border-grey/15 border-white/15 hover:text-primary"
                onClick={handleClick}
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy policy
              </Link>
              <Link
                to="/terms-and-conditions/"
                className="text-sm text-white px-5 hover:text-primary"
                onClick={handleClick}
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms & conditions
              </Link>
            </div>
            <div className="flex gap-6 items-center">
              <a
                href="https://www.facebook.com/kitsaai"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:facebook-f"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
              <a
                href="https://www.instagram.com/kitsa.com/"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:instagram"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
              <a
                href="https://www.linkedin.com/company/kitsa"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:linkedin"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
            </div>
          </div>

          {/* For small screens - vertical stacked layout in the specified order */}
          <div className="flex flex-col md:hidden w-full">
            {/* Logo - centered */}
            <div className="flex px-2 mb-6">
              <Link
                to="/"
                className="flex items-center text-high dark:text-white text-2xl font-semibold"
                onClick={handleClick}
              >
                <div className="w-auto h-auto">
                  <img
                    src="/images/Logo/logo.png"
                    alt="logo"
                    className="w-[80px] h-auto sm:w-[100px]"
                    style={{ objectFit: "contain" }}
                  />
                </div>
              </Link>
            </div>

            {/* Social Media Icons - centered */}
            <div className="flex px-2 gap-6 items-center mb-6">
              <a
                href="https://www.facebook.com/kitsaai"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:facebook-f"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
              <a
                href="https://www.instagram.com/kitsa.com/"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:instagram"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
              <a
                href="https://www.linkedin.com/company/kitsa"
                className="group bg-white/50 hover:bg-primary rounded-full shadow-xl p-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="fa6-brands:linkedin"
                  width="16"
                  height="16"
                  className="group-hover:text-white text-high"
                />
              </a>
            </div>

            {/* Text content - left aligned */}
            <div className="flex flex-col px-2">
              {/* Privacy Policy */}
              <Link
                to="/privacy-policy/"
                className="text-sm text-white hover:text-primary mb-3 text-left"
                onClick={handleClick}
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy policy
              </Link>

              {/* Terms & Conditions */}
              <Link
                to="/terms-and-conditions/"
                className="text-sm text-white hover:text-primary mb-3 text-left"
                onClick={handleClick}
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms & conditions
              </Link>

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