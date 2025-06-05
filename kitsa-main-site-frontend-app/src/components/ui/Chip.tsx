import React from "react";

// Map status to Tailwind classes
const statusStyles: Record<string, string> = {
  in_process: "bg-yellow-100 text-yellow-900",
  error: "bg-red-100 text-red-800",
  success: "bg-green-100 text-green-800",
  not_started: "bg-gray-400 text-white",
  tag: "bg-teal-50 text-teal-700",
  tag1: "bg-orange-100 text-orange-700",
  active: "bg-green-100 text-green-800",
  prospect: "bg-yellow-100 text-yellow-900",
  archived: "bg-red-100 text-red-800",
};

const borderColors: Record<string, string> = {
  in_process: "border-l-4 border-cyan-400",
  error: "border-l-4 border-red-600",
  success: "border-l-4 border-green-500",
  not_started: "border-l-4 border-gray-400",
  tag: "",
  tag1: "",
  active: "border-green-500",
  prospect: "border-cyan-400",
  archived: "border-red-600",
};

interface CustomChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: React.ReactNode;
  className?: string;
  status?: string;
}

const Chip: React.FC<CustomChipProps> = ({
  label,
  className = "",
  status = "",
  ...props
}) => {
  const base =
    "inline-block rounded-full px-3 py-1 text-xs font-medium mr-1 align-middle";
  const colorClass = statusStyles[status] || "bg-gray-100 text-gray-700";
  const borderClass = borderColors[status] || "";

  return (
    <span
      className={`${base} ${colorClass} ${borderClass} ${className}`}
      {...props}
    >
      {label}
    </span>
  );
};

export default Chip;
