"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { headerSiteData, headerMenuData } from "../Header/Navigation/menuData";
import Logo from "./Logo";
import HeaderLink from "../Header/Navigation/HeaderLink";
import MobileHeaderLink from "../Header/Navigation/MobileHeaderLink";

const Header: React.FC = () => {
  const [navbarOpen, setNavbarOpen] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [navbarOpen]);

  return (
    <header
      className="fixed top-0 z-40 w-full shadow-lg bg-white dark:bg-gray-600 py-4"
    >
      <div className="lg:py-0 py-2">
        <div className="container mx-auto flex items-center justify-between px-4">
          <Logo />
          <nav className="flex flex-grow items-center gap-8 justify-start px-10">
            {headerSiteData.map((item, index) => (
              <HeaderLink key={index} item={item} />
            ))}
          </nav>
          <nav className="hidden lg:flex flex-grow items-center gap-8 justify-end px-10">
            {headerMenuData.map((item, index) => (
              <HeaderLink key={index} item={item} />
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="#"
              className="hidden lg:block bg-primary text-white hover:bg-primary/15 hover:text-primary font-medium text-lg py-4 px-8 rounded-full "
            >
              Contact us
            </Link>
            <button
              onClick={() => setNavbarOpen(!navbarOpen)}
              className="block lg:hidden p-2 rounded-lg bg-gray-50"
              aria-label="Toggle mobile menu"
            >
              <span className="block w-6 h-0.5 bg-gray-900"></span>
              <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
              <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
            </button>
          </div>
        </div>
        {navbarOpen && (
          <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-40" />
        )}
        <div
          ref={mobileMenuRef}
          className={`lg:hidden fixed top-0 right-0 h-full w-full bg-darkmode shadow-lg transform transition-transform duration-300 max-w-xs ${
            navbarOpen ? "translate-x-0" : "translate-x-full"
          } z-50 bg-white pb-2`}
          style={{ height: "auto" }}
        >
          <nav className="flex flex-col items-start p-4">
            {headerMenuData.map((item, index) => (
              <MobileHeaderLink key={index} item={item} />
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
