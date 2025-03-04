import { HeaderItem } from "@/types/menu";

export const headerSiteData: HeaderItem[] = [
  { label: "Site Finder", href: "/site-finder" },
];

export const headerMenuData: HeaderItem[] = [
  { label: "Home", href: "#home-section" },
  {
    label: "Solutions",
    href: "#about-section",
    submenu: [
      { label: "ARK Clinical Trials", href: "/solutions/ark-clinical-trials-new" },
      { label: "Pre-Screening", href: "/solutions/pre-screening-service" },
    ],
  },
  { label: "Team", href: "/team" },
];
