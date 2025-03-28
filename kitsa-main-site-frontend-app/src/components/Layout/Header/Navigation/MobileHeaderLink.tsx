"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderItem } from "@/types/menu";

interface MobileHeaderLinkProps {
  item: HeaderItem;
  closeMenu: () => void;
}

const MobileHeaderLink: React.FC<MobileHeaderLinkProps> = ({
  item,
  closeMenu,
}) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const pathname = usePathname();

  const toggleSubmenu = (e: React.MouseEvent) => {
    if (item.submenu) {
      e.preventDefault();
      setSubmenuOpen(!submenuOpen);
    }
  };

  const handleClick = () => {
    closeMenu();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between w-full my-1">
        {item.submenu ? (
          <button
            onClick={toggleSubmenu}
            className={`text-link flex items-center justify-between w-full px-3 py-2 rounded-md transition-colors duration-200 ${
              pathname === item.href
                ? "text-brand hover:bg-secondary"
                : "text-secondary-900 dark:text-white hover:bg-secondary dark:hover:text-brand"
            }`}
          >
            {item.label}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              className={`ml-1 transform transition-transform ${
                submenuOpen ? "rotate-180" : ""
              }`}
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m6 9l6 6l6-6"
              />
            </svg>
          </button>
        ) : (
          <Link
            href={item.href}
            className={`text-base font-medium block w-full px-3 py-2 rounded-md transition-colors duration-200 ${
              pathname === item.href
                ? "text-brand hover:bg-secondary"
                : "text-secondary-900 dark:text-white hover:bg-secondary dark:hover:text-brand"
            }`}
            onClick={handleClick}
          >
            {item.label}
          </Link>
        )}
      </div>
      {item.submenu && submenuOpen && (
        <div className="pl-4 border-l border-gray-200 mt-1 mb-2 ml-2">
          {item.submenu.map((subItem, index) => (
            <Link
              key={index}
              href={subItem.href}
              className={`text-sub-link font-medium block py-2 px-3 my-1 rounded-md ${
                pathname === subItem.href
                  ? "text-brand hover:bg-secondary"
                  : "text-secondary-900 dark:text-white hover:bg-secondary hover:text-brand"
              }`}
              onClick={handleClick}
            >
              {subItem.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MobileHeaderLink;
