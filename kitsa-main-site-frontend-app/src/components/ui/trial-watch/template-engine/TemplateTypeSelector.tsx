"use client";

import { PenLine } from "lucide-react";
import { getIcon } from "@/utils/icon-map";
import type { PostTemplate } from "@/types/post-template";

interface TemplateTypeSelectorProps {
  templates: PostTemplate[];
  selectedSlug: string | null; // null = "general"
  onSelect: (slug: string | null, template: PostTemplate | null) => void;
  disabled?: boolean;
}

export default function TemplateTypeSelector({
  templates,
  selectedSlug,
  onSelect,
  disabled,
}: TemplateTypeSelectorProps) {
  const isGeneral = selectedSlug === null;

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Post type
      </p>
      <div className="flex flex-wrap gap-2">
        {/* General post (always first, no template) */}
        <button
          type="button"
          onClick={() => onSelect(null, null)}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all disabled:opacity-50 ${
            isGeneral
              ? "bg-gray-700 text-white border-gray-700"
              : "bg-white text-gray-600 border-gray-300 hover:border-gray-500 hover:text-gray-700"
          }`}
        >
          <PenLine className="w-4 h-4 flex-shrink-0" />
          General Post
        </button>

        {/* Template-based types */}
        {templates
          .filter((t) => t.is_active)
          .map((tmpl) => {
            const active = selectedSlug === tmpl.slug;
            const Icon = getIcon(tmpl.icon) ?? PenLine;
            return (
              <button
                key={tmpl.slug}
                type="button"
                onClick={() => onSelect(tmpl.slug, tmpl)}
                disabled={disabled}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all disabled:opacity-50 ${
                  active
                    ? tmpl.activeClass ?? "bg-blue-600 text-white border-blue-600"
                    : tmpl.inactiveClass ??
                      "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {tmpl.name}
              </button>
            );
          })}
      </div>
    </div>
  );
}
