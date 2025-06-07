import Link from "next/link";
import { UserAvatar } from "@/components/Common/UserAvartar";
import { AccountDropdownProps } from "@/types/header-menu";

const DROPDOWN_DIMENSIONS = {
  authenticated: { width: 178, height: 96 },
  unauthenticated: { width: 178, height: 52 }
};

export const AccountDropdown: React.FC<AccountDropdownProps> = ({
  isAuthenticated,
  accountNavbarOpen,
  setAccountNavbarOpen,
  onSignIn,
  onLogout,
  accountMenuRef,
  user
}) => {
  const dimensions = isAuthenticated ? DROPDOWN_DIMENSIONS.authenticated : DROPDOWN_DIMENSIONS.unauthenticated;

  return (
    <div className="relative" ref={accountMenuRef}>
      <button
        className="flex items-center gap-2 w-[82px] h-[40px] px-2 pl-2 rounded-lg border border-gray-300 bg-white shadow-sm hover:bg-secondary-50"
        onClick={() => setAccountNavbarOpen(!accountNavbarOpen)}
        aria-label="Account menu"
        aria-expanded={accountNavbarOpen}
        aria-haspopup="true"
      >
        <svg
          className="h-6 w-6 text-gray-600"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
        <div className="h-8 w-8 overflow-hidden rounded-md bg-primary text-white flex items-center justify-center">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      </button>

      {accountNavbarOpen && (
        <div
          className="absolute right-0 mt-2 top-full rounded-lg bg-white shadow-lg focus:outline-none z-50 p-1"
          style={{ width: dimensions.width, height: dimensions.height }}
        >
          <div className="py-1" role="menu" aria-orientation="vertical">
            {isAuthenticated ? (
              <>
                <Link
                  href="/account-settings"
                  className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                  role="menuitem"
                  onClick={() => setAccountNavbarOpen(false)}
                >
                  Account Settings
                </Link>
                <div className="border-t border-[#E6E6E6] mt-[2px] mb-[2px]" />
                <button
                  className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                  role="menuitem"
                  onClick={onLogout}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                className="flex items-center w-full px-4 h-10 w-[170px] text-button text-dark-gray hover:text-black hover:bg-secondary rounded-md"
                role="menuitem"
                onClick={onSignIn}
              >
                Log in
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};