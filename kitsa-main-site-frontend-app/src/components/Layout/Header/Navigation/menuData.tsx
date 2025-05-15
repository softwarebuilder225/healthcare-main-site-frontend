import { HeaderItem } from "@/types/menu";

export const headerMenuButtonData: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/site-finder",
    title: "Site Finder",
    path: "/site-finder",
  },
];

export const headerMenuData: HeaderItem[] = [
  { label: "Home", href: "/", title: "Home", path: "/" },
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
    title: "Company",
    path: "#",
    submenu: [
      { label: "About Us", href: "/about-us" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const siteFinderHeaderMenuData: HeaderItem[] = [
  { label: "Site Finder", href: "/site-finder", title: "Site Finder", path: "/site-finder" },
  { label: "Saved Sites", href: "/saved-sites", title: "Saved Sites", path: "/saved-sites" },
  // { label: "Site Agent", href: "/site-agent", title: "Site Agent", path: "/site-agent" },
];

export const headerAuthMenuData: HeaderItem[] = [
  { label: "Saved Sites", href: "/saved-sites", title: "Saved Sites", path: "/saved-sites" },
  // { label: "Site Agent", href: "/site-agent", title: "Site Agent", path: "/site-agent" },
  { label: "Account Settings", href: "/account-settings", title: "Account Settings", path: "/account-settings" },
];
