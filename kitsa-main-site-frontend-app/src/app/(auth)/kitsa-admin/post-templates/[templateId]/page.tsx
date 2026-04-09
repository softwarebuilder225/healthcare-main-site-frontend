"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Eye, EyeOff } from "lucide-react";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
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

// ── Available icons for the template picker ─────────────────────────────────

const ICON_OPTIONS = [
  "FlaskConical",
  "TrendingUp",
  "Building2",
  "BookOpen",
  "Megaphone",
  "Users",
  "Target",
  "Globe",
  "Award",
  "Heart",
  "Shield",
  "Zap",
  "BarChart3",
  "Activity",
];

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
  const [icon, setIcon] = useState("FlaskConical");
  const [isActive, setIsActive] = useState(true);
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
        setIcon(tmpl.icon ?? "FlaskConical");
        setIsActive(tmpl.is_active);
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
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-100"
          >
            {showPreview ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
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
          />
        </div>
      </div>

      {/* Template metadata */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-gray-50 rounded-xl">
        <label className="block text-xs text-gray-600">
          <span className="font-medium">Name *</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Trial Announcement"
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
          />
        </label>
        <label className="block text-xs text-gray-600">
          <span className="font-medium">Slug *</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              slugManuallyEdited.current = true;
              setSlug(e.target.value);
            }}
            placeholder="e.g. trial_announcement"
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
          />
        </label>
        <label className="block text-xs text-gray-600">
          <span className="font-medium">Icon</span>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white"
          >
            {ICON_OPTIONS.map((ic) => (
              <option key={ic} value={ic}>
                {ic}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-gray-600">
          <span className="font-medium">Description</span>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
          />
        </label>
      </div>

      {/* Active toggle */}
      <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="accent-blue-500"
        />
        Template is active (visible in post creation)
      </label>

      {/* 3-panel builder */}
      <div
        className={`grid gap-4 ${
          showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-8"
        }`}
      >
        {/* Left: Palette */}
        <div className="lg:col-span-2 bg-gray-50 rounded-xl p-3 max-h-[70vh] overflow-y-auto">
          <TemplatePalette onAdd={handleAddBlock} disabled={saving} />
        </div>

        {/* Center: Canvas */}
        <div
          className={`${
            showPreview ? "lg:col-span-3" : "lg:col-span-3"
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
          className={`${
            showPreview ? "lg:col-span-3" : "lg:col-span-3"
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
