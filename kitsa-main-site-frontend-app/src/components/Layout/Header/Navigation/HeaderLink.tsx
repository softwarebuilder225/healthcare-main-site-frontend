import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderItem } from "@/types/menu";

const HeaderLink: React.FC<{ item: HeaderItem }> = ({ item }) => {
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
        className={`text-link flex items-center px-3 py-1.5 rounded-md transition-colors duration-300 ${
          pathname === item.href
            ? "text-brand hover:bg-secondary"
            : "text-secondary-900 hover:text-black hover:bg-secondary dark:text-white dark:hover:text-brand"
        }`}
        onClick={handleParentClick}
      >
        {item.label}
        {item.submenu && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1.5em"
            height="1.5em"
            viewBox="0 0 24 24"
            className="ml-1"
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="m7 10l5 5l5-5"
            />
          </svg>
        )}
      </Link>
      {item.submenu && (
        <div
          className={`absolute py-2 left-0 mt-2 w-52 bg-white dark:bg-gray-700 shadow-lg rounded-lg transition-opacity duration-300 z-50 ${
            submenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {item.submenu.map((subItem, index) => (
            <Link
              key={index}
              href={subItem.href}
              className={`flex items-center text-sub-link mx-1 px-4 py-2 h-10 rounded-md transition-colors duration-200 ${
                pathname === subItem.href
                  ? "text-brand hover:bg-secondary"
                  : "text-secondary-900 hover:text-black hover:bg-secondary dark:text-white dark:hover:text-brand"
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
("flex items-center w-full px-4 h-10 w-[170px] text-body font-normal text-dark-gray hover:text-black hover:bg-secondary rounded-md");
