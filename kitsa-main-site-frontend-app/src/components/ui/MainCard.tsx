import React from "react";

type MainCardProps = {
  children: React.ReactNode;
  className?: string;
  border?: boolean;
  boxShadow?: boolean;
  bgColor?: string;
};

export default function MainCard({
  children,
  className = "",
  border = false,
  boxShadow = false,
  bgColor = "bg-white",
}: MainCardProps) {
  return (
    <div
      className={`relative ${bgColor} rounded-[20px] ${
        border ? "border border-[#DDDDDD]" : ""
      } ${
        boxShadow ? "shadow-[0px_1px_4px_rgba(0,0,0,0.08)]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
