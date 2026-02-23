import React from "react";

interface ActionButton {
  icon: React.ReactNode;
  onClick: () => void;
  ariaLabel: string;
  color?: string; // e.g., "text-red-500", "text-blue-500"
  disabled?: boolean;
  className?: string;
  title?: string;
  render?: React.ReactNode;
}

interface ActionCellProps {
  buttons: ActionButton[];
}

const ActionCell: React.FC<ActionCellProps> = ({ buttons }) => (
  <div className="flex flex-row items-center gap-1" data-no-expand>
    {buttons.map((btn, idx) =>
      btn.render ? (
        <span
          key={idx}
          className={btn.className || ""}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {btn.render}
        </span>
      ) : (
        <button
          key={idx}
          aria-label={btn.ariaLabel}
          onClick={(e) => {
            e.stopPropagation();
            btn.onClick();
          }}
          disabled={btn.disabled}
          title={btn?.title}
          className={`
            p-1 rounded-full hover:bg-gray-100 transition
            focus:outline-none
            ${btn.color || ""}
            ${btn.className || ""}
            ${btn.disabled ? "opacity-50 cursor-not-allowed" : ""}
          `}
          type="button"
        >
          {btn.icon}
        </button>
      )
    )}
  </div>
);

export default ActionCell;
