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
    "flex flex-col gap-4 pb-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="flex text-base p-4 font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[30%] flex items-center hover:cursor-pointer">
        {icon && (
          <div
            className="mr-[8px]"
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
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
        <div className="flex flex-1 items-center text-left px-4 sm:px-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Card;
