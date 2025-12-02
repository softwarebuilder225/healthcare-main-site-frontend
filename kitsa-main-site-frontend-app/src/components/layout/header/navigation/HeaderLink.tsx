import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderItem, SubmenuItem } from "@/types/header-menu";
import { DownOutlined, RightOutlined } from "@ant-design/icons";

type MenuItem = HeaderItem | SubmenuItem;

const HeaderLink: React.FC<{
  item: MenuItem;
  align?: "left" | "right";
  level?: number;
}> = ({ item, align = "left", level = 0 }) => {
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
    // Only handle hover for top-level menus (level 0)
    if (level === 0) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (item.submenu) {
        setSubmenuOpen(true);
      }
    }
  };

  const handleMouseLeave = () => {
    // Only handle hover for top-level menus (level 0)
    if (level === 0 && item.submenu) {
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

  const handleNestedClick = (e: React.MouseEvent) => {
    // For nested menus (level > 0), always toggle on click
    if (item.submenu) {
      e.preventDefault();
      setSubmenuOpen(!submenuOpen);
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
        className={`flex gap-1 font-roboto items-center px-2 py-[0.47rem] rounded-md transition-colors duration-300 font-medium text-sm ${
          (pathname + "/").includes(item.href + "/")
            ? "text-[#1677FF] hover:bg-[#911E4224]"
            : "text-[#344545] hover:bg-[#911E4224] dark:text-white dark:hover:text-[#0057c2]"
        }`}
        style={{
          paddingLeft: level > 0 ? `${8 + level * 16}px` : undefined,
        }}
        onClick={level > 0 ? handleNestedClick : handleParentClick}
      >
        {item.label}
        {item.submenu && (
          <div className="ml-1">
            {submenuOpen ? (
              <DownOutlined style={{ fontSize: 10, stroke: "1.5" }} />
            ) : (
              <RightOutlined style={{ fontSize: 10, stroke: "1.5" }} />
            )}
          </div>
        )}
      </Link>
      {item.submenu && (
        <div
          className={`${
            level === 0
              ? `absolute ${
                  align === "right" ? "right-0" : "left-0"
                } mt-2 min-w-52 w-max max-w-80 bg-white dark:bg-gray-700 shadow-lg rounded-lg transition-opacity duration-300 z-50`
              : "transition-all duration-300 overflow-hidden"
          } ${submenuOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
          style={
            level > 0
              ? {
                  maxHeight: submenuOpen ? "500px" : "0px",
                  paddingTop: submenuOpen ? "4px" : "0px",
                  paddingBottom: submenuOpen ? "4px" : "0px",
                }
              : {}
          }
          onMouseEnter={level === 0 ? handleMouseEnter : undefined}
          onMouseLeave={level === 0 ? handleMouseLeave : undefined}
        >
          {item.submenu.map((subItem, index) => (
            <HeaderLink
              key={index}
              item={subItem}
              align={align}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeaderLink;
