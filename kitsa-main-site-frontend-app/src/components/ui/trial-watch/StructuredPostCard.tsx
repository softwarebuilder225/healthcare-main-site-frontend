"use client";

import DynamicPostCard from "./template-engine/DynamicPostCard";
import type { StructuredPostV2 } from "@/types/post-template";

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
    return (
      <DynamicPostCard
        templateSnapshot={v2.template_snapshot}
        blockValues={v2.block_values}
      />
    );
  }

  return null;
}
