export type SubmenuItem = {
  label: string;
  href: string;
};

export type HeaderItem = {
  label: string;
  href: string;
  id: string;
  path: string;
  submenu?: SubmenuItem[];
  isExternal?: boolean;
};
