import Link from "next/link";
import Image from "next/image";
import { UserAvatar } from "@/components/Common/UserAvartar";
import CustomButton from "@/components/SharedComponent/CustomButton";
import { AccountDropdownProps } from "@/types/header-menu";
import { AlignJustify, ChevronRight, Check, ChevronLeft } from 'lucide-react';

const DROPDOWN_DIMENSIONS = {
  authenticated: { width: 220, height: 150 },
  unauthenticated: { width: 220, height: 48 },
  hasActiveOrg: { width: 220, height: 184 },
  orgSwitcher: { width: 220, height: 'auto' }, // Dynamic height for org list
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
  handleOrganizationSelect,
  showOrgSwitcher,
  setShowOrgSwitcher
}) => {

  const dimensions = showOrgSwitcher
    ? DROPDOWN_DIMENSIONS.orgSwitcher
    : isAuthenticated
      ? (activeOrganization ? DROPDOWN_DIMENSIONS.hasActiveOrg : DROPDOWN_DIMENSIONS.authenticated)
      : DROPDOWN_DIMENSIONS.unauthenticated;

  const handleOrgSwitchClick = () => {
    setShowOrgSwitcher(true);
  };

  const handleBackToMain = () => {
    setShowOrgSwitcher(false);
  };

  const handleOrganizationClick = (orgUqId: string) => {
    handleOrganizationSelect(orgUqId);
    setShowOrgSwitcher(false); // Go back to main view after selection
  };

  return (
    <div className="relative" ref={accountMenuRef}>
      <button
        className="flex items-center gap-2 w-[82px] h-[40px] px-2 pl-2 rounded-lg border border-gray-300 bg-white shadow-sm hover:bg-secondary-50"
        onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
        aria-label="Account menu"
        aria-expanded={accountNavbarOpen}
        aria-haspopup="true"
      >
        <AlignJustify className="h-6 w-6 text-gray-600" />
        <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      </button>

      {accountNavbarOpen && (
        <div
          className="absolute right-0 mt-2 top-full rounded-lg bg-white shadow-lg focus:outline-none z-50"
          style={{
            width: dimensions.width,
            minHeight: typeof dimensions.height === 'string' ? undefined : dimensions.height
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
                  <span className="text-sm font-medium text-gray-700">Switch Organization</span>
                </div>

                {/* Organizations List */}
                <div className="pt-2 max-h-64 overflow-y-auto">
                  <div className="space-y-1">
                    {availableOrganizations?.map((org) => (
                      <button
                        key={org.id}
                        className="flex items-center w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors group"
                        onClick={() => handleOrganizationClick(org.org_uq_id)}
                      >
                        <div className="flex items-center gap-3 w-full">
                          <div className="relative flex-shrink-0">
                            {activeOrganization?.id === org.id ? (
                              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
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
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // Main Dropdown View
              <div>
                {/* Organization Section */}
                {activeOrganization && (
                  <>
                    <div className="px-4 pt-4 pb-2">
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
                            <span>{activeOrganization.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-900 text-base truncate">
                            {activeOrganization.name}
                          </h3>
                          <p className="text-sm text-gray-500 truncate">
                            {activeOrganization.role}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Organization Menu Items */}
                    <div className="px-2 mb-2">
                      <Link
                        href="/settings/user-organizations"
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                        role="menuitem"
                        onClick={() => setAccountNavbarOpen(false)}
                      >
                        User Organizations
                      </Link>

                      <Link
                        href="/members"
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                        role="menuitem"
                        onClick={() => setAccountNavbarOpen(false)}
                      >
                        Members
                      </Link>

                      <button
                        className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                        onClick={handleOrgSwitchClick}
                      >
                        <span>Switch organization</span>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-200 my-3"></div>
                  </>
                )}

                {/* User Section */}
                <div className="px-4 pb-2">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-teal-500 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                      <UserAvatar isAuthenticated={isAuthenticated} user={user} />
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

                {/* User Menu Items */}
                <div className="px-2 pb-3">
                  <Link
                    href="/settings/user-settings"
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                    role="menuitem"
                    onClick={() => setAccountNavbarOpen(false)}
                  >
                    User Settings
                  </Link>

                  <CustomButton
                    name="Log out"
                    color="white"
                    size="small"
                    customClassName="mx-auto w-[180px] mt-2"
                    onClick={onLogout}
                  />
                </div>
              </div>
            )
          ) : (
            <div className="py-1" role="menu" aria-orientation="vertical">
              <CustomButton
                name="Log in"
                size="default"
                customClassName="w-[200px] mx-auto"
                onClick={onSignIn}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};