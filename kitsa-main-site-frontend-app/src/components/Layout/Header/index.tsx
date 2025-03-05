"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { headerMenuData } from "../Header/Navigation/menuData";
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        navbarOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setNavbarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navbarOpen]);

  return (
    <header className="header fixed top-0 z-40 w-full shadow-lg bg-white dark:bg-gray-600 py-4">
      <div className="lg:py-0 py-2">
        <div className="container mx-auto flex items-center justify-between px-4">
          <Logo />
          <nav className="hidden lg:flex flex-grow items-center gap-8 justify-end px-10 pt-2">
            {headerMenuData.map((item, index) => (
              <HeaderLink key={index} item={item} />
            ))}
          </nav>
          <div className="flex items-center gap-4 pt-1">
            <Link
              href="/site-finder"
              className="text-base font-medium hidden lg:flex bg-white hover:bg-primary/15 hover:text-primary text-primary px-4 rounded-full border-2 border-primary transition-colors duration-300 h-8 items-center justify-center"
            >
              Site Finder
            </Link>
            <Link
              href="#"
              className="text-base font-medium hidden lg:flex bg-primary hover:bg-primary/15 hover:text-primary text-white px-4 rounded-full transition-colors duration-300 h-8 items-center justify-center"
            >
              Login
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
          className={`lg:hidden fixed top-0 right-0 w-full bg-darkmode shadow-lg transform transition-transform duration-300 max-w-xs ${
            navbarOpen ? "translate-x-0" : "translate-x-full"
          } z-50 bg-white pb-2 overflow-y-auto`}
          style={{ maxHeight: "80vh" }}
        >
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-lg font-medium">Menu</h2>
            <button
              onClick={() => setNavbarOpen(false)}
              className="p-2 rounded-full hover:bg-gray-200"
              aria-label="Close menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <nav className="flex flex-col items-start p-4">
            {headerMenuData.map((item, index) => (
              <MobileHeaderLink
                key={index}
                item={item}
                closeMenu={() => setNavbarOpen(false)}
              />
            ))}
            <div className="mt-4 flex flex-col space-y-4 w-full">
              <Link
                href="/site-finder"
                className="bg-transparent border border-primary text-primary px-4 py-2 rounded-lg hover:bg-blue-600 hover:text-white"
                onClick={() => {
                  setNavbarOpen(false);
                }}
              >
                Site Finder
              </Link>
              <Link
                href="#"
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                onClick={() => {
                  setNavbarOpen(false);
                }}
              >
                Log In
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
