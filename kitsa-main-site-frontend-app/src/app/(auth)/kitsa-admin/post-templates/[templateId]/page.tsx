"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Eye, EyeOff, Save, ArrowLeft } from "lucide-react";

import Spin from "@/components/ui/Spin";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import TemplatePalette from "../components/TemplatePalette";
import TemplateCanvas from "../components/TemplateCanvas";
import BlockPropertyEditor from "../components/BlockPropertyEditor";
import TemplatePreview from "../components/TemplatePreview";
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
      <PageHeader
        label="Content Management"
        title={isNew ? "New Template" : `Edit: ${name}`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              title="Back"
              startIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => router.push("/kitsa-admin/post-templates")}
            />
            <Button
              variant="outline"
              title={showPreview ? "Hide Preview" : "Show Preview"}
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
              variant="gradient"
              title={saving ? "Saving..." : "Save Template"}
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
        }
      />

      <div className="rounded-xl border border-border bg-card shadow-sm p-4 md:p-6">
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
      </div>

      {/* 3-panel builder */}
      <div
        className={`grid gap-4 ${showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-8"
          }`}
      >
        {/* Left: Palette */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card shadow-sm flex flex-col">
          <div className="px-3 pt-3 pb-2 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Block Types</p>
          </div>
          <div className="p-3 overflow-y-auto flex-1 max-h-[65vh]">
            <TemplatePalette onAdd={handleAddBlock} disabled={saving} />
          </div>
        </div>

        {/* Center: Canvas */}
        <div
          className={`${showPreview ? "lg:col-span-3" : "lg:col-span-4"
            } rounded-xl border border-border bg-card shadow-sm flex flex-col`}
        >
          <div className="px-3 pt-3 pb-2 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Block Order ({blocks.length})
            </p>
          </div>
          <div className="p-3 overflow-y-auto flex-1 max-h-[65vh]">
            <TemplateCanvas
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={setSelectedBlockId}
              onReorder={setBlocks}
              onRemoveBlock={handleRemoveBlock}
            />
          </div>
        </div>

        {/* Right: Property editor */}
        <div
          className={`${showPreview ? "lg:col-span-3" : "lg:col-span-4"
            } rounded-xl border border-border bg-card shadow-sm flex flex-col`}
        >
          <div className="px-3 pt-3 pb-2 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Properties</p>
          </div>
          <div className="p-3 overflow-y-auto flex-1 max-h-[65vh]">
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
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div className="lg:col-span-4 rounded-xl border border-border bg-card shadow-sm flex flex-col">
            <div className="px-3 pt-3 pb-2 border-b border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</p>
            </div>
            <div className="p-3 overflow-y-auto flex-1 max-h-[65vh]">
              <TemplatePreview template={currentTemplate} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}