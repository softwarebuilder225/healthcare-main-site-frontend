import React, { ReactNode } from "react";
import Image from "next/image";

interface CardProps {
  children: ReactNode;
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
}

const Card: React.FC<CardProps> = ({
  children,
  className = "",
  onClick,
  title,
  icon,
}) => {
  const baseStyles =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="px-4 pt-4 pb-3 flex items-center border-b border-gray-100">
        {icon && (
          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mr-2">
            <Image src={icon} width={16} height={16} alt={title} />
          </div>
        )}
        <h3 className="text-[14px] font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
        <div className="flex flex-1 items-center text-left px-4 sm:px-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Card;
