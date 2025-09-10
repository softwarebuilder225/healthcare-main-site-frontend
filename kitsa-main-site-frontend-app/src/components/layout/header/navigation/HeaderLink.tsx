import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderItem } from "@/types/header-menu";

const HeaderLink: React.FC<{
  item: HeaderItem;
  align?: "left" | "right";
}> = ({ item, align = "left" }) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (item.submenu) {
      setSubmenuOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (item.submenu) {
      // Add a delay before closing the submenu
      timeoutRef.current = setTimeout(() => {
        setSubmenuOpen(false);
      }, 300); // 300ms delay gives users time to move to the submenu
    }
  };

  // Handle click outside to close menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setSubmenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClick = () => {
    // Only navigate if there's no submenu or if clicking a submenu item
    if (!item.submenu) {
      setSubmenuOpen(false);
    }
  };

  const handleParentClick = (e: React.MouseEvent) => {
    // If the item has a submenu, prevent navigation and toggle the submenu
    if (item.submenu) {
      e.preventDefault();
      setSubmenuOpen(!submenuOpen);
    } else {
      handleClick();
    }
  };

  return (
    <div
      className="relative"
      ref={menuRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={item.href}
        className={`flex gap-1 font-roboto items-center px-2 py-1.5 rounded-md transition-colors duration-300 font-medium text-sm ${
          pathname.includes(item.href)
            ? "text-[#1677FF] hover:bg-[#911E4224]"
            : "text-[#344545] hover:bg-[#911E4224] dark:text-white dark:hover:text-[#0057c2]"
        }`}
        onClick={handleParentClick}
      >
        {item.label}
        {item.submenu && (
          <svg
            width="8"
            height="5"
            viewBox="8 10 8 5"
            role="presentation"
            style={{ fontSize: 10 }}
          >
            <path
              fill="currentcolor"
              fillRule="evenodd"
              d="M8.292 10.293a1.01 1.01 0 0 0 0 1.419l2.939 2.965c.218.215.5.322.779.322s.556-.107.769-.322l2.93-2.955a1.01 1.01 0 0 0 0-1.419.987.987 0 0 0-1.406 0l-2.298 2.317-2.307-2.327a.99.99 0 0 0-1.406 0"
            />
          </svg>
        )}
      </Link>
      {item.submenu && (
        <div
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-2 min-w-52 w-max max-w-80 bg-white dark:bg-gray-700 shadow-lg rounded-lg transition-opacity duration-300 z-50 ${
            submenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {item.submenu.map((subItem, index) => (
            <Link
              key={index}
              href={subItem.href}
              className={`flex text-sm font-medium items-center px-4 py-2 h-10 rounded-md transition-colors duration-200 ${
                pathname === subItem.href
                  ? "text-[#1677FF] hover:bg-[#911E4224]"
                  : "text-[#344545] hover:text-black hover:bg-[#911E4224] dark:text-white dark:hover:text-[#0057c2]"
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

export default HeaderLink;
