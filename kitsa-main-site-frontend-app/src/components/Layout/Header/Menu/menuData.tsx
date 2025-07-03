import { HeaderItem } from "@/types/header-menu";

export const headerMenuButtonData: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/s",
    id: "site-finder",
    path: "/s",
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

export const kitsaMenuData: HeaderItem[] = [
  {
    label: "Kitsa Admin",
    href: "#",
    id: "kitsa-admin",
    path: "#",
    submenu: [
      { label: "Manage Orgs", href: "/kitsa-admin/manage-orgs" },
      { label: "Manage Users", href: "/kitsa-admin/manage-users" }
    ],
  },
];

export const myProtocolsMenuData: HeaderItem[] = [
  {
    label: "My Protocols",
    href: "/my-protocols",
    id: "my-protocols",
    path: "/my-protocols",
  },
];

export const trialFinderMenuData: HeaderItem[] = [
  {
    label: "Trial Finder",
    href: "/trial-finder/search-trials",
    id: "trial-finder",
    path: "/trial-finder/search-trials",
  },
];

export const siteFinderHeaderMenuData: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/s",
    id: "site-finder",
    path: "/s",
  },
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
  },
  // {
  //   label: "Protocol Agent",
  //   href: "/protocol-agent",
  //   id: "protocol-agent",
  //   path: "/protocol-agent",
  // },
];

export const headerAuthMenuData: HeaderItem[] = [
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
  },
  // {
  //   label: "Protocol Agent",
  //   href: "/protocol-agent",
  //   id: "protocol-agent",
  //   path: "/protocol-agent",
  // },
  {
    label: "User Settings",
    href: "/settings/user-settings",
    id: "user-settings",
    path: "/settings/user-settings",
  },
];
