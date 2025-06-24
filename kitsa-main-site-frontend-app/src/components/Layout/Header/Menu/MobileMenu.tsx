import { useCallback } from "react";
import { headerMenuData } from "./menuData";
import MobileHeaderLink from "../Navigation/MobileHeaderLink";
import { MobileMenuProps, HeaderItem } from "@/types/header-menu";
import GeocoderSearchbox from "@/components/SharedComponent/GeocoderSearchbox";
import { MobileGeoSearchProps } from "@/types/header-menu";

export const MobileMenu: React.FC<MobileMenuProps> = ({
  navbarOpen,
  setNavbarOpen,
  mobileMenuRef,
  isAuthenticated,
  filteredHeaderAuthMenuData,
  onSignIn,
  onLogout,
}) => {
  const closeMenu = useCallback(() => setNavbarOpen(false), [setNavbarOpen]);

  return (
    <>
      {navbarOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-50" />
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
            onClick={closeMenu}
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col items-start p-4">
          {headerMenuData.map((item: HeaderItem, index: number) => (
            <MobileHeaderLink key={index} item={item} closeMenu={closeMenu} />
          ))}

          {isAuthenticated &&
            filteredHeaderAuthMenuData.map(
              (item: HeaderItem, index: number) => (
                <MobileHeaderLink
                  key={index}
                  item={item}
                  closeMenu={closeMenu}
                />
              )
            )}

          <div className="mt-4 px-3 w-full">
            <button
              className="text-button text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 rounded-lg h-8 w-full flex items-center justify-center px-3.5 transition-all duration-500 ease-in-out"
              onClick={() => {
                if (isAuthenticated) {
                  onLogout();
                } else {
                  onSignIn();
                }
                closeMenu();
              }}
            >
              {isAuthenticated ? "Sign Out" : "Login"}
            </button>
          </div>
        </nav>
      </div>
    </>
  );
};

export const MobileGeoSearch: React.FC<MobileGeoSearchProps> = ({
  isSiteFinder,
}) => {
  if (!isSiteFinder) return null;

  return (
    <div
      className="block md:hidden relative"
      style={{ width: "300px", overflow: "visible", zIndex: 20 }}
    >
      <GeocoderSearchbox
        style={{
          height: 36,
          paddingTop: 3,
          paddingBottom: 3,
          width: "100%",
        }}
      />
    </div>
  );
};
