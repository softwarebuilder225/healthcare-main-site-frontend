import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  getPostTemplate as adminGetPostTemplate,
  createPostTemplate,
  updatePostTemplate,
} from "@/app/api/social/templates";
import { uid } from "@/types/post-template";
import type {
  PostTemplate,
  PostBlockDefinition,
  PostBlockType,
} from "@/types/post-template";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import { DEFAULT_CONFIGS, BLOCK_TYPE_LABELS } from "../constants";

export function useTemplateBuilder(templateId: string) {
  const router = useRouter();
  const isNew = templateId === "new";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [blocks, setBlocks] = useState<PostBlockDefinition[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // Load existing template
  useEffect(() => {
    if (isNew) return;
    (async () => {
      try {
        const tmpl = await adminGetPostTemplate(templateId);
        if (!tmpl) {
          showErrorToast("Template not found");
          router.push("/kitsa-admin/post-templates");
          return;
        }
        setName(tmpl.name);
        setDescription(tmpl.description ?? "");
        setIcon(tmpl.icon ?? "");
        setIsPublic(tmpl.is_public ?? tmpl.is_active ?? true);
        setBlocks(tmpl.blocks);
      } catch {
        showErrorToast("Failed to load template");
      } finally {
        setLoading(false);
      }
    })();
  }, [templateId, isNew, router]);

  // Derived: the live PostTemplate object for preview
  const currentTemplate: PostTemplate = {
    template_uq_id: isNew ? "preview" : templateId,
    name: name || "Untitled Template",
    description: description || undefined,
    icon,
    blocks,
    is_public: isPublic,
  };

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? null;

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
    setSaving(true);
    try {
      if (isNew) {
        await createPostTemplate({
          name,
          description: description || undefined,
          icon,
          blocks,
          is_public: isPublic,
        });
        showSuccessToast("Template created");
      } else {
        await updatePostTemplate(templateId, {
          name,
          description: description || undefined,
          icon,
          blocks,
          is_public: isPublic,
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

  return {
    // State
    loading,
    saving,
    name,
    description,
    icon,
    isPublic,
    blocks,
    selectedBlockId,
    selectedBlock,
    currentTemplate,
    isNew,
    // Setters
    setName,
    setDescription,
    setIcon,
    setIsPublic,
    setBlocks,
    setSelectedBlockId,
    // Handlers
    handleAddBlock,
    handleRemoveBlock,
    handleUpdateBlock,
    handleSave,
  };
}
