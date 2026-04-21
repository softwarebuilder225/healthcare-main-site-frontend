import React from "react";
import { twMerge } from "tailwind-merge";

type ProfileCardProps = {
  children: React.ReactNode;
  className?: string;
};

export default function ProfileCard({ children, className }: ProfileCardProps) {
  return (
    <div
      className={twMerge(
        "flex flex-col bg-white rounded-xl border border-[#c8d0de] shadow-md relative transition-shadow duration-200 hover:shadow-lg",
        className
      )}
    >
      {children}
    </div>
  );
}
