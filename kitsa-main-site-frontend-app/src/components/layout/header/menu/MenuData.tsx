import { HeaderItem } from "@/types/header-menu";

export const mobileCommonMenu: HeaderItem[] = [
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

export const mobileNonAuthMenu: HeaderItem[] = [
  {
    label: "For Sites",
    href: "/for-sites",
    id: "for-sites",
    path: "/for-sites",
  },
  {
    label: "For Sponsors",
    href: "/for-sponsors",
    id: "for-sponsors",
    path: "/for-sponsors",
  },
  {
    label: "Resources",
    href: "#",
    id: "resources",
    path: "#",
    submenu: [
      {
        label: "Blogs",
        href: "/blogs",
      },
      {
        label: "Clinical Trial Software",
        href: "#",
        id: "clinical-trial-software",
        path: "#",
        submenu: [
          {
            label: "AI-Powered Clinical Trial Software",
            href: "/resource/ai-powered-clinical-trial-software",
          },
          {
            label: "Patient Recruitment Software",
            href: "/resource/clinical-trial-solutions-for-patient-recruitment",
          },
          {
            label: "Reduce Manual Work in Trials",
            href: "/resource/clinical-trial-software-to-reduce-manual-work",
          },
          {
            label: "Screening Success Software",
            href: "/resource/clinical-trial-recruitment-software-for-screening-success",
          },
          {
            label: "Clinical Trial Site Selection",
            href: "/resource/faster-clinical-trial-site-selection",
          },
        ],
      },
    ],
  },
];

export const mobileAuthMenu: HeaderItem[] = [
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
    appId: "saved-sites",
  },
  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "manage-sites",
    path: "/manage-sites",
    appId: "manage-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
    appId: "site-agent",
  },
  {
    label: "My Protocols",
    href: "/my-protocols",
    id: "my-protocols",
    path: "/my-protocols",
    appId: "my-protocols",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "my-volunteers",
    path: "/my-volunteers",
    appId: "my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trial-finder",
    path: "/trial-finder/dashboard",
    appId: "trial-finder",
  },
  {
    label: "Site Selection",
    href: "/site-selection",
    id: "site-selection",
    path: "/site-selection",
    appId: "site-selection",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "kitsa-admin",
    path: "#",
    appId: "kitsa-admin",
    submenu: [
      {
        label: "Site Curation",
        id: "kitsa-admin-site-curation",
        href: "/kitsa-admin/site-curation/main",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Orgs & Users",
        id: "kitsa-admin-manage-orgs-users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Apps",
        id: "kitsa-admin-manage-apps",
        href: "/kitsa-admin/manage-apps/org-management",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Site Requests",
        id: "kitsa-admin-manage-site-requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Layers",
        id: "kitsa-admin-manage-layers",
        href: "/kitsa-admin/manage-layers/group-centric",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Protocols",
        id: "kitsa-admin-manage-protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Pipelines",
        id: "kitsa-admin-manage-pipelines",
        href: "/kitsa-admin/pipelines/definitions",
        appId: "kitsa-admin",
      },
    ],
  },
  {
    label: "Settings",
    href: "/settings/user-profile",
    id: "settings",
    path: "/settings/user-profile",
  },
];

export const desktopNonAuthMenu: HeaderItem[] = [
  {
    label: "Home",
    href: "/",
    id: "home",
    path: "/",
  },
  {
    label: "For Sites",
    href: "/for-sites",
    id: "for-sites",
    path: "/for-sites",
  },
  {
    label: "For Sponsors",
    href: "/for-sponsors",
    id: "for-sponsors",
    path: "/for-sponsors",
  },
  {
    label: "Resources",
    href: "#",
    id: "resources",
    path: "#",
    submenu: [
      {
        label: "Blogs",
        href: "/blogs",
      },
      {
        label: "Clinical Trial Software",
        href: "#",
        id: "clinical-trial-software",
        path: "#",
        submenu: [
          {
            label: "AI-Powered Clinical Trial Software",
            href: "/resource/ai-powered-clinical-trial-software",
          },
          {
            label: "Patient Recruitment Software",
            href: "/resource/clinical-trial-solutions-for-patient-recruitment",
          },
          {
            label: "Reduce Manual Work in Trials",
            href: "/resource/clinical-trial-software-to-reduce-manual-work",
          },
          {
            label: "Screening Success Software",
            href: "/resource/clinical-trial-recruitment-software-for-screening-success",
          },
          {
            label: "Clinical Trial Site Selection",
            href: "/resource/faster-clinical-trial-site-selection",
          },
        ],
      },
    ],
  },
];

export const desktopAuthMenu: HeaderItem[] = [
  {
    label: "Site Finder",
    href: "/s",
    id: "site-finder",
    path: "/s",
    appId: "site-finder",
  },
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
    appId: "saved-sites",
  },
  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "manage-sites",
    path: "/manage-sites",
    appId: "manage-sites",
  },
  {
    label: "Site Agent",
    href: "/site-agent",
    id: "site-agent",
    path: "/site-agent",
    appId: "site-agent",
  },
  {
    label: "My Protocols",
    href: "/my-protocols",
    id: "my-protocols",
    path: "/my-protocols",
    appId: "my-protocols",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "my-volunteers",
    path: "/my-volunteers",
    appId: "my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trial-finder",
    path: "/trial-finder/dashboard",
    appId: "trial-finder",
  },
  {
    label: "Site Selection",
    href: "/site-selection",
    id: "site-selection",
    path: "/site-selection",
    appId: "site-selection",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "kitsa-admin",
    path: "#",
    appId: "kitsa-admin",
    submenu: [
      {
        label: "Site Curation",
        id: "kitsa-admin-site-curation",
        href: "/kitsa-admin/site-curation/main",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Orgs & Users",
        id: "kitsa-admin-manage-orgs-users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Apps",
        id: "kitsa-admin-manage-apps",
        href: "/kitsa-admin/manage-apps/org-management",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Site Requests",
        id: "kitsa-admin-manage-site-requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Layers",
        id: "kitsa-admin-manage-layers",
        href: "/kitsa-admin/manage-layers/group-centric",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Protocols",
        id: "kitsa-admin-manage-protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
        appId: "kitsa-admin",
      },
      {
        label: "Manage Pipelines",
        id: "kitsa-admin-manage-pipelines",
        href: "/kitsa-admin/pipelines/definitions",
        appId: "kitsa-admin",
      },
    ],
  },
];
