"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { PenLine } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Spin from "@/components/ui/Spin";
import PageHeader from "@/components/ui/PageHeader";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import {
  adminListPostTemplates,
  deletePostTemplate,
} from "@/app/api/social/templates";
import { getIcon } from "@/utils/icon-map";
import type { PostTemplate } from "@/types/post-template";

export default function PostTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<PostTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<PostTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await adminListPostTemplates();
      setTemplates(data);
    } catch {
      showErrorToast("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePostTemplate(deleteTarget.template_uq_id);
      showSuccessToast("Template deleted");
      setDeleteTarget(null);
      fetchTemplates();
    } catch {
      showErrorToast("Failed to delete template");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        label="Content Management"
        title="Post Templates"
        actions={
          <Button
            title="New Template"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={() => router.push("/kitsa-admin/post-templates/new")}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />

      <p className="text-sm text-muted-foreground mb-4">
        {templates.length} template{templates.length !== 1 ? "s" : ""}
      </p>

      <div className="grid gap-3">
        {templates.map((tmpl) => {
          const Icon = getIcon(tmpl.icon) ?? PenLine;
          return (
            <div
              key={tmpl.template_uq_id}
              className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-border transition-colors"
            >
              {/* Icon */}
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {tmpl.name}
                  </p>
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${(tmpl.is_public ?? tmpl.is_active)
                      ? "text-green-600 bg-green-50"
                      : "text-muted-foreground bg-muted"
                      }`}
                  >
                    {(tmpl.is_public ?? tmpl.is_active) ? "Public" : "Private"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {tmpl.template_uq_id} &middot; {tmpl.blocks.length} block
                  {tmpl.blocks.length !== 1 ? "s" : ""}
                  {tmpl.description ? ` — ${tmpl.description}` : ""}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {/* Edit — always available */}
                <button
                  type="button"
                  className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                  onClick={() =>
                    router.push(
                      `/kitsa-admin/post-templates/${tmpl.template_uq_id}`
                    )
                  }
                  title="Edit template"
                >
                  <EditOutlined />
                </button>
                <button
                  type="button"
                  className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                  onClick={() => setDeleteTarget(tmpl)}
                  title="Delete template"
                >
                  <DeleteOutlined />
                </button>
              </div>
            </div>
          );
        })}

        {templates.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No templates yet. Create one to get started.
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <ConfirmModal
          isOpen
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Template"
          description={`Are you sure you want to delete "${deleteTarget.name}"? This won't affect existing posts that used this template.`}
          confirmText="Delete"
          loading={deleting}
        />
      )}
    </>
  );
}
