import React from "react";

type MainCardProps = {
  children: React.ReactNode;
  className?: string;
  border?: boolean;
  boxShadow?: boolean;
};

export default function MainCard({
  children,
  className = "",
  border = false,
  boxShadow = false,
}: MainCardProps) {
  return (
    <div
      className={`relative bg-white rounded-[20px] ${
        border ? "border border-[#DDDDDD]" : ""
      } ${
        boxShadow ? "shadow-[0px_1px_4px_rgba(0,0,0,0.08)]" : ""
      } overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}
