"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CloseOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";

export type SearchableDropdownFieldOption = {
  label: string;
  key: string;
  options?: string[];
  inputType?: "text" | "number";
};

type Props = {
  label: string;
  value: SearchableDropdownFieldOption | null;
  options: SearchableDropdownFieldOption[];
  placeholder?: string;
  disabled?: boolean;
  minQueryLength?: number;

  onChange: (value: SearchableDropdownFieldOption | null) => void;
  onRegisterNew?: (query: string) => void;
};

export default function SearchableDropdownField({
  label,
  value,
  options,
  placeholder = "Search...",
  disabled,
  minQueryLength = 0,
  onChange,
  onRegisterNew,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setQuery(value?.label ?? "");
    }
  }, [isOpen, value?.label]);

  useEffect(() => {
    const onDocMouseDown = (event: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", onDocMouseDown);
    }
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < minQueryLength) return options;
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query, minQueryLength]);

  const canRegister = query.trim().length >= minQueryLength;
  const hasSelectedExistingOption = useMemo(() => {
    if (!value) return false;
    return options.some((o) => o.key === value.key);
  }, [options, value]);

  const selectedExistingAndQueryUnchanged = useMemo(() => {
    if (!hasSelectedExistingOption) return false;
    const q = query.trim();
    const selectedLabel = (value?.label ?? "").trim();
    return q === selectedLabel;
  }, [hasSelectedExistingOption, query, value?.label]);

  const onClear = () => {
    setQuery("");
    inputRef.current?.focus();
    setIsOpen(true);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="text-sm font-semibold text-foreground">{label}</div>

      <div className="mt-2 relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => !disabled && setIsOpen(true)}
          onClick={() => !disabled && setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          className={
            "w-full rounded-md border border-border bg-card px-5 py-3 pr-16 text-sm text-foreground outline-none focus:border-website-400 " +
            (disabled ? "opacity-60 cursor-not-allowed" : "")
          }
        />

        <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-2">
          {query && !disabled && (
            <button
              type="button"
              aria-label="Clear"
              onClick={onClear}
              className="p-1 rounded-full text-muted-foreground hover:bg-muted"
            >
              <CloseOutlined className="text-xs" />
            </button>
          )}
          <SearchOutlined className="text-muted-foreground text-base" />
        </div>
      </div>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-md shadow-lg z-50 overflow-hidden">
          {filtered.length > 0 ? (
            <div className="max-h-72 overflow-y-auto">
              {filtered.map((opt) => {
                const selected = value?.key === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={
                      "w-full text-left px-5 py-3 text-sm " +
                      (selected
                        ? "bg-primary/5 text-foreground"
                        : "bg-card text-foreground hover:bg-background")
                    }
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-sm text-muted-foreground">No results found</div>
          )}

          {onRegisterNew ? (
            <div className="border-t border-border py-2">
              <div className="text-xs text-muted-foreground px-2">
                Can&apos;t find your field?
              </div>
              <button
                type="button"
                disabled={!canRegister || selectedExistingAndQueryUnchanged}
                className={
                  "w-full text-left p-2 rounded-md text-primary font-semibold " +
                  (!canRegister || selectedExistingAndQueryUnchanged
                    ? "opacity-60 cursor-not-allowed"
                    : "hover:bg-background")
                }
                onClick={() => {
                  const q = query.trim();
                  onRegisterNew(q);
                  setIsOpen(false);
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <PlusOutlined />
                  <span>Register New Field</span>
                </span>
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
