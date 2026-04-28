import React, { useEffect, useMemo, useState } from "react";
import { PlusOutlined, DownOutlined, UpOutlined, MenuOutlined, DeleteOutlined, EditOutlined, LoadingOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";
import {
  addDirectContentBlock,
  saveDirectContentBlock,
  deleteDirectContentBlock,
} from "@/app/api/my-protocols";

interface RawDirectBlock {
  block_id?: number;
  id?: number;
  title?: string | null;
  content?: string | null;
  block_type?: string | null;
  sequence_order?: number | null;
  is_ai_generated?: boolean | null;
}

interface DirectBlock {
  /** Canonical id for API (block_id) and React keys; always set. */
  blockId: number;
  title: string | null;
  content: string;
  block_type: string;
  sequence_order: number | null;
  is_ai_generated: boolean;
}

const normalizeBlock = (b: RawDirectBlock, indexFallback: number): DirectBlock => {
  const blockId = b.block_id ?? b.id ?? indexFallback;
  return {
    blockId,
    title: b.title ?? null,
    content: b.content ?? "",
    block_type: b.block_type ?? "text",
    sequence_order:
      typeof b.sequence_order === "number" ? b.sequence_order : null,
    is_ai_generated: !!b.is_ai_generated,
  };
};

interface DirectContentProps {
  trialId: number;
  moduleId: number;
  deliverableId: number;
  sectionId: number;
  blocks: RawDirectBlock[];
  onBlocksChange: (blocks: RawDirectBlock[]) => void;
  /** Mobile: open sidebar menu */
  setMobileMenuOpen?: (value: boolean) => void;
  onOpenMobileMenu?: () => void;
  /** Mobile: narrow screen (single-panel switch) */
  isNarrowMobile?: boolean;
  /** Mobile: switch active panel to chat */
  onSwitchToChat?: () => void;
  /** Hide "Add Content Block" when no workflow stages are configured. */
  hasWorkflowStages?: boolean;
  /** External trigger to open Add modal (increments on each request). */
  openAddModalSignal?: number;
}

export default function DirectContent({
  trialId,
  moduleId,
  deliverableId,
  sectionId,
  blocks,
  onBlocksChange,
  setMobileMenuOpen,
  onOpenMobileMenu,
  isNarrowMobile = false,
  onSwitchToChat,
  hasWorkflowStages = false,
  openAddModalSignal = 0,
}: DirectContentProps) {
  const [expandedBlockId, setExpandedBlockId] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [editingBlock, setEditingBlock] = useState<DirectBlock | null>(null);
  const [deletingBlock, setDeletingBlock] = useState<DirectBlock | null>(null);

  const normalizedBlocks: DirectBlock[] = useMemo(() => {
    const withNormalized = blocks.map((b, index) =>
      normalizeBlock(b, index + 1),
    );
    return [...withNormalized].sort((a, b) => {
      const aOrder = a.sequence_order ?? Number.MAX_SAFE_INTEGER;
      const bOrder = b.sequence_order ?? Number.MAX_SAFE_INTEGER;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.blockId - b.blockId;
    });
  }, [blocks]);

  const handleOpenAddModal = () => {
    setDraftTitle("");
    setDraftContent("");
    setIsAddModalOpen(true);
  };

  useEffect(() => {
    if (openAddModalSignal > 0) handleOpenAddModal();
  }, [openAddModalSignal]);

  const handleSubmitAdd = async () => {
    if (!draftContent.trim()) return;
    setSaving(true);
    try {
      const data = await addDirectContentBlock({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        section_id: sectionId,
        title: draftTitle.trim() || null,
        content: draftContent,
        block_type: "text",
        is_ai_generated: false,
      });

      const newBlock: RawDirectBlock = {
        block_id: data?.block_id,
        title: data?.title,
        content: data?.content,
        block_type: data?.block_type ?? "text",
        sequence_order: data?.sequence_order,
        is_ai_generated: data?.is_ai_generated ?? false,
      };

      onBlocksChange([...blocks, newBlock]);
      setIsAddModalOpen(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to add content block");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEditModal = (block: DirectBlock) => {
    setEditingBlock(block);
    setDraftTitle(block.title ?? "");
    setDraftContent(block.content);
    setIsEditModalOpen(true);
  };

  const handleSubmitEdit = async () => {
    if (!editingBlock) return;
    if (!draftContent.trim()) return;
    setSaving(true);
    try {
      await saveDirectContentBlock({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        section_id: sectionId,
        block_id: editingBlock.blockId,
        title: draftTitle.trim() || null,
        content: draftContent,
        block_type: editingBlock.block_type || "text",
      });

      const updated: RawDirectBlock[] = blocks.map((raw, index) => {
        const norm = normalizeBlock(raw, index + 1);
        if (norm.blockId === editingBlock.blockId) {
          return {
            ...raw,
            title: draftTitle.trim() || null,
            content: draftContent,
          };
        }
        return raw;
      });
      onBlocksChange(updated);
      setIsEditModalOpen(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to save content block");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDeleteModal = (block: DirectBlock) => {
    setDeletingBlock(block);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBlock) return;
    setSaving(true);
    try {
      await deleteDirectContentBlock({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        section_id: sectionId,
        block_id: deletingBlock.blockId,
      });

      const remaining = blocks.filter((raw, index) => {
        const norm = normalizeBlock(raw, index + 1);
        return norm.blockId !== deletingBlock.blockId;
      });
      onBlocksChange(remaining);
      setIsDeleteModalOpen(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to delete content block");
    } finally {
      setSaving(false);
    }
  };

  const renderLineCount = (content: string) => {
    if (!content) return "0 lines";
    const lines = content.split(/\r?\n/).filter((line) => line.trim().length > 0);
    const count = lines.length;
    return `${count} ${count === 1 ? "line" : "lines"}`;
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Mobile Header - same pattern as ApprovalContent */}
      <div className="lg:hidden flex items-center justify-between gap-2 p-4 bg-card border-b flex-shrink-0">
        <button
          onClick={() =>
            onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen?.(true)
          }
          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
          aria-label="Open menu"
        >
          <MenuOutlined className="text-xl" />
        </button>
        {isNarrowMobile && onSwitchToChat ? (
          <button
            onClick={onSwitchToChat}
            className="min-w-0 py-2 px-3 text-sm font-medium text-foreground hover:text-foreground hover:bg-muted rounded-lg border border-border"
          >
            Switch to Chat
          </button>
        ) : (
          <div className="w-10 flex-shrink-0" />
        )}
      </div>

      {/* Header */}
      <div className="h-[65px] p-[13px] border-b bg-card flex items-center justify-between flex-shrink-0">
        <h2 className="text-base font-medium text-foreground">Content</h2>
        {hasWorkflowStages && (
          <Button
            variant="primary"
            size="small"
            className="flex items-center gap-2 rounded-full"
            onClick={handleOpenAddModal}
            title="Add Content Block"
            startIcon={<PlusOutlined />}
          />
        )}
      </div>

      {/* Blocks list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {normalizedBlocks.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-6 text-center text-muted-foreground bg-card">
            No content blocks yet. Click{" "}
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="font-medium text-primary hover:text-primary underline underline-offset-2"
            >
              Add Content Block
            </button>{" "}
            to get started.
          </div>
        ) : (
          normalizedBlocks.map((block) => {
            const isExpanded = expandedBlockId === block.blockId;
            const title = block.title || "Untitled Block";
            return (
              <div
                key={block.blockId}
                className="bg-card border border-border rounded-xl shadow-sm"
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-4 py-3 text-left"
                  onClick={() =>
                    setExpandedBlockId(isExpanded ? null : block.blockId)
                  }
                >
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground text-xs inline-flex">
                      {isExpanded ? <DownOutlined className="text-xs" /> : <UpOutlined className="text-xs" />}
                    </span>
                    <span className="font-medium text-foreground">
                      {title}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {renderLineCount(block.content)}
                  </span>
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-4 py-4 space-y-4">
                    <div
                      className="text-sm text-foreground prose prose-sm max-w-none [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded"
                      dangerouslySetInnerHTML={{ __html: block.content || "" }}
                    />
                    <div className="flex items-center gap-3">
                      <Button
                        variant="tertiary"
                        onClick={() => handleOpenEditModal(block)}
                        title="Edit"
                        size="small"
                        startIcon={<EditOutlined />}
                      />
                      <Button
                        variant="tertiary"
                        title="Delete"
                        size="small"
                        onClick={() => handleOpenDeleteModal(block)}
                        startIcon={<DeleteOutlined className="text-red-500" />}
                        className="border-none text-red-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-40"
          onClick={() => {
            setIsAddModalOpen(false);
            setIsEditModalOpen(false);
          }}
        >
          {/* Stop clicks inside the panel from closing the modal */}
          <div
            className="bg-card rounded-lg shadow-xl w-full max-w-lg flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 flex-shrink-0">
              <h3 className="text-lg font-semibold text-foreground">
                {isAddModalOpen ? "Add Content Block" : "Edit Content Block"}
              </h3>
            </div>

            {/* Scrollable body */}
            <div className="px-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Title (optional)
                </label>
                <input
                  type="text"
                  className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Enter a title for this block"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Content
                </label>
                <div className="border border-border rounded-md overflow-hidden bg-card">
                  <TiptapEditor
                    value={draftContent}
                    onChange={setDraftContent}
                    readOnly={saving}
                    setSelectedText={() => { }}
                    setSelectedRange={() => { }}
                    selectedComment={null as any}
                    removeToolbars={false}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 flex-shrink-0 flex justify-end gap-3 border-t border-border">
              <Button
                variant="tertiary"
                title="Cancel"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
              />
              <Button
                variant="secondary"
                title={saving ? "Saving..." : isAddModalOpen ? "Add Block" : "Save Changes"}
                onClick={isAddModalOpen ? handleSubmitAdd : handleSubmitEdit}
                endIcon={saving ? <LoadingOutlined className="animate-spin" /> : undefined}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {isDeleteModalOpen && deletingBlock && (
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          loading={saving}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setDeletingBlock(null);
          }}
          title="Delete Content Block"
          description={
            <>
              Are you sure you want to delete{" "}
              <span className="font-semibold">
                {deletingBlock.title || "this content block"}
              </span>
              ? This action cannot be undone.
            </>
          }
          onConfirm={handleConfirmDelete}
          confirmLoadingEndIcon={<LoadingOutlined className="animate-spin" />}
        />
      )}
    </div>
  );
}

