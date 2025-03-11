// src/components/Layout/Header/index.tsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { headerMenuData } from "./Navigation/menuData";
import { HeaderItem } from "@/types/menu";
import Logo from "./Logo";
import HeaderLink from "./Navigation/HeaderLink";
import MobileHeaderLink from "./Navigation/MobileHeaderLink";
import { useNavigation } from "@/context/NavigationContext";

const Header: React.FC = () => {
  const [navbarOpen, setNavbarOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const { setIsNavigating } = useNavigation();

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

  const handleClick = () => {
    setIsNavigating(true);
    if (navbarOpen) {
      setNavbarOpen(false);
    }
  };

  return (
    <header
      className="header fixed top-0 z-40 w-full shadow-sm bg-white dark:bg-gray-600"
      style={{ height: "76px" }}
    >
      <div className="h-full flex items-center">
        <div className="container mx-auto flex items-center justify-between px-4 h-full">
          <Logo />

          <div className="flex items-center">
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              <nav className="flex items-center gap-3">
                {headerMenuData.map((item: HeaderItem, index: number) => (
                  <HeaderLink key={index} item={item} />
                ))}
              </nav>
              <div className="flex items-center gap-4">
                <Link
                  to="/site-finder"
                  className="text-base font-medium bg-white hover:bg-primary/15 hover:text-primary text-primary rounded-full border-2 border-primary transition-colors duration-300 h-10 w-[124px] flex items-center justify-center"
                  style={{
                    fontSize: "1rem",
                    lineHeight: "1",
                    paddingLeft: "14px",
                    paddingRight: "14px",
                  }}
                  onClick={handleClick}
                >
                  Site Finder
                </Link>
                {/* <Link
                  to="/login"
                  className="text-base font-medium bg-primary hover:bg-primary/15 hover:text-primary text-white rounded-full transition-colors duration-300 h-10 w-[124px] flex items-center justify-center"
                  style={{
                    fontSize: "1rem",
                    lineHeight: "1",
                    paddingLeft: "14px",
                    paddingRight: "14px",
                  }}
                  onClick={handleClick}
                >
                  Login
                </Link> */}
              </div>
            </div>

            {/* Mobile Buttons and Hamburger */}
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                to="/site-finder"
                className="text-xs font-medium bg-white hover:bg-primary/15 hover:text-primary text-primary rounded-full border-2 border-primary transition-colors duration-300 h-8 items-center justify-center flex px-3"
                onClick={handleClick}
              >
                Site Finder
              </Link>
              {/* <Link
                to="/login"
                className="text-xs font-medium bg-primary hover:bg-primary/15 hover:text-primary text-white rounded-full transition-colors duration-300 h-8 items-center justify-center flex px-3"
                onClick={handleClick}
              >
                Login
              </Link> */}
              <button
                onClick={() => setNavbarOpen(!navbarOpen)}
                className="p-2 rounded-lg bg-gray-50 ml-2"
                aria-label="Toggle mobile menu"
              >
                <span className="block w-6 h-0.5 bg-gray-900"></span>
                <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
                <span className="block w-6 h-0.5 bg-gray-900 mt-1.5"></span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {navbarOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-40" />
      )}

      {/* Mobile Menu Panel */}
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
          {headerMenuData.map((item: HeaderItem, index: number) => (
            <MobileHeaderLink
              key={index}
              item={item}
              closeMenu={() => setNavbarOpen(false)}
            />
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
