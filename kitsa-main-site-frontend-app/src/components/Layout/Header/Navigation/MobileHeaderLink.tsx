import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { HeaderItem } from "../../../../types/menu";

interface MobileHeaderLinkProps {
  item: HeaderItem;
  closeMenu: () => void;
}

const MobileHeaderLink: React.FC<MobileHeaderLinkProps> = ({ item, closeMenu }) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const submenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        submenuOpen &&
        submenuRef.current &&
        !submenuRef.current.contains(event.target as Node)
      ) {
        setSubmenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [submenuOpen]);

  const handleToggle = (e: React.MouseEvent) => {
    if (item.submenu) {
      e.preventDefault();
      setSubmenuOpen(!submenuOpen);
    }
  };

  const handleSubItemClick = () => {
    setSubmenuOpen(false);
    closeMenu();
  };

  return (
    <div className="relative w-full" ref={submenuRef}>
      {item.submenu ? (
        <div
          onClick={handleToggle}
          className="flex items-center justify-between w-full py-2 text-muted focus:outline-none cursor-pointer"
        >
          {item.label}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1.5em"
            height="1.5em"
            viewBox="0 0 24 24"
            className={`transition-transform duration-300 ${submenuOpen ? "rotate-180" : ""}`}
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
        </div>
      ) : (
        <Link
          href={item.href}
          onClick={closeMenu}
          className="flex items-center w-full py-2 text-muted focus:outline-none"
        >
          {item.label}
        </Link>
      )}
      
      {submenuOpen && item.submenu && (
        <div className="p-2 w-full rounded-md mt-1 transition-all duration-300">
          {item.submenu.map((subItem, index) => (
            <Link
              key={index}
              href={subItem.href}
              onClick={handleSubItemClick}
              className="block py-2 px-3 text-gray-500 hover:bg-gray-200 rounded hover:text-black transition-colors"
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