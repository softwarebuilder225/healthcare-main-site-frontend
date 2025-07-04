import React from "react";

interface CustomButtonProps {
  /** Button text content */
  name: string;
  /** Click handler function */
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Button size ('small' or 'default') */
  size?: "small" | "default";
  /** Button color ('white' or 'default') */
  color?: "white" | "default";
  /** Loading state */
  loading?: boolean;
  /** Button type (button, submit, or reset) */
  type?: "button" | "submit" | "reset";
  customClassName?: string;
}

interface LoaderProps {
  /** Loader color based on button color */
  color: "white" | "default";
}

/**
 * Loader Component with color prop
 */
const Loader: React.FC<LoaderProps> = ({ color }) => {
  // Use primary color for border when button is white, white border otherwise
  const borderColor = color === "white" ? "border-primary-500" : "border-white";

  return (
    <div
      className={`w-5 h-5 border-2 border-t-transparent ${borderColor} rounded-full animate-spin mr-2`}
    ></div>
  );
};

/**
 * Custom Button Component
 */
const CustomButton: React.FC<CustomButtonProps> = ({
  name,
  onClick,
  size = "default",
  color = "default",
  loading = false,
  type = "button",
  customClassName = "",
}) => {
  // Determine size class based on prop
  const sizeClass = size === "small" ? "h-8" : "h-10";
  const textClass = size === "small" ? "text-xs " : "text-sm";
  // Determine padding based on size
  const paddingClass = size === "small" ? "px-3.5" : "px-6 py-3.5";
  // Determine color class based on prop
  const colorClass =
    color === "white"
      ? "text-secondary-900 bg-white hover:bg-secondary-50 active:bg-secondary-100 border-[1px] border-gray-300"
      : "text-white bg-[#0E82FF] hover:bg-primary-600 active:bg-primary-700";
  // Add disabled styling
  const disabledClass = loading ? "opacity-70 cursor-not-allowed" : "";

  return (
    <button
      onClick={onClick}
      disabled={loading}
      type={type}
      className={`${customClassName} ${textClass} rounded-full shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] flex items-center justify-center transition-all duration-500 ease-in-out ${sizeClass} ${colorClass} ${paddingClass} ${disabledClass}`}
    >
      {loading ? (
        <>
          <Loader color={color} />
          {name}
        </>
      ) : (
        name
      )}
    </button>
  );
};

export default CustomButton;
