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
  { label: "Sites", href: "/sites", title: "Sites", path: "/sites" },
  {
    label: "Sponsors",
    href: "/sponsors",
    title: "Sponsors",
    path: "/sponsors",
  },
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
