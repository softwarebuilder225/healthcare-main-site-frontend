"use client";

import React from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  DeleteOutlined,
  DownOutlined,
  HolderOutlined,
} from "@ant-design/icons";

import type { BuiltItem, PaletteElement } from "../../../../../../../../types/form-builder";

type ElementButtonProps = {
  icon: React.ReactNode;
  title: string;
};

export function ElementButton({ icon, title }: ElementButtonProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-gray-700">{icon}</span>
        <span className="text-sm font-medium text-gray-800">{title}</span>
      </div>
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold text-gray-800">{children}</h3>;
}

export const Toggle: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}> = ({ checked, onChange, disabled, ariaLabel }) => {
  const baseTrack = checked ? "bg-primary-600" : "bg-gray-200";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      className={`${baseTrack} relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ease-out ${disabled ? "opacity-60 cursor-not-allowed" : ""
        }`}
    >
      <span
        className={`${checked ? "translate-x-6" : "translate-x-1"} inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ease-out`}
      />
    </button>
  );
};

export function PaletteDraggable({ item }: { item: PaletteElement }) {
  const draggableId = `palette:${item.type}`;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: draggableId,
    data: {
      from: "palette",
      itemType: item.type,
      title: item.title,
    },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`w-full text-left focus:outline-none ${isDragging ? "opacity-60" : ""}`}
      aria-label={item.title}
      {...listeners}
      {...attributes}
    >
      <ElementButton icon={item.icon} title={item.title} />
    </button>
  );
}

export function BuiltFormDropzone({
  id = "built-form-dropzone",
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={isOver ? "ring-2 ring-blue-200 rounded-lg" : ""}
    >
      {children}
    </div>
  );
}

