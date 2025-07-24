import React, { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  title: string;
  onClick?: () => void;
}

/**
 * CustomBox Component - A styled container with consistent styling
 */
const Card: React.FC<CardProps> = ({
  children,
  className = "",
  onClick,
  title,
}) => {
  const baseStyles =
    "rounded-[12px] p-4 bg-white outline-none relative transition-[background-color,box-shadow] duration-200 ease-in-out border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="text-lg font-semibold text-[#133882] hover:text-[#0056D2] mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
};

export default Card;
