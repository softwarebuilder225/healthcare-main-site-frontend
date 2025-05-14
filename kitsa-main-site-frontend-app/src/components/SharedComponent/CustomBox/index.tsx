import React, { ReactNode } from "react";

interface CustomBoxProps {
  /** Content to be displayed inside the box */
  children: ReactNode;
  /** Optional additional className for customization */
  className?: string;
  /** Optional onClick handler to make the box interactive */
  onClick?: () => void;
  /** Optional data-testid for testing */
  testId?: string;
}

/**
 * CustomBox Component - A styled container with consistent styling
 */
const CustomBox: React.FC<CustomBoxProps> = ({
  children,
  className = "",
  onClick,
}) => {
  const baseStyles =
    "rounded-[4px] p-4 bg-white outline-none relative transition-[background-color,box-shadow] duration-200 ease-in-out border border-solid border-[#D1D1D5] border-b-[3px] border-b-[#006AFF] shadow-[0_2px_4px_0_rgba(0,0,0,0.3)]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
      style={{ borderBottom: "unset" }}
    >
      {children}
    </div>
  );
};

export default CustomBox;