export function SortableWorkflowStepContainer({
  sortableId,
  stepNumber,
  selected,
  onSelect,
  onDelete,
  children,
}: {
  sortableId: string;
  stepNumber: number;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableId,
    data: {
      from: "step",
      stepId: sortableId.startsWith("workflow-step:")
        ? sortableId.replace("workflow-step:", "")
        : sortableId,
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.9 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={
        (selected
          ? "rounded-lg border border-gray-200 ring-2 ring-primary-600"
          : "rounded-lg border border-gray-200") + " bg-white"
      }
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="flex items-center justify-between px-4 py-1 border-b border-gray-200">
        <div className="text-sm font-semibold text-gray-800">Step {stepNumber}</div>
        <div className="flex items-center gap-2">
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="text-gray-700 cursor-grab active:cursor-grabbing px-2 py-1"
            aria-label="Drag step to reorder"
            title="Drag step to reorder"
            onClick={(e) => e.stopPropagation()}
            {...listeners}
            {...attributes}
          >
            <HolderOutlined style={{ fontSize: 16 }} />
          </button>
          <button
            type="button"
            className="rounded-full px-2 py-1 text-md bg-white text-red-600 hover:bg-red-50"
            aria-label="Delete step"
            title="Delete step"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <DeleteOutlined style={{ fontSize: 16 }} />
          </button>
        </div>
      </div>

      {children}
    </div>
  );
}

export function SortableBuiltItem({
  item,
  selected,
  onSelect,
  onDelete,
  className,
}: {
  item: BuiltItem;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  className?: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.9 : 1,
  };

  const actions = (
    <div className="flex shrink-0 items-start gap-2">
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="text-gray-700 cursor-grab active:cursor-grabbing px-2 py-1"
        aria-label="Drag to reorder"
        title="Drag to reorder"
        onClick={(e) => e.stopPropagation()}
        {...listeners}
        {...attributes}
      >
        <HolderOutlined style={{ fontSize: 16 }} />
      </button>
      <button
        type="button"
        className="rounded-full px-2 py-1 text-md bg-white text-red-600 hover:bg-red-50"
        aria-label="Delete"
        title="Delete"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <DeleteOutlined style={{ fontSize: 16 }} />
      </button>
    </div>
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-built-item
      className={
        (selected
          ? "rounded-lg p-2 ring-2 ring-primary-600"
          : "rounded-lg p-2 hover:bg-gray-50") +
        " cursor-pointer transition-colors" +
        (className ? ` ${className}` : "")
      }
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {item.type === "divider" ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 py-2">
            <hr className="border-gray-300" />
          </div>
          {actions}
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-900 whitespace-normal break-words leading-snug">
              {item.label}
              {item.required ? <span className="text-red-600"> *</span> : null}
            </div>

            <div className="mt-2 min-w-0">
              {item.type === "textarea" ? (
                  React.createElement("textarea", {
                    className:
                      "w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none resize-none",
                    placeholder: item.placeholder,
                    rows: 4,
                    disabled: true,
                  })
                ) : item.type === "date_picker" ? (
                  <div className="relative">
                    <input
                      className="w-full rounded-md border border-gray-300 px-4 py-3 pr-10 text-sm text-gray-900 outline-none"
                      placeholder={item.placeholder}
                      disabled
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <CalendarOutlined style={{ fontSize: "12px" }} />
                    </div>
                  </div>
                ) : item.type === "time" ? (
                  <div className="relative">
                    <input
                      className="w-full rounded-md border border-gray-300 px-4 py-3 pr-10 text-sm text-gray-900 outline-none"
                      placeholder={item.placeholder}
                      disabled
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <ClockCircleOutlined style={{ fontSize: "12px" }} />
                    </div>
                  </div>
                ) : item.type === "radio" ? (
                  <div className="py-2 space-y-3">
                    {(item.items && item.items.length ? item.items : []).slice(0, 2).map((opt) => (
                      <label key={opt} className="flex items-start gap-3 text-sm text-gray-900">
                        <input type="radio" className="mt-0.5 h-4 w-4 border-gray-300" disabled />
                        <span className="min-w-0 break-words leading-tight">{opt}</span>
                      </label>
                    ))}
                  </div>
                ) : item.type === "checklist" ? (
                  <div className="py-2 space-y-5">
                    {(item.items && item.items.length ? item.items : []).slice(0, 2).map((opt) => (
                      <label
                        key={opt}
                        className="flex items-start gap-3 text-sm text-gray-900"
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 rounded border-gray-300"
                          disabled
                        />
                        <span className="min-w-0 break-words leading-tight">{opt}</span>
                      </label>
                    ))}
                  </div>
                ) : item.type === "toggle" ? (
                  <div className="py-2">
                    <Toggle checked disabled ariaLabel="Toggle preview" onChange={() => { }} />
                  </div>
                ) : item.type === "dropdown" ? (
                  <div className="relative">
                    <select
                      className="w-full appearance-none rounded-md border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-900 outline-none"
                      disabled
                      defaultValue={item.items?.[0] ?? ""}
                    >
                      <option value="" />
                      {(item.items && item.items.length ? item.items : []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <DownOutlined style={{ fontSize: "12px" }} />
                    </div>
                  </div>
                ) : item.type === "checkbox" ? (
                  <div className="py-2">
                    <label className="flex items-center gap-4 text-sm text-gray-900">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300"
                        disabled
                      />
                      <span className="min-w-0 break-words text-gray-400">{item.placeholder || ""}</span>
                    </label>
                  </div>
                ) : item.type === "upload" ? (
                  <div className="py-2">
                    <div className="h-28 w-28 rounded-lg border border-gray-200 bg-white flex items-center justify-center">
                      <CloudUploadOutlined className="text-3xl text-gray-800" />
                    </div>
                  </div>
                ) : (
                  <input
                    className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none"
                    placeholder={item.placeholder}
                    disabled
                  />
                )}
            </div>
          </div>

          {actions}
        </div>
      )}
    </div>
  );
}

export function FieldsetInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <fieldset className="border border-gray-300 rounded-md px-3 py-2">
      <legend className="px-1 text-xs text-gray-600">{label}</legend>
      <input
        className="w-full bg-transparent text-sm text-gray-900 outline-none"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </fieldset>
  );
}

export function FieldsetTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <fieldset className="border border-gray-300 rounded-md px-3 py-2">
      <legend className="px-1 text-xs text-gray-600">{label}</legend>
      <textarea
        className="w-full bg-transparent text-sm text-gray-900 outline-none resize-none"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </fieldset>
  );
}

export function FieldsetSelect<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: Array<{ label: string; value: T }>;
}) {
  return (
    <fieldset className="border border-gray-300 rounded-md px-3 py-2">
      <legend className="px-1 text-xs text-gray-600">{label}</legend>
      <select
        className="w-full bg-transparent text-sm text-gray-900 outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </fieldset>
  );
}
