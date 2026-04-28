import { useCallback, useEffect, useMemo, useState } from "react";
import {
  X,
  ChevronRight,
  Check,
  LoaderCircle,
  ChevronLeft,
} from "lucide-react";
import Image from "next/image";
import ProfileImage from "@/components/ui/ProfileImage";
import {
  mobileCommonMenu,
  mobileAuthMenu,
  mobileNonAuthMenu,
} from "./MenuData";
import MobileHeaderLink from "../navigation/MobileHeaderLink";
import { MobileMenuProps, HeaderItem } from "@/types/header-menu";
import { UserAvatar } from "@/components/ui/Avatar";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import Button from "@/components/ui/Button";
import { MobileGeoSearchProps } from "@/types/header-menu";
import {
  filterMenuByApps,
  getActiveOrgType,
  getAccessibleApps,
} from "@/utils/appPermissions";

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

  const handleBackToMain = () => {
    setShowOrgSwitcher(false);
    setSearchQuery(""); // Reset search when going back
  };

  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return (availableOrganizations || []).filter((org: any) => {
      // Exclude "no-org" from search results
      if (org.org_uq_id === "no-org") return false;
      const name = (org.name || "").toLowerCase();
      const uq = (org.org_uq_id || "").toLowerCase();
      return name.includes(q) || uq.includes(q);
    });
  }, [searchQuery, availableOrganizations]);

  // Check if "No Organization" is the active org
  const isNoOrgActive = activeOrganization?.org_uq_id === "no-org";

  const handleOrganizationClick = (orgUqId: string) => {
    setSelectedOrg(orgUqId);
    handleOrganizationSelect(orgUqId);
  };

  // State for filtered menus based on app permissions
  const [filteredMobileAuthMenu, setFilteredMobileAuthMenu] = useState<
    HeaderItem[]
  >([]);

  // Get filtered menus based on app permissions
  useEffect(() => {
    const loadFilteredMenus = async () => {
      if (!isAuthenticated) {
        setFilteredMobileAuthMenu([]);
        return;
      }

      try {
        const orgType = getActiveOrgType();
        const accessibleApps = await getAccessibleApps();
        const filtered = await filterMenuByApps(
          mobileAuthMenu,
          orgType,
          accessibleApps
        );
        setFilteredMobileAuthMenu(filtered);
      } catch (error) {
        console.error("Error loading filtered mobile menus:", error);
        setFilteredMobileAuthMenu(mobileAuthMenu);
      }
    };

    loadFilteredMenus();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!updatingActiveOrg) {
      setShowOrgSwitcher(false);
    }
  }, [updatingActiveOrg]);

  return (
    <>
      {navbarOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-50" />
      )}

      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed top-0 right-0 w-full bg-card shadow-lg transform transition-transform duration-300 max-w-sm font-roboto ${
          navbarOpen ? "translate-x-0" : "translate-x-full"
        } z-50 overflow-y-auto`}
        style={{ maxHeight: "100vh" }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-border bg-card sticky top-0 z-10">
          {isAuthenticated ? (
            <>
              {activeOrganization?.id ? (
                <div className="flex items-center gap-3 p-3 bg-background rounded-lg w-full border border-border">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium flex-shrink-0 ${
                      activeOrganization.logo_url ? "border border-border" : "bg-primary"
                    }`}
                  >
                    {activeOrganization.logo_url ? (
                      <ProfileImage
                        src={
                          activeOrganization?.logo_url || "/images/profile.png"
                        }
                        fallbackSrc="/images/profile.png"
                        alt={activeOrganization?.name?.charAt(0)?.toUpperCase()}
                        className="h-full w-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-white font-semibold text-lg">
                        {activeOrganization?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-slate-800 text-sm truncate">
                      {activeOrganization?.name}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">
                      {activeOrganization?.role}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg flex-shrink-0">
                    <UserAvatar isAuthenticated={isAuthenticated} user={user} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-foreground truncate">
                      {user?.name}
                    </h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <h2 className="text-lg font-medium">Menu</h2>
          )}
          <button
            onClick={closeMenu}
            className="p-2 rounded-full hover:bg-slate-200"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="pb-4">
          {showOrgSwitcher ? (
            // Organization Switcher View
            <div className="px-4 pt-4">
              {/* Header with back button */}
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-border">
                <button
                  onClick={handleBackToMain}
                  className="p-1 hover:bg-muted rounded transition-colors"
                  aria-label="Back to main menu"
                >
                  <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                </button>
                <span className="text-sm font-medium text-foreground">
                  Switch Organization
                </span>
              </div>

              {/* Kitsa admin/superadmin: show search box only, no full list */}
              {isKitsaAdmin ? (
                <div className="space-y-2 px-4">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search organizations..."
                    className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {/* No Organization option - always visible */}
                  <div className="pt-2">
                    <button
                      className={`flex items-center w-full p-3 text-left hover:bg-background rounded-lg transition-colors border border-border ${
                        isNoOrgActive || updatingActiveOrg
                          ? "cursor-not-allowed"
                          : "hover:bg-background cursor-pointer"
                      }`}
                      onClick={() =>
                        !isNoOrgActive &&
                        !updatingActiveOrg &&
                        handleOrganizationClick("no-org")
                      }
                      disabled={isNoOrgActive || updatingActiveOrg}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="relative flex-shrink-0">
                          {isNoOrgActive ? (
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                          ) : updatingActiveOrg && selectedOrg === "no-org" ? (
                            <LoaderCircle
                              size={20}
                              className="border-primary animate-spin"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full border-2 border-border"></div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-foreground block truncate">
                            No Organization
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                  {/* Search results */}
                  <div className="max-h-72 overflow-y-auto">
                    {filteredOrgs.length > 0 && (
                      <div className="space-y-2 pt-2">
                        {filteredOrgs.map((org: any) => {
                          const isActiveOrg = activeOrganization?.id === org.id;
                          const isDisabled = isActiveOrg || updatingActiveOrg;
                          return (
                            <button
                              key={org.id}
                              className={`flex items-center w-full p-3 text-left hover:bg-background rounded-lg transition-colors border border-border ${
                                isDisabled
                                  ? "cursor-not-allowed"
                                  : "hover:bg-background cursor-pointer"
                              }`}
                              onClick={() =>
                                !isDisabled &&
                                handleOrganizationClick(org.org_uq_id)
                              }
                              disabled={isDisabled}
                            >
                              <div className="flex items-center gap-3 w-full">
                                <div className="relative flex-shrink-0">
                                  {isActiveOrg ? (
                                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                      <Check className="w-4 h-4 text-white" />
                                    </div>
                                  ) : updatingActiveOrg &&
                                    selectedOrg === org.org_uq_id ? (
                                    <LoaderCircle
                                      size={20}
                                      className="border-primary animate-spin"
                                    />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full border-2 border-border"></div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span className="text-foreground block truncate">
                                    {org.name}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {!searchQuery.trim() && (
                      <p className="px-1 py-2 text-xs text-muted-foreground">
                        Type to search organizations
                      </p>
                    )}
                    {searchQuery.trim() && filteredOrgs.length === 0 && (
                      <p className="px-1 py-2 text-xs text-muted-foreground">
                        No results
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {availableOrganizations?.map((org: any) => {
                    const isActiveOrg = activeOrganization?.id === org.id;
                    const isDisabled = isActiveOrg || updatingActiveOrg;

                    return (
                      <button
                        key={org.id}
                        className={`flex items-center w-full p-3 text-left hover:bg-background rounded-lg transition-colors border border-border ${
                          isDisabled
                            ? "cursor-not-allowed"
                            : "hover:bg-background cursor-pointer"
                        }`}
                        onClick={() =>
                          !isDisabled && handleOrganizationClick(org.org_uq_id)
                        }
                        disabled={isDisabled}
                      >
                        <div className="flex items-center gap-3 w-full">
                          <div className="relative flex-shrink-0">
                            {activeOrganization?.id === org.id ? (
                              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            ) : (
                              <>
                                {updatingActiveOrg &&
                                selectedOrg === org.org_uq_id ? (
                                  <LoaderCircle
                                    size={20}
                                    className="border-primary animate-spin"
                                  />
                                ) : (
                                  <div className="w-6 h-6 rounded-full border-2 border-border"></div>
                                )}
                              </>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-foreground block truncate">
                              {org.name}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            // Main Menu View
            <>
              {isAuthenticated && activeOrganization && (
                <div className="p-4 border-b border-border">
                  {/* Quick Actions */}
                  <div className="space-y-1">
                    {availableOrganizations.length > 1 && (
                      <button
                        className="flex font-medium text-sm items-center justify-between w-full p-3 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        onClick={handleOrgSwitchClick}
                      >
                        <span>Switch Organization</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="px-4">
                <div className="space-y-1">
                  {mobileCommonMenu.map((item: HeaderItem, index: number) => (
                    <MobileHeaderLink
                      key={index}
                      item={item}
                      closeMenu={closeMenu}
                    />
                  ))}

                  {!isAuthenticated && (
                    <>
                      {mobileNonAuthMenu.map(
                        (item: HeaderItem, index: number) => (
                          <MobileHeaderLink
                            key={index}
                            item={item}
                            closeMenu={closeMenu}
                          />
                        )
                      )}
                    </>
                  )}

                  {isAuthenticated &&
                    filteredMobileAuthMenu.map(
                      (item: HeaderItem, index: number) => (
                        <MobileHeaderLink
                          key={index}
                          item={item}
                          closeMenu={closeMenu}
                        />
                      )
                    )}
                </div>

                {/* Login/Logout Button */}
                <div className="mt-6 border-border">
                  <Button
                    title={isAuthenticated ? "Sign Out" : "Login"}
                    variant={isAuthenticated ? "primary" : "secondary"}
                    className={`mx-auto w-full text-sm font-medium`}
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
