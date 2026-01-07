import React, { useState, useEffect, useRef } from "react";
import { DownOutlined } from "@ant-design/icons";
import { twMerge } from "tailwind-merge";
import Button from "@/components/ui/Button";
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
    <div className={twMerge("flex flex-col items-end space-y-3 relative", className)}>
      <div className="flex items-stretch">
        {selectedButton && (
          <div ref={selectedButtonRef} className="flex">
            <Button
              variant={selectedButton.buttonType || "secondary"}
              title={selectedButton.label}
              onClick={() => selectedButton.onClick()}
              disabled={
                selectedButton.disabled ||
                (isLoading && loadingButtonId === selectedButton.id)
              }
              className={className}
              endIcon={
                isLoading && loadingButtonId === selectedButton.id ? (
                  <Spin
                    size="small"
                    color={`${
                      selectedButton.buttonType === "primary"
                        ? "#007BFF"
                        : "#ffffff"
                    }`}
                  />
                ) : null
              }
              startIcon={selectedButton.customIcon}
              norightborder={true}
            />
          </div>
        )}

        {filteredMenuItems.length > 0 && (
          <Button
            variant="primary"
            onClick={handleDropdownClick}
            disabled={isLoading && !loadingButtonId}
            endIcon={<DownOutlined />}
            noleftborder={true}
            title=""
            className="min-w-0 w-9 px-2"
            noGap={true}
          />
        )}
      </div>

      {/* Custom Popover */}
      {anchorEl && (
        <div
          ref={dropdownRef}
          className="absolute top-10 z-40 bg-white rounded-[10px] shadow-lg border border-gray-200 overflow-hidden"
          style={{
            // top: anchorEl.getBoundingClientRect().bottom + 4,
            // right: window.innerWidth - anchorEl.getBoundingClientRect().right,
            minWidth: minWidth,
          }}
        >
          <div className="py-1">
            {filteredMenuItems.map((item, index) => (
              <React.Fragment key={item.id}>
                <button
                  onClick={() => handleButtonClick(item)}
                  disabled={
                    item.disabled || (isLoading && loadingButtonId === item.id)
                  }
                  className={twMerge(
                    "w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed",
                    "flex justify-between items-center min-w-[150px]"
                  )}
                >
                  <span>{item.label}</span>
                  {isLoading && loadingButtonId === item.id && (
                    <Spin size="small" color="#6b7280" className="ml-2" />
                  )}
                </button>
                {index < filteredMenuItems.length - 1 && (
                  <hr className="border-gray-200" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionButtons;
