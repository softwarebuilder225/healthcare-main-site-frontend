import { HeaderItem } from "@/types/header-menu";

export const headerMenuButtonData: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/sites",
    id: "site-finder",
    path: "/sites",
  },
];

export const headerMenuData: HeaderItem[] = [
  { label: "Home", href: "/", id: "home", path: "/" },
  // { label: "Sites", href: "/for-sites", title: "Sites", path: "/for-sites" },
  // {
  //   label: "Sponsors",
  //   href: "/for-sponsors",
  //   title: "Sponsors",
  //   path: "/for-sponsors",
  // },
  {
    label: "Company",
    href: "#",
    id: "company",
    path: "#",
    submenu: [
      { label: "About Us", href: "/about-us" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const siteFinderHeaderMenuData: HeaderItem[] = [
  { label: "Site Finder", href: "/sites", id: "site-finder", path: "/sites" },
  { label: "Saved Sites", href: "/saved-sites", id: "saved-sites", path: "/saved-sites" },
  { label: "Site Agent", href: "/site-agent", id: "site-agent", path: "/site-agent" },
  { label: "Protocol Finder", href: "/protocol-finder", id: "protocol-finder", path: "/protocol-finder" },
];

export const headerAuthMenuData: HeaderItem[] = [
  { label: "Saved Sites", href: "/saved-sites", id: "saved-sites", path: "/saved-sites" },
  { label: "Site Agent", href: "/site-agent", id: "site-agent", path: "/site-agent" },
  { label: "Protocol Finder", href: "/protocol-finder", id: "protocol-finder", path: "/protocol-finder" },
  { label: "Account Settings", href: "/account-settings", id: "account-settings", path: "/account-settings" },
];
