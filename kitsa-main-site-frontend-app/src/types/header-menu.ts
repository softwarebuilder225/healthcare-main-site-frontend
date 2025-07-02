import { User, UserOrg } from "./auth";

export type SubmenuItem = {
  label: string;
  href: string;
};

export type HeaderItem = {
  label: string;
  href: string;
  id: string;
  path: string;
  submenu?: SubmenuItem[];
  isExternal?: boolean;
};

export interface AccountDropdownProps {
  isAuthenticated: boolean;
  accountNavbarOpen: boolean;
  setAccountNavbarOpen: (open: boolean) => void;
  onSignIn: () => void;
  onLogout: () => void;
  accountMenuRef: React.RefObject<HTMLDivElement>;
  user?: User;
  activeOrganization: UserOrg | null;
  availableOrganizations: UserOrg[];
  updatingActiveOrg: boolean;
  handleOrganizationSelect: (orgId: string) => void;
  showOrgSwitcher: boolean;
  setShowOrgSwitcher: (show: boolean) => void;
}

export interface MobileMenuProps {
  navbarOpen: boolean;
  setNavbarOpen: (open: boolean) => void;
  mobileMenuRef: React.RefObject<HTMLDivElement>;
  isAuthenticated: boolean;
  filteredHeaderAuthMenuData: HeaderItem[];
  onSignIn: () => void;
  onLogout: () => void;
  user?: User;
  activeOrganization: UserOrg | null;
  availableOrganizations: UserOrg[];
  updatingActiveOrg: boolean;
  handleOrganizationSelect: (orgId: string) => void;
  showOrgSwitcher: boolean;
  setShowOrgSwitcher: (show: boolean) => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  ariaLabel: string;
}

export interface MobileGeoSearchProps {
  isSiteFinder: boolean;
}
