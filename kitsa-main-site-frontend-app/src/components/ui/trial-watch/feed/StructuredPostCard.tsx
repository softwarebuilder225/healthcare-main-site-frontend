"use client";

import DynamicPostCard from "../template-engine/DynamicPostCard";
import type { StructuredPostV2 } from "@/types/post-template";
import { mergeSystemTemplateConfigs } from "@/constants/system-templates";

// ── Helpers ───────────────────────────────────────────────────────────────────

export interface StructuredPost {
  __kitsa_structured__: true;
  version?: number;
  type?: string;
  template_slug?: string;
  template_snapshot?: any;
  block_values?: Record<string, any>;
  data?: any;
}

export function parseStructuredContent(content: string): StructuredPost | null {
  try {
    const trimmed = (content || "").trim();
    if (!trimmed.startsWith('{"__kitsa_structured__"')) return null;
    const parsed = JSON.parse(trimmed);
    if (parsed.__kitsa_structured__ === true) return parsed as StructuredPost;
  } catch {
    /* not structured JSON */
  }
  return null;
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function StructuredPostCard({
  postMetadata,
}: {
  postMetadata: any;
}) {
  if (!postMetadata?.__kitsa_structured__) return null;

  // V2 template-based post
  if (postMetadata.version === 2 && postMetadata.template_snapshot) {
    const v2 = postMetadata as StructuredPostV2;
    const snapshot = mergeSystemTemplateConfigs(v2.template_snapshot);
    return (
      <DynamicPostCard
        templateSnapshot={snapshot}
        blockValues={v2.block_values}
      />
    );
  }

  // V1 structured post — render plain text fallback from data fields
  if (postMetadata.type && postMetadata.data) {
    const data = postMetadata.data as Record<string, any>;
    const parts: string[] = [];
    if (data.title) parts.push(`<p><strong>${data.title}</strong></p>`);
    if (data.subtitle) parts.push(`<p>${data.subtitle}</p>`);
    if (data.description) parts.push(data.description);
    if (data.content) parts.push(data.content);
    if (parts.length > 0) {
      return (
        <div
          className="post-content text-sm text-foreground leading-relaxed"
          dangerouslySetInnerHTML={{ __html: parts.join("") }}
        />
      );
    }
  }

  return null;
}
