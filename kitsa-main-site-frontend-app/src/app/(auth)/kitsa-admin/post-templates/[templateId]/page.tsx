"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Spin from "@/components/ui/Spin";
import TemplatePalette from "../components/TemplatePalette";
import TemplateCanvas from "../components/TemplateCanvas";
import BlockPropertyEditor from "../components/BlockPropertyEditor";
import TemplatePreview from "../components/TemplatePreview";
import TemplateBuilderTopBar from "../components/TemplateBuilderTopBar";
import TemplateMetadataForm from "../components/TemplateMetadataForm";
import { useTemplateBuilder } from "../hooks/useTemplateBuilder";

export default function TemplateBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.templateId as string;

  const [showPreview, setShowPreview] = useState(true);

  const {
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
    setName,
    setDescription,
    setIcon,
    setIsPublic,
    setBlocks,
    setSelectedBlockId,
    handleAddBlock,
    handleRemoveBlock,
    handleUpdateBlock,
    handleSave,
  } = useTemplateBuilder(templateId);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <TemplateBuilderTopBar
        isNew={isNew}
        name={name}
        saving={saving}
        showPreview={showPreview}
        onBack={() => router.push("/kitsa-admin/post-templates")}
        onTogglePreview={() => setShowPreview((v) => !v)}
        onSave={handleSave}
      />

      <TemplateMetadataForm
        name={name}
        description={description}
        icon={icon}
        isPublic={isPublic}
        onNameChange={setName}
        onDescriptionChange={setDescription}
        onIconChange={setIcon}
        onIsPublicChange={setIsPublic}
      />

      {/* 3-panel builder */}
      <div
        className={`grid gap-4 ${
          showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-8"
        }`}
      >
        {/* Left: Palette */}
        <div className="lg:col-span-2 bg-background rounded-xl p-3 max-h-[70vh] overflow-y-auto">
          <TemplatePalette onAdd={handleAddBlock} disabled={saving} />
        </div>

        {/* Center: Canvas */}
        <div
          className={`${
            showPreview ? "lg:col-span-3" : "lg:col-span-4"
          } rounded-xl border border-border p-3 max-h-[70vh] overflow-y-auto`}
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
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
            showPreview ? "lg:col-span-3" : "lg:col-span-4"
          } bg-background rounded-xl p-3 max-h-[70vh] overflow-y-auto`}
        >
          {selectedBlock ? (
            <BlockPropertyEditor
              block={selectedBlock}
              onChange={handleUpdateBlock}
            />
          ) : (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              Select a block to edit its properties
            </div>
          )}
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div className="lg:col-span-4 max-h-[70vh] overflow-y-auto">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Live Preview
            </p>
            <TemplatePreview template={currentTemplate} />
          </div>
        )}
      </div>
    </div>
  );
}

