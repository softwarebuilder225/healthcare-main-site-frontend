import React, { forwardRef } from "react";
import { twMerge } from "tailwind-merge";

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, id, className, ...otherProps }, ref) => {
    const checkboxId =
      id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className="flex items-center">
        <label
          htmlFor={checkboxId}
          className="flex items-center cursor-pointer select-none"
        >
          <span className="relative flex items-center justify-center">
            <input
              id={checkboxId}
              type="checkbox"
              ref={ref}
              className="peer appearance-none h-4 w-4 border border-[#DDDDDD] rounded-[4px] checked:bg-[#FF5722] checked:border-[#FF5722] transition-colors duration-200 focus:outline-none"
              {...otherProps}
            />
            <svg
              className="pointer-events-none absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          {label && (
            <span className="ml-2 text-[0.875rem] text-[#333333]">{label}</span>
          )}
        </label>
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
