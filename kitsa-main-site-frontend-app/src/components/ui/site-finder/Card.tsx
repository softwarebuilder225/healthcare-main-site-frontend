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
    "flex flex-col sm:flex-row gap-2 sm:gap-0 py-4 justify-between rounded-[12px] bg-white relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="px-4 text-base font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[25%] flex items-center">
        {icon && (
          <div
            className="mr-2"
            style={{
              width: "14px",
              height: "14px",
              flexShrink: 0,
            }}
          >
            <Image src={icon} width={14} height={14} alt={title} />
          </div>
        )}
        {title}
      </h3>
      <div className="flex flex-1 items-center text-left px-4 sm:px-0">
        {children}
      </div>
    </div>
  );
};

export default Card;
