import { HeaderItem } from "@/types/header-menu";

export const mobileMenu: HeaderItem[] = [
  { label: "Home", href: "/", id: "home", path: "/" },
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

export const mobileAuthMenu: HeaderItem[] = [
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
    isNonKitsa: true,
  },
  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "manage-sites",
    path: "/manage-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
  },
  {
    label: "My Protocols",
    href: "/my-protocols",
    id: "my-protocols",
    path: "/my-protocols",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "my-volunteers",
    path: "/my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trial-finder",
    path: "/trial-finder/dashboard",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "kitsa-admin",
    path: "#",
    submenu: [
      {
        label: "Site Curation",
        href: "/kitsa-admin/site-curation/main",
      },
      {
        label: "Manage Orgs & Users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
      },
      // {
      //   label: "Manage Apps",
      //   href: "/kitsa-admin/manage-apps/org-management",
      // },
      {
        label: "Manage Site Requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
      },
      {
        label: "Manage Layers",
        href: "/kitsa-admin/manage-layers/group-centric",
      },
      {
        label: "Manage Protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
      },
      { label: "Manage Pipelines", href: "/kitsa-admin/pipelines/definitions" },
    ],
  },
  {
    label: "Settings",
    href: "/settings/user-profile",
    id: "settings",
    path: "/settings/user-profile",
  },
];

export const desktopMenu: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/s",
    id: "site-finder",
    path: "/s",
    isNonKitsa: true,
  },
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
    isNonKitsa: true,
  },
  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "manage-sites",
    path: "/manage-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
  },
  {
    label: "My Protocols",
    href: "/my-protocols",
    id: "my-protocols",
    path: "/my-protocols",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "my-volunteers",
    path: "/my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trial-finder",
    path: "/trial-finder/dashboard",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "kitsa-admin",
    path: "#",
    submenu: [
      {
        label: "Site Curation",
        href: "/kitsa-admin/site-curation/main",
      },
      {
        label: "Manage Orgs & Users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
      },
      // {
      //   label: "Manage Apps",
      //   href: "/kitsa-admin/manage-apps/org-management",
      // },
      {
        label: "Manage Site Requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
      },
      {
        label: "Manage Layers",
        href: "/kitsa-admin/manage-layers/group-centric",
      },
      {
        label: "Manage Protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
      },
      { label: "Manage Pipelines", href: "/kitsa-admin/pipelines/definitions" },
    ],
  },
];
