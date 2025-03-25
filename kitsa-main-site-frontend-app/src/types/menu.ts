export type SubmenuItem = {
  label: string;
  href: string;
};

export type HeaderItem = {
  label: string;
  href: string;
  title: string;
  path: string;
  submenu?: SubmenuItem[];
  isExternal?: boolean;
};
