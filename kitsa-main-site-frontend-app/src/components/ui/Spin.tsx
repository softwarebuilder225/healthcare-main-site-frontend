import React from "react";
import { twMerge } from "tailwind-merge";

interface SpinProps {
  size?: "small" | "medium" | "large" | number;
  color?: string;
  className?: string;
}

const Spin: React.FC<SpinProps> = ({
  size = "medium",
  color = "#1677ff",
  className = "",
}) => {
  // Convert size prop to actual dimensions
  const getSize = () => {
    if (typeof size === "number") return size;
    switch (size) {
      case "small":
        return 16;
      case "medium":
        return 32;
      case "large":
        return 48;
      default:
        return 32;
    }
  };

  const dimensions = getSize();

  return (
    <div className={twMerge("flex justify-center items-center", className)}>
      <div
        className="animate-spin rounded-full border-b-2"
        style={{
          width: dimensions,
          height: dimensions,
          borderColor: color,
        }}
      />
    </div>
  );
};

export default Spin;
