import { HeaderItem } from "@/types/menu";

export const headerMenuButtonData: HeaderItem[] = [
  { label: "Site Finder", href: "/site-finder" },
];

export const headerMenuData: HeaderItem[] = [
  { label: "Home", href: "/" },
  { label: "Sites", href: "/sites/" },
  { label: "Sponsors", href: "/sponsors/" },
  {
    label: "Company",
    href: "#",
    submenu: [
      { label: "About Us", href: "/about-us/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  { label: "Terms and Conditions", href: "/terms-and-conditions/" },
];
