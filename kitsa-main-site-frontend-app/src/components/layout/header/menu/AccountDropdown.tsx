import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserAvatar } from "@/components/ui/Avatar";
import { AccountDropdownProps } from "@/types/header-menu";
import { ChevronRight, Check, ChevronLeft, LoaderCircle, Building2 } from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";

const DROPDOWN_DIMENSIONS = {
  authenticated: { width: 280, height: 150 },
  unauthenticated: { width: 280, height: 48 },
  hasActiveOrg: { width: 280, height: "auto" },
  orgSwitcher: { width: 280, height: "auto" },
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
  const router = useRouter();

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
        className={`text-slate-700 flex items-center hover:cursor-pointer ${activeOrganization?.id
          ? "px-3 py-2 gap-3 rounded-xl hover:bg-slate-100 transition-colors"
          : "h-10 w-10 justify-center overflow-hidden rounded-full"
          }`}
        onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
      >
        {activeOrganization?.id ? (
          <>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden ${activeOrganization.logo_url ? "border border-slate-200 bg-card" : "bg-slate-100"
                }`}
            >
              {activeOrganization.logo_url ? (
                <ProfileImage
                  src={activeOrganization?.logo_url || ""}
                  fallbackSrc=""
                  alt={activeOrganization?.name?.charAt(0)?.toUpperCase()}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 size={20} className="text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900 text-sm truncate leading-tight">
                {activeOrganization?.name}
              </h3>
              <p className="text-xs text-slate-500 truncate leading-tight mt-0.5">
                {user?.name || user?.email || ""}
                {activeOrganization?.role ? (
                  <> · {activeOrganization.role}</>
                ) : null}
              </p>
            </div>
            <ChevronRight
              size={14}
              className={`flex-shrink-0 text-muted-foreground transition-transform duration-200 ${accountNavbarOpen ? "-rotate-90" : "rotate-90"
                }`}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>

      {accountNavbarOpen && (
        <div
          className="absolute right-0 mt-2 top-full rounded-xl bg-card border border-slate-200 shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] focus:outline-none z-50 overflow-x-hidden"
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
                <div className="flex items-center gap-2 px-4 pb-3 border-b border-slate-200">
                  <button
                    onClick={handleBackToMain}
                    className="p-1 hover:bg-slate-100 rounded"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <span className="text-sm font-medium text-slate-700">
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
                      className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    {/* No Organization option - always visible */}
                    <div className="pt-2">
                      <button
                        className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${isNoOrgActive || updatingActiveOrg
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
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : updatingActiveOrg &&
                              selectedOrg === "no-org" ? (
                              <LoaderCircle
                                size={20}
                                className="text-primary animate-spin"
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-border group-hover:border-foreground/30"></div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-foreground text-sm block truncate">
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
                                className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${isDisabled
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
                                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                        <Check className="w-3 h-3 text-white" />
                                      </div>
                                    ) : updatingActiveOrg &&
                                      selectedOrg === org.org_uq_id ? (
                                      <LoaderCircle
                                        size={20}
                                        className="text-primary animate-spin"
                                      />
                                    ) : (
                                      <div className="w-5 h-5 rounded-full border-2 border-border group-hover:border-foreground/30"></div>
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <span className="text-foreground text-sm block truncate">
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
                            className={`flex items-center w-full px-4 py-2 text-left transition-colors group ${isDisabled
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
                                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                    <Check className="w-3 h-3 text-white" />
                                  </div>
                                ) : updatingActiveOrg &&
                                  selectedOrg === org.org_uq_id ? (
                                  <LoaderCircle
                                    size={20}
                                    className="text-primary animate-spin"
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-2 border-border group-hover:border-foreground/30"></div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-foreground text-sm block truncate">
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
              <div className="py-2">
                {/* User info card */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-white font-semibold text-sm overflow-hidden">
                    {user?.image ? (
                      <ProfileImage
                        src={user.image}
                        fallbackSrc="/images/profile.png"
                        alt={user?.name || ""}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate leading-tight">{user?.name || ""}</p>
                    <p className="text-xs text-muted-foreground truncate leading-tight mt-0.5">{user?.email || ""}</p>
                  </div>
                </div>

                {/* Profile & settings button */}
                <div className="px-3 pb-3">
                  <button
                    className="flex items-center justify-center w-full px-3 py-1.5 text-sm text-foreground border border-border rounded-lg hover:bg-background transition-colors"
                    onClick={() => {
                      setAccountNavbarOpen(false);
                      router.push("/settings/user-profile");
                    }}
                  >
                    Profile &amp; Settings
                  </button>
                </div>

                <div className="border-t border-border" />

                {/* Switch Organization section */}
                {availableOrganizations?.filter((o) => o.org_uq_id !== "no-org").length > 0 && (
                  <div className="py-2">
                    <p className="px-4 pt-1 pb-2 text-[12px] font-medium text-foreground uppercase tracking-wider">Switch Organization</p>
                    <div className="px-3 pb-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search organizations..."
                        className="w-full px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {/* No Organization option */}
                      {!searchQuery.trim() && (
                        <button
                          className={`flex items-center gap-3 w-full px-4 py-2 text-left transition-colors ${isNoOrgActive || updatingActiveOrg ? "cursor-not-allowed" : "hover:bg-background cursor-pointer"
                            }`}
                          onClick={() => !isNoOrgActive && !updatingActiveOrg && handleOrganizationClick("no-org")}
                          disabled={isNoOrgActive || updatingActiveOrg}
                        >
                          <div className="w-8 h-8 rounded-lg border border-border bg-background flex items-center justify-center flex-shrink-0">
                            <Building2 size={14} className="text-muted-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-normal text-foreground truncate leading-tight">No Organization</p>
                          </div>
                          {isNoOrgActive && (
                            updatingActiveOrg
                              ? <LoaderCircle size={16} className="text-primary animate-spin flex-shrink-0" />
                              : <Check size={16} className="text-primary flex-shrink-0" />
                          )}
                          {!isNoOrgActive && updatingActiveOrg && selectedOrg === "no-org" && (
                            <LoaderCircle size={16} className="text-primary animate-spin flex-shrink-0" />
                          )}
                        </button>
                      )}
                      {availableOrganizations
                        .filter((o) => {
                          if (o.org_uq_id === "no-org") return false;
                          if (!searchQuery.trim()) return true;
                          const q = searchQuery.trim().toLowerCase();
                          return o.name?.toLowerCase().includes(q) || o.org_uq_id?.toLowerCase().includes(q);
                        })
                        .map((org) => {
                          const isActiveOrg = activeOrganization?.id === org.id;
                          const isDisabled = isActiveOrg || updatingActiveOrg;
                          return (
                            <button
                              key={org.id}
                              className={`flex items-center gap-3 w-full px-4 py-2 text-left transition-colors rounded-lg ${isActiveOrg
                                ? "bg-primary/5 cursor-not-allowed"
                                : isDisabled
                                  ? "cursor-not-allowed opacity-50"
                                  : "hover:bg-background cursor-pointer"
                                }`}
                              onClick={() => !isDisabled && handleOrganizationClick(org.org_uq_id)}
                              disabled={isDisabled}
                            >
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden border ${isActiveOrg ? "border-primary/20 bg-primary/5" : "border-border bg-card"
                                }`}>
                                {(() => {
                                  const logoUrl = isActiveOrg ? activeOrganization?.logo_url : org.logo_url;
                                  return logoUrl ? (
                                    <ProfileImage
                                      src={logoUrl}
                                      fallbackSrc=""
                                      alt={org.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-xs font-semibold text-muted-foreground">
                                      {org.name?.charAt(0)?.toUpperCase()}
                                    </span>
                                  );
                                })()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm font-normal truncate leading-tight ${isActiveOrg ? "text-primary" : "text-foreground"}`}>{org.name}</p>
                                <p className={`text-xs truncate leading-tight ${isActiveOrg ? "text-primary" : "text-muted-foreground"}`}>{org.role}</p>
                              </div>
                              {isActiveOrg && (
                                updatingActiveOrg
                                  ? <LoaderCircle size={16} className="text-primary animate-spin flex-shrink-0" />
                                  : <Check size={16} className="text-primary flex-shrink-0" />
                              )}
                              {!isActiveOrg && updatingActiveOrg && selectedOrg === org.org_uq_id && (
                                <LoaderCircle size={16} className="text-primary animate-spin flex-shrink-0" />
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                <div className="border-t border-border" />

                {/* Sign out */}
                <div className="py-1">
                  <button
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-background transition-colors"
                    onClick={onLogout}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                    Sign out
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="py-2">
              <Link
                href="#"
                className="flex items-center w-full px-4 py-2 text-sm text-foreground hover:text-foreground hover:bg-background rounded-md transition-colors"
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
