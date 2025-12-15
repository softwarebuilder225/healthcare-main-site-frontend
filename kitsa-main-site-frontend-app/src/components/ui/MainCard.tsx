import React from "react";

type MainCardProps = {
  children: React.ReactNode;
  className?: string;
  border?: boolean;
  boxShadow?: boolean;
  bgColor?: string;
  rounded?: string;
};

export default function MainCard({
  children,
  className = "",
  border = false,
  boxShadow = false,
  bgColor = "bg-white",
  rounded = "rounded-[20px]",
}: MainCardProps) {
  return (
    <div
      className={`relative ${bgColor} ${rounded} ${
        border ? "border border-[#DDDDDD]" : ""
      } ${boxShadow ? "shadow-md" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
