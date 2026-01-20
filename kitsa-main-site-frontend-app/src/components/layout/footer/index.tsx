"use client";

import React, { FC } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Logo from "../header/logo";
import { Icon } from "@iconify/react";

const Footer: FC = () => {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  if (
    pathname === "/s" ||
    pathname === "/l" ||
    pathname === "/site-agent" ||
    pathname === "/protocol-agent"
  ) {
    return null;
  }

  return (
    <footer className="py-8 md:py-11 bg-website-700 text-white">
      <div className="container mx-auto px-4">
        {/* Desktop Navigation */}
        <div className="hidden md:flex justify-between py-10">
          {/* Logo */}
          <div className="pt-2">
            <Logo header={false} />

            {/* Social Media - Desktop */}
            <div className="absolute flex space-x-5 mt-4">
              <a
                href="https://www.facebook.com/kitsaai"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
              >
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src="/images/Footer/facebook.svg"
                    alt="facebook"
                    width={26}
                    height={26}
                  />
                </div>
              </a>
              <a
                href="https://www.linkedin.com/company/kitsa"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
              >
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src="/images/Footer/linkedin.svg"
                    alt="linkedin"
                    width={26}
                    height={26}
                  />
                </div>
              </a>
              <a
                href="https://www.instagram.com/kitsa.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
              >
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src="/images/Footer/instagram.svg"
                    alt="instagram"
                    width={26}
                    height={26}
                  />
                </div>
              </a>
            </div>
          </div>

          <div className="flex gap-20">
            {/* Links Column */}
            <div>
              <h4 className="text-white font-medium mb-4">Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/s"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Site Finder
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about-us"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Team
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Sites Column */}
            {/* <div>
              <h4 className="text-blue-400 font-medium mb-4">Sites</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/for-sites#site-management"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Site Management
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-sites#site-solutions"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Site Solutions
                  </Link>
                </li>
              </ul>
            </div> */}

            {/* Sponsors Column */}
            {/* <div>
              <h4 className="text-blue-400 font-medium mb-4">Sponsor Help</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/for-sponsors#find-best-site"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Find the Best Sites
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-sponsors#insights"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Insights
                  </Link>
                </li>
              </ul>
            </div> */}

            {/* Sites & Sponsors Column */}
            <div>
              <h4 className="text-white font-medium mb-4">Resources</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/for-sites"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    For Sites
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-sponsors"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    For Sponsors
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Blogs
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Us Column */}
            <div>
              <h4 className="text-white font-medium mb-4">Contact Us</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <div
                    className="mr-2"
                    style={{
                      width: "16px",
                      height: "16px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Footer/email.svg"
                      alt="email"
                      width={16}
                      height={16}
                    />
                  </div>
                  <a
                    href="mailto:contact@kitsa.com"
                    className="text-body-sm text-white underline hover:text-blue-400"
                  >
                    contact@kitsa.com
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <div
                    className="mr-2"
                    style={{
                      width: "16px",
                      height: "16px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Footer/call.svg"
                      alt="phone"
                      width={16}
                      height={16}
                    />
                  </div>
                  <a
                    href="tel:+19082802100"
                    className="text-body-sm text-white underline hover:text-blue-400"
                  >
                    +1 908 280 2100
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden py-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Links Column */}
            <div>
              <h4 className="text-blue-400 font-medium mb-3">Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/s"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Site Finder
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about-us"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Team
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Sites & Sponsor Column */}
            <div>
              <h4 className="text-blue-400 font-medium mb-3">Resources</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/for-sites"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Sites
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-sponsors"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Sponsors
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Blogs
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-6">
            {/* Sponsors Column */}
            {/* <div>
              <h4 className="text-blue-400 font-medium mb-3">Sponsor Help</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/for-sponsors#find-best-site"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Find the Best Sites
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-sponsors#insights"
                    className="text-body-sm text-white hover:text-blue-400"
                  >
                    Insights
                  </Link>
                </li>
              </ul>
            </div> */}

            {/* Contact Us Column */}
            <div>
              <h4 className="text-blue-400 font-medium mb-3">Contact Us</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <div
                    className="mr-2"
                    style={{
                      width: "16px",
                      height: "16px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Footer/email.svg"
                      alt="email"
                      width={16}
                      height={16}
                    />
                  </div>
                  <a
                    href="mailto:contact@kitsa.com"
                    className="text-body-sm text-white underline hover:text-blue-400"
                  >
                    contact@kitsa.com
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <div
                    className="mr-2"
                    style={{
                      width: "16px",
                      height: "16px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Footer/call.svg"
                      alt="phone"
                      width={16}
                      height={16}
                    />
                  </div>
                  <a
                    href="tel:+19082802100"
                    className="text-body-sm text-white underline hover:text-blue-400"
                  >
                    +1 908 280 2100
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <hr className="border-gray-800 block sm:hidden mt-6 mb-6" />

        {/* Bottom Section - Desktop */}
        <div className="hidden md:flex justify-center py-6 relative border-t border-white">
          <div className="flex space-x-6 text-center">
            <p className="text-sm">© {currentYear} Kitsa Inc. All Rights Reserved</p>
            <div className="flex justify-center space-x-6">
              <Link
                href="/privacy-policy"
                className="text-sm hover:text-blue-400 hover:underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-and-conditions"
                className="text-sm hover:text-blue-400 hover:underline"
                target="_blank"
              >
                Terms & Conditions
              </Link>
              <Link
                href="/data-deletion"
                className="text-sm hover:text-blue-400 hover:underline"
                target="_blank"
              >
                Data Deletion
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Section - Mobile */}
        <div className="md:hidden py-6">
          {/* Logo - Mobile */}
          <div className="flex justify-start mb-8">
            <Link href="/">
              <Image
                src="/images/Logo/footer-logo.svg"
                alt="logo"
                width={100}
                height={30}
                className="h-auto"
                style={{ objectFit: "contain" }}
                priority
              />
            </Link>
          </div>

          {/* Social Media - Mobile */}
          <div className="flex justify-start space-x-3 mb-8">
            <a
              href="https://www.facebook.com/kitsaai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
            >
              <div
                className="mr-2"
                style={{
                  width: "24px",
                  height: "24px",
                  flexShrink: 0,
                }}
              >
                <Image
                  src="/images/Footer/facebook.svg"
                  alt="facebook"
                  width={24}
                  height={24}
                />
              </div>
            </a>

            <a
              href="https://www.linkedin.com/company/kitsa"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
            >
              <div
                className="mr-2"
                style={{
                  width: "24px",
                  height: "24px",
                  flexShrink: 0,
                }}
              >
                <Image
                  src="/images/Footer/linkedin.svg"
                  alt="linkedin"
                  width={24}
                  height={24}
                />
              </div>
            </a>
            <a
              href="https://www.instagram.com/kitsa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
            >
              <div
                className="mr-2"
                style={{
                  width: "24px",
                  height: "24px",
                  flexShrink: 0,
                }}
              >
                <Image
                  src="/images/Footer/instagram.svg"
                  alt="instagram"
                  width={24}
                  height={24}
                />
              </div>
            </a>
          </div>

          {/* Links - Mobile */}
          <div className="space-y-4 mb-2">
            <Link
              href="/privacy-policy"
              className="block text-sm hover:text-blue-400 underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="block text-sm hover:text-blue-400 underline"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/data-deletion"
              className="block text-sm hover:text-blue-400 underline"
            >
              Data Deletion
            </Link>
            <p className="text-sm">© {currentYear} Kitsa Inc. All Rights Reserved</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
