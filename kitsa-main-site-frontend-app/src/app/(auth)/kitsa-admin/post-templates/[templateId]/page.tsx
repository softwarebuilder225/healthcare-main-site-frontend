"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Eye, EyeOff } from "lucide-react";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import {
  getPostTemplate,
  createPostTemplate,
  updatePostTemplate,
} from "@/app/api/social/templates";
import { uid } from "@/types/post-template";
import type {
  PostTemplate,
  PostBlockDefinition,
  PostBlockType,
  PostBlockConfig,
} from "@/types/post-template";
import ICON_MAP from "@/utils/icon-map";
import TemplatePalette from "../components/TemplatePalette";
import TemplateCanvas from "../components/TemplateCanvas";
import BlockPropertyEditor from "../components/BlockPropertyEditor";
import TemplatePreview from "../components/TemplatePreview";

// ── Default configs per block type ──────────────────────────────────────────

const DEFAULT_CONFIGS: Record<PostBlockType, PostBlockConfig> = {
  tag_chips: {
    type: "tag_chips",
    placeholder: "Add tags",
    allowCreate: true,
    presetOptions: [],
    colorScheme: "blue",
  },
  heading: { type: "heading", placeholder: "Enter title" },
  subheading: { type: "subheading", placeholder: "Enter subtitle" },
  labeled_text: {
    type: "labeled_text",
    fieldLabel: "Label",
    placeholder: "Enter value",
  },
  rich_text: { type: "rich_text", placeholder: "Write content..." },
  stat_grid: { type: "stat_grid", columns: 2, stats: [] },
  chip_group: {
    type: "chip_group",
    groupLabel: "Group",
    presetOptions: [],
    allowCreate: false,
  },
  metric_row: { type: "metric_row", metrics: [] },
  data_boxes: { type: "data_boxes", columns: 2 },
  callout: {
    type: "callout",
    calloutLabel: "Key Takeaway",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    labelColor: "text-amber-700",
  },
  cta_button: {
    type: "cta_button",
    buttonLabel: "Click Here",
    variant: "primary",
    actionType: "callback",
  },
  divider: { type: "divider" },
  author_line: { type: "author_line", placeholder: "Author name" },
};

// ── Block type label map ────────────────────────────────────────────────────

const BLOCK_TYPE_LABELS: Record<PostBlockType, string> = {
  tag_chips: "Tag Chips",
  heading: "Heading",
  subheading: "Subheading",
  labeled_text: "Labeled Text",
  rich_text: "Rich Text",
  stat_grid: "Stat Grid",
  chip_group: "Chip Group",
  metric_row: "Metric Row",
  data_boxes: "Data Boxes",
  callout: "Callout",
  cta_button: "CTA Button",
  divider: "Divider",
  author_line: "Author Line",
};

// ── Available icons for the template picker (derived from icon-map.ts) ───────

const ICON_OPTIONS = Object.keys(ICON_MAP);

