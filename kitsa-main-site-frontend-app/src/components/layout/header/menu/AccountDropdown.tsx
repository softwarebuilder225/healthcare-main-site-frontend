import { useMemo, useState } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/ui/Avatar";
import { AccountDropdownProps } from "@/types/header-menu";
import { ChevronRight, Check, ChevronLeft, LoaderCircle } from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";

const DROPDOWN_DIMENSIONS = {
  authenticated: { width: 250, height: 150 },
  unauthenticated: { width: 250, height: 48 },
  hasActiveOrg: { width: 250, height: "auto" },
  orgSwitcher: { width: 250, height: "auto" }, // Dynamic height for org list
};

export const AccountDropdown: React.FC<AccountDropdownProps> = ({
  isAuthenticated,
  accountNavbarOpen,
  setAccountNavbarOpen,
  onSignIn,
  onLogout,
  accountMenuRef,
  user,
  activeOrganization,
  availableOrganizations,
  updatingActiveOrg,
  handleOrganizationSelect,
  showOrgSwitcher,
  setShowOrgSwitcher,
}) => {
  const dimensions = showOrgSwitcher
    ? DROPDOWN_DIMENSIONS.orgSwitcher
    : isAuthenticated
    ? activeOrganization
      ? DROPDOWN_DIMENSIONS.hasActiveOrg
      : DROPDOWN_DIMENSIONS.authenticated
    : DROPDOWN_DIMENSIONS.unauthenticated;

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
    return (availableOrganizations || []).filter((org) => {
      // Exclude "no-org" from search results
      if (org.org_uq_id === "no-org") return false;
      const name = org.name?.toLowerCase() || "";
      const uq = org.org_uq_id?.toLowerCase() || "";
      return name.includes(q) || uq.includes(q);
    });
  }, [searchQuery, availableOrganizations]);

  // Check if "No Organization" is the active org
  const isNoOrgActive = activeOrganization?.org_uq_id === "no-org";

  const handleOrganizationClick = (orgUqId: string) => {
    setSelectedOrg(orgUqId);
    handleOrganizationSelect(orgUqId);
  };

  return (
    <div className="relative font-roboto" ref={accountMenuRef}>
      <div
        className={`overflow-hidden rounded-full text-[#344545] flex items-center hover:cursor-pointer ${
          activeOrganization?.id
            ? "px-3 py-2 gap-3"
            : "h-10 w-10 justify-center"
        }`}
        onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
      >
        {activeOrganization?.id ? (
          <>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-[#344545] font-semibold text-sm flex-shrink-0 ${
                activeOrganization.logo_url ? "border border-gray-200" : "bg-blue-500"
              }`}
            >
              {activeOrganization.logo_url ? (
                <ProfileImage
                  src={activeOrganization?.logo_url || "/images/profile.png"}
                  fallbackSrc="/images/profile.png"
                  alt={activeOrganization?.name?.charAt(0)?.toUpperCase()}
                  className="h-full w-full object-cover rounded-full"
                />
              ) : null}
              <span
                className={`text-white font-semibold text-base ${
                  activeOrganization.logo_url ? "hidden" : ""
                }`}
              >
                {activeOrganization?.name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#344545] text-sm truncate">
                {activeOrganization?.name}
              </h3>
              <p className="text-xs text-[#344545] truncate">
                {activeOrganization?.role}
              </p>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>

      {accountNavbarOpen && (
        <div
          className="absolute right-0 mt-2 top-full rounded-2xl bg-white shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] focus:outline-none z-50"
          style={{
            width: dimensions.width,
            minHeight:
              typeof dimensions.height === "string"
                ? undefined
                : dimensions.height,
          }}
        >
          {isAuthenticated ? (
            showOrgSwitcher ? (
              // Organization Switcher View
              <div className="py-3">
                {/* Header with back button */}
                <div className="flex items-center gap-2 px-4 pb-3 border-b border-gray-200">
                  <button
                    onClick={handleBackToMain}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-500" />
                  </button>
                  <span className="text-sm font-medium text-gray-700">
                    Switch Organization
                  </span>
                </div>

                {/* Kitsa admin/superadmin: show search box only, no full list */}
                {isKitsaAdmin ? (
                  <div className="p-3">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search organizations..."
                      className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {/* No Organization option - always visible */}
                    <div className="pt-2">
                      <button
                        className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${
                          isNoOrgActive || updatingActiveOrg
                            ? "cursor-not-allowed"
                            : "hover:bg-gray-50 cursor-pointer"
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
                              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : updatingActiveOrg &&
                              selectedOrg === "no-org" ? (
                              <LoaderCircle
                                size={20}
                                className="text-blue-500 animate-spin"
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-gray-400"></div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-gray-900 text-sm block truncate">
                              No Organization
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                    {/* Search results */}
                    <div className="max-h-64 overflow-y-auto">
                      {filteredOrgs.length > 0 && (
                        <div className="space-y-1 pt-1">
                          {filteredOrgs.map((org) => {
                            const isActiveOrg =
                              activeOrganization?.id === org.id;
                            const isDisabled = isActiveOrg || updatingActiveOrg;
                            return (
                              <button
                                key={org.id}
                                className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${
                                  isDisabled
                                    ? "cursor-not-allowed"
                                    : "hover:bg-gray-50 cursor-pointer"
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
                                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                        <Check className="w-3 h-3 text-white" />
                                      </div>
                                    ) : updatingActiveOrg &&
                                      selectedOrg === org.org_uq_id ? (
                                      <LoaderCircle
                                        size={20}
                                        className="text-blue-500 animate-spin"
                                      />
                                    ) : (
                                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-gray-400"></div>
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <span className="text-gray-900 text-sm block truncate">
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
                  </div>
                ) : (
                  // Default view: show full list (non-kitsa or non-admin)
                  <div className="pt-2 max-h-64 overflow-y-auto">
                    <div className="space-y-1">
                      {availableOrganizations?.map((org) => {
                        const isActiveOrg = activeOrganization?.id === org.id;
                        const isDisabled = isActiveOrg || updatingActiveOrg;
                        return (
                          <button
                            key={org.id}
                            className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${
                              isDisabled
                                ? "cursor-not-allowed"
                                : "hover:bg-gray-50 cursor-pointer"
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
                                  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                    <Check className="w-3 h-3 text-white" />
                                  </div>
                                ) : updatingActiveOrg &&
                                  selectedOrg === org.org_uq_id ? (
                                  <LoaderCircle
                                    size={20}
                                    className="text-blue-500 animate-spin"
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-gray-400"></div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-gray-900 text-sm block truncate">
                                  {org.name}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // Main Dropdown View
              <div>
                {/* User Menu Items */}
                <div className="py-3 px-1">
                  {availableOrganizations?.length > 1 && (
                    <button
                      className="flex items-center justify-between w-full px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                      onClick={handleOrgSwitchClick}
                    >
                      <span>Switch Organization</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </button>
                  )}
                  <Link
                    href="/settings/user-profile"
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                    role="menuitem"
                    onClick={() => setAccountNavbarOpen(false)}
                  >
                    Settings
                  </Link>
                  <Link
                    href="#"
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                    role="menuitem"
                    onClick={onLogout}
                  >
                    Log out
                  </Link>
                </div>
              </div>
            )
          ) : (
            <div className="py-2">
              <Link
                href="#"
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                role="menuitem"
                onClick={onSignIn}
              >
                Log in
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
