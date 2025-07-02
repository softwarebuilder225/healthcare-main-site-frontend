"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { HeaderItem } from "@/types/header-menu";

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
            className={`text-button flex items-center justify-between w-full px-3 py-2 rounded-md transition-colors duration-200 ${
              pathname === item.href
                ? "text-[#0057c2] hover:bg-secondary"
                : "text-gray-700 dark:text-white hover:bg-secondary dark:hover:text-[#0057c2]"
            }`}
          >
            {item.label}
            {submenuOpen ? (
              <ChevronUp className="ml-1 w-4 h-4" />
            ) : (
              <ChevronDown className="ml-1 w-4 h-4" />
            )}
          </button>
        ) : (
          <Link
            href={item.href}
            className={`text-button block w-full px-3 py-2 rounded-md transition-colors duration-200 ${
              pathname === item.href
                ? "text-[#0057c2] hover:bg-secondary"
                : "text-gray-700 dark:text-white hover:bg-secondary dark:hover:text-[#0057c2]"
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
              className={`text-button font-medium block py-2 px-3 my-1 rounded-md ${
                pathname === subItem.href
                  ? "text-[#0057c2] hover:bg-secondary"
                  : "text-gray-700 dark:text-white hover:bg-secondary hover:text-[#0057c2]"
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
