import React, { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { twMerge } from "tailwind-merge";
import Spin from "@/components/ui/Spin";

export interface MenuItem {
  id: string;
  label: string;
  buttonType?: "primary" | "secondary" | "tertiary" | "quaternary";
  onClick: (...args: any[]) => void;
  disabled?: boolean;
  customIcon?: React.ReactNode;
}

interface ActionButtonsProps {
  menuItems: MenuItem[];
  defaultSelected?: string;
  isLoading?: boolean;
  loadingButtonId?: string | null;
  minWidth?: string;
  className?: string;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  menuItems,
  defaultSelected,
  isLoading = false,
  loadingButtonId = null,
  minWidth = "150px",
  className,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedButton, setSelectedButton] = useState<MenuItem | null>(null);
  const selectedButtonRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultSelected) {
      setSelectedButton(
        menuItems.find((item) => item.id === defaultSelected) ||
          menuItems[0] ||
          null
      );
    } else if (menuItems.length > 0) {
      setSelectedButton(menuItems[0]);
    }
  }, [menuItems, defaultSelected]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setAnchorEl(null);
      }
    };

    if (anchorEl) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [anchorEl]);

  const handleDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleButtonClick = (item: MenuItem) => {
    setSelectedButton(item);
    item.onClick();
    handleClose();
  };

  const filteredMenuItems =
    menuItems?.filter((item) => item?.id !== selectedButton?.id) || [];

  return (
    <div className={twMerge("flex flex-col items-end relative", className)}>
      {/* Split button */}
      <div className="inline-flex h-8 overflow-hidden rounded-full bg-primary/10 text-primary shadow-none transition-colors hover:bg-primary/15">
        {selectedButton && (
          <button
            type="button"
            ref={selectedButtonRef as any}
            onClick={() => selectedButton.onClick()}
            disabled={
              selectedButton.disabled ||
              (isLoading && loadingButtonId === selectedButton.id)
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-none border-0 bg-transparent px-4 text-xs font-medium text-primary shadow-none hover:bg-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {selectedButton.customIcon}
            {selectedButton.label}
            {isLoading && loadingButtonId === selectedButton.id && (
              <Spin size="small" color="#1677ff" className="ml-1" />
            )}
          </button>
        )}

        {filteredMenuItems.length > 0 && (
          <button
            type="button"
            onClick={handleDropdownClick}
            disabled={isLoading && !loadingButtonId}
            aria-label="More actions"
            className="flex h-8 w-9 items-center justify-center border-l border-primary/15 text-primary transition-colors hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown panel */}
      {anchorEl && (
        <div
          ref={dropdownRef}
          className="absolute top-10 right-0 z-40 min-w-[var(--radix-dropdown-menu-trigger-width,160px)] overflow-hidden rounded-md border border-border bg-white shadow-md"
          style={{ minWidth: minWidth }}
        >
          <div className="py-1">
            {filteredMenuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleButtonClick(item)}
                disabled={
                  item.disabled || (isLoading && loadingButtonId === item.id)
                }
                className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-foreground hover:bg-muted focus:bg-muted focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{item.label}</span>
                {isLoading && loadingButtonId === item.id && (
                  <Spin size="small" color="#6b7280" className="ml-2" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionButtons;
