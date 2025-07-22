import { useCallback, useState } from "react";
import { X, ChevronRight, Check, LoaderCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { mobileMenu, mobileAuthMenu } from "./menuData";
import MobileHeaderLink from "../Navigation/MobileHeaderLink";
import { MobileMenuProps, HeaderItem } from "@/types/header-menu";
import { UserAvatar } from "@/components/Common/UserAvartar";
import GeocoderSearchbox from "@/components/SharedComponent/GeocoderSearchbox";
import CustomButton from "@/components/SharedComponent/CustomButton";
import { MobileGeoSearchProps } from "@/types/header-menu";

export const MobileMenu: React.FC<MobileMenuProps> = ({
  navbarOpen,
  setNavbarOpen,
  mobileMenuRef,
  isAuthenticated,
  onSignIn,
  onLogout,
  user,
  activeOrganization,
  availableOrganizations,
  updatingActiveOrg,
  handleOrganizationSelect,
  showOrgSwitcher,
  setShowOrgSwitcher,
}) => {
  const closeMenu = useCallback(() => {
    setNavbarOpen(false);
    setShowOrgSwitcher(false);
  }, [setNavbarOpen]);

  const handleOrgSwitchClick = () => {
    setShowOrgSwitcher(true);
  };

  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);

  const handleOrganizationClick = (orgUqId: string) => {
    setSelectedOrg(orgUqId);
    handleOrganizationSelect(orgUqId);
    setShowOrgSwitcher(false);
  };

  return (
    <>
      {navbarOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-50" />
      )}

      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed top-0 right-0 w-full bg-white shadow-lg transform transition-transform duration-300 max-w-sm font-roboto ${navbarOpen ? "translate-x-0" : "translate-x-full"
          } z-50 overflow-y-auto`}
        style={{ maxHeight: "100vh" }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b bg-white sticky top-0 z-10">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-teal-500 flex items-center justify-center text-white font-medium text-lg flex-shrink-0">
                <UserAvatar isAuthenticated={isAuthenticated} user={user} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-gray-900 truncate">
                  {user?.name}
                </h3>
                <p className="text-sm text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
          ) : (
            <h2 className="text-lg font-medium">Menu</h2>
          )}
          <button
            onClick={closeMenu}
            className="p-2 rounded-full hover:bg-gray-200"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="pb-4">
          {showOrgSwitcher ? (
            // Organization Switcher View
            <div className="px-4 pt-4">
              <div className="space-y-2">
                {availableOrganizations?.map((org: any) => (
                  <button
                    key={org.id}
                    className="flex items-center w-full p-3 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
                    onClick={() => handleOrganizationClick(org.org_uq_id)}
                    disabled={
                      updatingActiveOrg && activeOrganization?.id === org.id
                    }
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className="relative flex-shrink-0">
                        {activeOrganization?.id === org.id ? (
                          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        ) : (
                          <>
                            {updatingActiveOrg && selectedOrg === org.org_uq_id ? (
                              <LoaderCircle
                                size={20}
                                className="border-blue-500 animate-spin"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                            )}
                          </>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-gray-900 block truncate">
                          {org.name}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Main Menu View
            <>
              {/* User Profile Section */}
              {isAuthenticated && activeOrganization && (
                <div className="p-4 border-b border-gray-100">
                  {/* Organization Section */}
                  <div className="mb-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center text-white font-medium flex-shrink-0">
                        {activeOrganization?.logo_url ? (
                          <Image
                            src={activeOrganization.logo_url}
                            alt="Org avatar"
                            width={24}
                            height={24}
                            className="h-full w-full object-cover rounded-lg"
                            priority
                            unoptimized
                          />
                        ) : (
                          <span className="text-sm">
                            {activeOrganization?.name?.charAt(0)?.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-[#344545] text-sm truncate">
                          {activeOrganization?.name}
                        </h4>
                        <p className="text-xs text-gray-500 truncate">
                          {activeOrganization?.role}
                        </p>
                      </div>
                    </div>
                  </div>
                  {/* Quick Actions */}
                  <div className="space-y-1">
                    <Link
                      href="/settings/organization-management"
                      className="flex font-medium items-center w-full p-3 text-sm text-[#344545] hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={closeMenu}
                    >
                      Organization Management
                    </Link>

                    <Link
                      href="/members"
                      className="flex font-medium items-center w-full p-3 text-sm text-[#344545] hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={closeMenu}
                    >
                      Users Management
                    </Link>

                    {/* {
                      activeOrganization?.org_type === "kitsa" && (
                        <>
                          {
                            kitsaMenuData.map((item: HeaderItem, index: number) => (
                              <MobileHeaderLink key={index} item={item} closeMenu={closeMenu} />
                            ))
                          }
                        </>
                      )
                    } */}

                    {availableOrganizations.length > 1 && (
                      <button
                        className="flex font-medium text-sm items-center justify-between w-full p-3 text-[#344545] hover:bg-gray-50 rounded-lg transition-colors"
                        onClick={handleOrgSwitchClick}
                      >
                        <span>Switch Organization</span>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="px-4">
                <div className="space-y-1">
                  {mobileMenu.map((item: HeaderItem, index: number) => (
                    <MobileHeaderLink
                      key={index}
                      item={item}
                      closeMenu={closeMenu}
                    />
                  ))}

                  {isAuthenticated &&
                    activeOrganization?.org_type === "kitsa" &&
                    mobileAuthMenu.map((item: HeaderItem, index: number) => (
                      <MobileHeaderLink
                        key={index}
                        item={item}
                        closeMenu={closeMenu}
                      />
                    ))}
                  {isAuthenticated &&
                    activeOrganization?.org_type !== "kitsa" &&
                    mobileAuthMenu
                      .filter(
                        (item: HeaderItem) =>
                          item.id === "site-finder" || item.id === "saved-sites"
                      )
                      .map((item: HeaderItem, index: number) => (
                        <MobileHeaderLink
                          key={index}
                          item={item}
                          closeMenu={closeMenu}
                        />
                      ))}
                </div>

                {/* Login/Logout Button */}
                <div className="mt-6 border-gray-100">
                  <CustomButton
                    name={isAuthenticated ? "Sign Out" : "Login"}
                    color={isAuthenticated ? "white" : "default"}
                    customClassName={`mx-auto w-full text-sm font-medium text-[#344545]`}
                    onClick={() => {
                      if (isAuthenticated) {
                        onLogout();
                      } else {
                        onSignIn();
                      }
                      closeMenu();
                    }}
                  />
                </div>
              </nav>
            </>
          )}
        </div>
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
