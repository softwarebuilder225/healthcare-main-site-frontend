import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { UserAvatar } from "@/components/Common/UserAvartar";
import { AccountDropdownProps } from "@/types/header-menu";
import {
  AlignJustify,
  ChevronRight,
  Check,
  ChevronLeft,
  LoaderCircle,
} from "lucide-react";

const DROPDOWN_DIMENSIONS = {
  authenticated: { width: 250, height: 150 },
  unauthenticated: { width: 250, height: 48 },
  hasActiveOrg: { width: 250, height: 184 },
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
  };

  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);

  const handleOrganizationClick = (orgUqId: string) => {
    setSelectedOrg(orgUqId);
    handleOrganizationSelect(orgUqId);
  };

  return (
    <div className="relative font-roboto" ref={accountMenuRef}>
      <button
        className="flex items-center gap-2 w-[82px] h-[40px] px-2 pl-2 rounded-lg border border-gray-300 bg-white shadow-sm hover:bg-secondary-50"
        onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
        aria-label="Account menu"
        aria-expanded={accountNavbarOpen}
        aria-haspopup="true"
      >
        <AlignJustify className="h-6 w-6 text-gray-600" />
        <div className="h-8 w-8 overflow-hidden rounded-full bg-primary text-white flex items-center justify-center">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      </button>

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

                {/* Organizations List */}
                <div className="pt-2 max-h-64 overflow-y-auto">
                  <div className="space-y-1">
                    {availableOrganizations?.map((org) => {
                      const isActiveOrg = activeOrganization?.id === org.id;
                      const isDisabled = isActiveOrg || updatingActiveOrg;

                      return (
                        <button
                          key={org.id}
                          className={`flex items-center w-full px-4 py-3 text-left transition-colors group ${isDisabled
                            ? 'cursor-not-allowed'
                            : 'hover:bg-gray-50 cursor-pointer'
                            }`}
                          onClick={() => !isDisabled && handleOrganizationClick(org.org_uq_id)}
                          disabled={isDisabled}
                        >
                          <div className="flex items-center gap-3 w-full">
                            <div className="relative flex-shrink-0">
                              {isActiveOrg ? (
                                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              ) : updatingActiveOrg && selectedOrg === org.org_uq_id ? (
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
              </div>
            ) : (
              // Main Dropdown View
              <div>
                <div className="px-4 pt-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                      <UserAvatar
                        isAuthenticated={isAuthenticated}
                        user={user}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 text-base truncate">
                        {user?.name}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                </div>
                {/* Organization Section */}
                {activeOrganization && (
                  <>
                    {/* Organization Menu Items */}
                    <div className="mb-2 px-1">
                      <Link
                        href="/settings/organization-management"
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                        role="menuitem"
                        onClick={() => setAccountNavbarOpen(false)}
                      >
                        Organization Management
                      </Link>

                      <Link
                        href="/settings/users-management"
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                        role="menuitem"
                        onClick={() => setAccountNavbarOpen(false)}
                      >
                        Users Management
                      </Link>

                      {availableOrganizations?.length > 1 && (
                        <button
                          className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                          onClick={handleOrgSwitchClick}
                        >
                          <span>Switch Organization</span>
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        </button>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="px-4 my-3">
                      <hr className="border-gray-200" />
                    </div>
                  </>
                )}

                {/* User Section */}
                {activeOrganization && (
                  <div className="px-4 pt-2">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                        {activeOrganization.logo_url ? (
                          <Image
                            src={activeOrganization.logo_url}
                            alt="Org avatar"
                            width={32}
                            height={32}
                            className="h-full w-full object-cover rounded-xl"
                            priority
                            unoptimized
                          />
                        ) : (
                          <span>
                            {activeOrganization?.name
                              ?.charAt(0)
                              ?.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-gray-900 text-base truncate">
                          {activeOrganization?.name}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">
                          {activeOrganization?.role}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* User Menu Items */}
                <div className="pb-3 px-1">
                  <Link
                    href="/settings/user-profile"
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                    role="menuitem"
                    onClick={() => setAccountNavbarOpen(false)}
                  >
                    User Profile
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