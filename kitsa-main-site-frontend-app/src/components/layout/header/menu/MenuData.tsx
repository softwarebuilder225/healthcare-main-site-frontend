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
    href: "#",
    id: "for-sites",
    path: "#",
    submenu: [
      {
        label: "Overview",
        href: "/for-sites",
        id: "for-sites",
        path: "/for-sites",
      },
      {
        label: "Prescreener",
        id: "prescreener",
        href: "/for-sites/prescreener",
      },
    ],
  },
  {
    label: "For Sponsors",
    href: "#",
    id: "for-sponsors",
    path: "#",
    submenu: [
      {
        label: "Overview",
        href: "/for-sponsors",
      },
      {
        label: "KScribe",
        href: "/for-sponsors/kscribe",
      },
      {
        label: "Site Selection",
        href: "/for-sponsors/site-selection",
      },
    ],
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
        label: "AI-Powered Trial Management",
        href: "#",
        id: "ai-powered-trial-management",
        path: "#",
        submenu: [
          {
            label: "Intelligent Trial Operations",
            href: "/resources/intelligent-trial-operations",
          },
          {
            label: "Automating Clinical Workflows",
            href: "/resources/automating-clinical-workflows",
          },
          {
            label: "Precision Screening Frameworks",
            href: "/resources/precision-screening-frameworks",
          },
          {
            label: "Optimized Site Enablement",
            href: "/resources/optimized-site-enablement",
          },
          {
            label: "Adaptive Trial Performance",
            href: "/resources/adaptive-trial-performance",
          },
        ],
      },
      {
        label: "Clinical Trial Recruitment Solutions",
        href: "#",
        id: "clinical-trial-recruitement-solutions",
        path: "#",
        submenu: [
          {
            label: "Clinical Trial Recruitment",
            href: "/resources/clinical-trial-recruitment-solutions",
          },
          {
            label: "Clinical Trial Recruitment Challenges",
            href: "/resources/clinical-trial-recruitment-challenges",
          },
          {
            label: "Clinical Trial Recruitment Strategies",
            href: "/resources/clinical-trial-recruitment-strategies",
          },
          {
            label: "Clinical Trial Patient Recruitment ",
            href: "/resources/clinical-trial-patient-recruitment",
          },
          {
            label: "Patient Recruitment Solutions",
            href: "/resources/patient-recruitment-solutions",
          },
        ],
      },
      {
        label: "AI driven Site Selection",
        href: "#",
        id: "ai-driven-site-selection",
        path: "#",
        submenu: [
          {
            label: "AI-Driven Clinical Operations",
            href: "/resources/ai-driven-clinical-operations",
          },
          {
            label: "Intelligent Site Selection",
            href: "/resources/intelligent-site-selection",
          },
          {
            label: "Next-Gen Patient Recruitment",
            href: "/resources/next-gen-patient-recruitment",
          },
          {
            label: "Revenue & Visibility for CROs",
            href: "/resources/revenue-and-visibility-for-cros",
          },
          {
            label: "Smart Protocol Design",
            href: "/resources/smart-protocol-design",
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
  },

  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "masi",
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
    id: "mypr",
    path: "/my-protocols",
  },
  {
    label: "My Trials",
    href: "/my-trials",
    id: "myt",
    path: "/my-trials",
  },
  {
    label: "My PreScreenings",
    href: "/prescreening",
    id: "myps",
    path: "/prescreening",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "myvo",
    path: "/my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trfi",
    path: "/trial-finder/dashboard",
  },
  {
    label: "Site Selection",
    href: "/site-selection",
    id: "sise",
    path: "/site-selection",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "ksad",
    path: "#",
    submenu: [
      {
        label: "Site Curation",
        id: "kitsa-admin-site-curation",
        href: "/kitsa-admin/site-curation/main",
      },
      {
        label: "Manage Orgs & Users",
        id: "kitsa-admin-manage-orgs-users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
      },
      {
        label: "Manage Apps",
        id: "kitsa-admin-manage-apps",
        href: "/kitsa-admin/manage-apps/org-management",
      },
      {
        label: "Manage Site Requests",
        id: "kitsa-admin-manage-site-requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
      },
      {
        label: "Manage Layers",
        id: "kitsa-admin-manage-layers",
        href: "/kitsa-admin/manage-layers/group-centric",
      },
      {
        label: "Manage Protocols",
        id: "kitsa-admin-manage-protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
      },
      {
        label: "Manage IE",
        id: "kitsa-admin-manage-ie",
        href: "/kitsa-admin/manage-ie/source",
      },
      {
        label: "Manage My Trials",
        id: "kitsa-admin-manage-my-trials",
        href: "/kitsa-admin/manage-my-trials",
      },
      {
        label: "Manage Site Selection",
        id: "kitsa-admin-manage-site-selections",
        href: "/kitsa-admin/manage-site-selections",
      },
      {
        label: "Manage Pipelines",
        id: "kitsa-admin-manage-pipelines",
        href: "/kitsa-admin/pipelines/definitions",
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
    href: "#",
    id: "for-sites",
    path: "#",
    submenu: [
      {
        label: "Overview",
        href: "/for-sites",
        id: "for-sites",
        path: "/for-sites",
      },
      {
        label: "Prescreener",
        id: "prescreener",
        href: "/for-sites/prescreener",
      },
    ],
  },
  {
    label: "For Sponsors",
    href: "#",
    id: "for-sponsors",
    path: "#",
    submenu: [
      {
        label: "Overview",
        href: "/for-sponsors",
      },
      {
        label: "KScribe",
        href: "/for-sponsors/kscribe",
      },
      {
        label: "Site Selection",
        href: "/for-sponsors/site-selection",
      },
    ],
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
        label: "AI-Powered Trial Management",
        href: "#",
        id: "ai-powered-trial-management",
        path: "#",
        submenu: [
          {
            label: "Intelligent Trial Operations",
            href: "/resources/intelligent-trial-operations",
          },
          {
            label: "Automating Clinical Workflows",
            href: "/resources/automating-clinical-workflows",
          },
          {
            label: "Precision Screening Frameworks",
            href: "/resources/precision-screening-frameworks",
          },
          {
            label: "Optimized Site Enablement",
            href: "/resources/optimized-site-enablement",
          },
          {
            label: "Adaptive Trial Performance",
            href: "/resources/adaptive-trial-performance",
          },
        ],
      },
      {
        label: "Clinical Trial Recruitment Solutions",
        href: "#",
        id: "clinical-trial-recruitement-solutions",
        path: "#",
        submenu: [
          {
            label: "Clinical Trial Recruitment",
            href: "/resources/clinical-trial-recruitment-solutions",
          },
          {
            label: "Clinical Trial Recruitment Challenges",
            href: "/resources/clinical-trial-recruitment-challenges",
          },
          {
            label: "Clinical Trial Recruitment Strategies",
            href: "/resources/clinical-trial-recruitment-strategies",
          },
          {
            label: "Clinical Trial Patient Recruitment ",
            href: "/resources/clinical-trial-patient-recruitment",
          },
          {
            label: "Patient Recruitment Solutions",
            href: "/resources/patient-recruitment-solutions",
          },
        ],
      },
      {
        label: "AI driven Site Selection",
        href: "#",
        id: "ai-driven-site-selection",
        path: "#",
        submenu: [
          {
            label: "AI-Driven Clinical Operations",
            href: "/resources/ai-driven-clinical-operations",
          },
          {
            label: "Intelligent Site Selection",
            href: "/resources/intelligent-site-selection",
          },
          {
            label: "Next-Gen Patient Recruitment",
            href: "/resources/next-gen-patient-recruitment",
          },
          {
            label: "Revenue & Visibility for CROs",
            href: "/resources/revenue-and-visibility-for-cros",
          },
          {
            label: "Smart Protocol Design",
            href: "/resources/smart-protocol-design",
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
  },
  {
    label: "Saved Sites",
    href: "/saved-sites",
    id: "saved-sites",
    path: "/saved-sites",
  },
  {
    label: "Manage Sites",
    href: "/manage-sites",
    id: "masi",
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
    id: "mypr",
    path: "/my-protocols",
  },
  {
    label: "My Trials",
    href: "/my-trials",
    id: "myt",
    path: "/my-trials",
  },
  {
    label: "My PreScreenings",
    href: "/prescreening",
    id: "myps",
    path: "/prescreening",
  },
  {
    label: "My Volunteers",
    href: "/my-volunteers",
    id: "myvo",
    path: "/my-volunteers",
  },
  {
    label: "Trial Finder",
    href: "/trial-finder/dashboard",
    id: "trfi",
    path: "/trial-finder/dashboard",
  },
  {
    label: "Site Selection",
    href: "/site-selection",
    id: "sise",
    path: "/site-selection",
  },
  {
    label: "Kitsa Management",
    href: "#",
    id: "ksad",
    path: "#",
    submenu: [
      {
        label: "Site Curation",
        id: "kitsa-admin-site-curation",
        href: "/kitsa-admin/site-curation/main",
      },
      {
        label: "Manage Orgs & Users",
        id: "kitsa-admin-manage-orgs-users",
        href: "/kitsa-admin/manage-orgs-users/manage-users",
      },
      {
        label: "Manage Apps",
        id: "kitsa-admin-manage-apps",
        href: "/kitsa-admin/manage-apps/org-management",
      },
      {
        label: "Manage Site Requests",
        id: "kitsa-admin-manage-site-requests",
        href: "/kitsa-admin/claim-request-site/claim-site",
      },
      {
        label: "Manage Layers",
        id: "kitsa-admin-manage-layers",
        href: "/kitsa-admin/manage-layers/group-centric",
      },
      {
        label: "Manage Protocols",
        id: "kitsa-admin-manage-protocols",
        href: "/kitsa-admin/manage-protocols/protocols",
      },
      {
        label: "Manage IE",
        id: "kitsa-admin-manage-ie",
        href: "/kitsa-admin/manage-ie/source",
      },
      {
        label: "Manage My Trials",
        id: "kitsa-admin-manage-my-trials",
        href: "/kitsa-admin/manage-my-trials",
      },
      {
        label: "Manage Site Selection",
        id: "kitsa-admin-manage-site-selections",
        href: "/kitsa-admin/manage-site-selections",
      },
      {
        label: "Manage Pipelines",
        id: "kitsa-admin-manage-pipelines",
        href: "/kitsa-admin/pipelines/definitions",
      },
    ],
  },
];
