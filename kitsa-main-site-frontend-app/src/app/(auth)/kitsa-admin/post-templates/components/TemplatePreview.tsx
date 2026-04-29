"use client";

import { useMemo } from "react";
import { DynamicPostCard } from "@/components/ui/trial-watch/template-engine";
import type {
  PostTemplate,
  PostBlockValue,
} from "@/types/post-template";

interface TemplatePreviewProps {
  template: PostTemplate;
}

/**
 * Generates mock block values for a given template so the admin can preview
 * what a post will look like before saving.
 */
function generateMockValues(
  template: PostTemplate
): Record<string, PostBlockValue> {
  const values: Record<string, PostBlockValue> = {};

  for (const block of template.blocks) {
    switch (block.type) {
      case "tag_chips":
        values[block.id] = {
          type: "tag_chips",
          value:
            (block.config as any).presetOptions?.slice(0, 3).map((o: any) => typeof o === "string" ? o : o.label) ?? [
              "Tag 1",
              "Tag 2",
            ],
        };
        break;
      case "heading":
        values[block.id] = {
          type: "heading",
          value: block.label || "Sample Heading",
        };
        break;
      case "subheading":
        values[block.id] = {
          type: "subheading",
          value: block.label || "Sample subheading text",
        };
        break;
      case "labeled_text":
        values[block.id] = {
          type: "labeled_text",
          value: "Example value",
        };
        break;
      case "rich_text":
        values[block.id] = {
          type: "rich_text",
          value:
            "<p>This is a sample paragraph of rich text content that demonstrates how the block will appear in the feed.</p>",
        };
        break;
      case "stat_grid": {
        const stats = (block.config as any).stats ?? [];
        const mockStats: Record<string, string> = {};
        stats.forEach((s: any) => {
          mockStats[s.key] = s.placeholder || "123";
        });
        values[block.id] = { type: "stat_grid", value: mockStats };
        break;
      }
      case "chip_group":
        values[block.id] = {
          type: "chip_group",
          value:
            (block.config as any).presetOptions?.slice(0, 3).map((o: any) => typeof o === "string" ? o : o.label) ?? [
              "Option A",
              "Option B",
            ],
        };
        break;
      case "metric_row": {
        const metrics = (block.config as any).metrics ?? [];
        const mockMetrics: Record<string, string> = {};
        metrics.forEach((m: any) => {
          mockMetrics[m.key] = m.placeholder || "94%";
        });
        values[block.id] = { type: "metric_row", value: mockMetrics };
        break;
      }
      case "data_boxes": {
        const dbCfg = block.config as any;
        const fieldDefs: { label: string }[] = dbCfg.defaultFieldLabels ?? [
          { label: "Field 1" },
          { label: "Field 2" },
        ];
        const cols = dbCfg.columns ?? 2;
        const boxCount = Math.min(dbCfg.maxBoxes ?? cols, cols);
        const mockBoxes = Array.from({ length: boxCount }, (_, i) => ({
          name: `Sample Box ${i + 1}`,
          fields: fieldDefs.map((f, fi) => ({
            key: f.label,
            value: fi === fieldDefs.length - 1 ? "+12.5%" : `Value ${fi + 1}`,
          })),
        }));
        values[block.id] = { type: "data_boxes", value: mockBoxes };
        break;
      }
      case "callout":
        values[block.id] = {
          type: "callout",
          value: "This is a sample callout message that highlights an important insight.",
        };
        break;
      case "cta_button":
        values[block.id] = {
          type: "cta_button",
          value: {
            label: (block.config as any).buttonLabel || "Click Here",
          },
        };
        break;
      case "cta_section":
        values[block.id] = {
          type: "cta_section",
          value: {
            text:
              (block.config as any).textPlaceholder ||
              "Ready to discuss your upcoming trials? Let's connect!",
            buttonLabel: (block.config as any).buttonLabel || "Connect with Us",
          },
        };
        break;
      case "divider":
        values[block.id] = { type: "divider", value: null };
        break;
      case "author_line":
        values[block.id] = {
          type: "author_line",
          value: { authors: "Dr. Jane Smith et al.", date: "Dec 2024" },
        };
        break;
    }
  }

  return values;
}

const TemplatePreview = ({ template }: TemplatePreviewProps) => {
  const mockValues = useMemo(() => generateMockValues(template), [template]);

  if (template.blocks.length === 0) {
    return (
      <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Add blocks to see a live preview
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card">
      {/* Fake post header */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-2">
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
          JD
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">John Doe</p>
          <p className="text-xs text-muted-foreground">@johndoe &middot; Just now</p>
        </div>
      </div>

      {/* Dynamic card content */}
      <div className="px-4 pb-4">
        <DynamicPostCard
          templateSnapshot={template}
          blockValues={mockValues}
        />
      </div>
    </div>
  );
};

export default TemplatePreview;
