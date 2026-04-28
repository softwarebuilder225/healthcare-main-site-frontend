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
  bgColor = "bg-transparent",
  rounded = "rounded-xl",
}: MainCardProps) {
  return (
    <div
      className={`relative ${bgColor} ${rounded} ${boxShadow ? "shadow-md" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