export default function TemplateBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.templateId as string;
  const isNew = templateId === "new";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // Template state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSystem, setIsSystem] = useState(false);
  const [blocks, setBlocks] = useState<PostBlockDefinition[]>([]);

  // Auto-generate slug from name (only for new templates)
  const slugManuallyEdited = useRef(false);

  useEffect(() => {
    if (isNew && !slugManuallyEdited.current) {
      setSlug(
        name
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .replace(/\s+/g, "_")
          .slice(0, 50)
      );
    }
  }, [name, isNew]);

  // Load existing template
  useEffect(() => {
    if (isNew) return;
    (async () => {
      try {
        const tmpl = await getPostTemplate(templateId);
        if (!tmpl) {
          showErrorToast("Template not found");
          router.push("/kitsa-admin/post-templates");
          return;
        }
        setName(tmpl.name);
        setSlug(tmpl.slug);
        setDescription(tmpl.description ?? "");
        setIcon(tmpl.icon ?? "");
        setIsActive(tmpl.is_active);
        setIsSystem(tmpl.is_system ?? false);
        setBlocks(tmpl.blocks);
        slugManuallyEdited.current = true;
      } catch {
        showErrorToast("Failed to load template");
      } finally {
        setLoading(false);
      }
    })();
  }, [templateId, isNew, router]);

  // Build the current template object
  const currentTemplate: PostTemplate = {
    template_uq_id: isNew ? "preview" : templateId,
    name: name || "Untitled Template",
    slug: slug || "untitled",
    description: description || undefined,
    icon,
    blocks,
    is_active: isActive,
    is_system: isSystem,
  };

  // Selected block
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? null;

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleAddBlock = useCallback(
    (type: PostBlockType) => {
      const newBlock: PostBlockDefinition = {
        id: uid(),
        type,
        label: BLOCK_TYPE_LABELS[type],
        required: false,
        order: blocks.length,
        config: { ...DEFAULT_CONFIGS[type] },
      };
      setBlocks((prev) => [...prev, newBlock]);
      setSelectedBlockId(newBlock.id);
    },
    [blocks.length]
  );

  const handleRemoveBlock = useCallback(
    (id: string) => {
      setBlocks((prev) =>
        prev.filter((b) => b.id !== id).map((b, i) => ({ ...b, order: i }))
      );
      if (selectedBlockId === id) setSelectedBlockId(null);
    },
    [selectedBlockId]
  );

  const handleUpdateBlock = useCallback(
    (updated: PostBlockDefinition) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
    },
    []
  );

  const handleSave = async () => {
    if (!name.trim()) {
      showErrorToast("Template name is required");
      return;
    }
    if (!slug.trim()) {
      showErrorToast("Template slug is required");
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        await createPostTemplate({
          name,
          slug,
          description: description || undefined,
          icon,
          blocks,
          is_active: isActive,
          is_system: isSystem,
        });
        showSuccessToast("Template created");
      } else {
        await updatePostTemplate(templateId, {
          name,
          slug,
          description: description || undefined,
          icon,
          blocks,
          is_active: isActive,
          is_system: isSystem,
        });
        showSuccessToast("Template updated");
      }
      router.push("/kitsa-admin/post-templates");
    } catch {
      showErrorToast(
        isNew ? "Failed to create template" : "Failed to update template"
      );
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/kitsa-admin/post-templates")}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-semibold text-gray-800">
            {isNew ? "New Template" : `Edit: ${name}`}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="tertiary"
            title={showPreview ? "Hide Preview" : "Show Preview"}
            size="small"
            startIcon={
              showPreview ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )
            }
            onClick={() => setShowPreview((v) => !v)}
          />
          <Button
            variant="secondary"
            title={saving ? "Saving..." : "Save Template"}
            size="small"
            startIcon={
              saving ? (
                <Spin size="small" color="white" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )
            }
            onClick={handleSave}
            disabled={saving}
            className="min-w-[135px]"
          />
        </div>
      </div>

      {/* Template metadata */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-gray-50 rounded-xl">
        <TextField
          label="Name"
          required
          fullWidth
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Trial Announcement"
        />
        <TextField
          label="Slug"
          required
          fullWidth
          value={slug}
          onChange={(e) => {
            slugManuallyEdited.current = true;
            setSlug(e.target.value);
          }}
          placeholder="e.g. trial_announcement"
        />
        <div>
          <label className="block text-sm text-link-100 mb-1 h-6">Icon</label>
          <Select
            options={ICON_OPTIONS.map((ic) => ({ value: ic, label: ic }))}
            value={icon ? { value: icon, label: icon } : null}
            placeholder="Select an icon"
            onChange={(selected: any) => setIcon(selected?.value ?? "")}
            formatOptionLabel={(option: any) => {
              const IconComp = ICON_MAP[option.value];
              return (
                <div className="flex items-center gap-2">
                  {IconComp && <IconComp className="w-4 h-4 shrink-0" />}
                  <span>{option.label}</span>
                </div>
              );
            }}
          />
        </div>
        <TextField
          label="Description"
          fullWidth
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
        />
      </div>

      {/* Flags row */}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-blue-500"
          />
          Active
          <span className="text-gray-400">(visible in post creation)</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={isSystem}
            onChange={(e) => setIsSystem(e.target.checked)}
            className="accent-amber-500"
          />
          System template
          <span className="text-gray-400">(pinned shortcut in feed)</span>
        </label>
      </div>

      {/* 3-panel builder */}
      <div
        className={`grid gap-4 ${showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-8"
          }`}
      >
        {/* Left: Palette */}
        <div className="lg:col-span-2 bg-gray-50 rounded-xl p-3 max-h-[70vh] overflow-y-auto">
          <TemplatePalette onAdd={handleAddBlock} disabled={saving} />
        </div>

        {/* Center: Canvas */}
        <div
          className={`${showPreview ? "lg:col-span-3" : "lg:col-span-4"
            } rounded-xl border border-gray-100 p-3 max-h-[70vh] overflow-y-auto`}
        >
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Block Order ({blocks.length})
          </p>
          <TemplateCanvas
            blocks={blocks}
            selectedBlockId={selectedBlockId}
            onSelectBlock={setSelectedBlockId}
            onReorder={setBlocks}
            onRemoveBlock={handleRemoveBlock}
          />
        </div>

        {/* Right: Property editor */}
        <div
          className={`${showPreview ? "lg:col-span-3" : "lg:col-span-4"
            } bg-gray-50 rounded-xl p-3 max-h-[70vh] overflow-y-auto`}
        >
          {selectedBlock ? (
            <BlockPropertyEditor
              block={selectedBlock}
              onChange={handleUpdateBlock}
            />
          ) : (
            <div className="flex items-center justify-center h-32 text-sm text-gray-400">
              Select a block to edit its properties
            </div>
          )}
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="lg:col-span-4 max-h-[70vh] overflow-y-auto">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Live Preview
            </p>
            <TemplatePreview template={currentTemplate} />
          </div>
        )}
      </div>
    </div>
  );
}
