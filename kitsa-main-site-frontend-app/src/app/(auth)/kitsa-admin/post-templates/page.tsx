"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { PenLine } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Spin from "@/components/ui/Spin";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import {
  listPostTemplates,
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
      const data = await listPostTemplates();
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
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {templates.length} template{templates.length !== 1 ? "s" : ""}
        </p>
        <Button
          variant="secondary"
          title="New Template"
          size="small"
          startIcon={<PlusOutlined />}
          onClick={() => router.push("/kitsa-admin/post-templates/new")}
        />
      </div>

      <div className="grid gap-3">
        {templates.map((tmpl) => {
          const Icon = getIcon(tmpl.icon) ?? PenLine;
          return (
            <div
              key={tmpl.template_uq_id}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white hover:border-gray-300 transition-colors"
            >
              {/* Icon */}
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Icon className="w-5 h-5 text-blue-500" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {tmpl.name}
                  </p>
                  {tmpl.is_system && (
                    <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                      SYSTEM
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      tmpl.is_active
                        ? "text-green-600 bg-green-50"
                        : "text-gray-400 bg-gray-100"
                    }`}
                  >
                    {tmpl.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {tmpl.slug} &middot; {tmpl.blocks.length} block
                  {tmpl.blocks.length !== 1 ? "s" : ""}
                  {tmpl.description ? ` — ${tmpl.description}` : ""}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {!tmpl.is_system && (
                  <button
                    type="button"
                    className="p-2 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                    onClick={() =>
                      router.push(
                        `/kitsa-admin/post-templates/${tmpl.template_uq_id}`
                      )
                    }
                    title="Edit template"
                  >
                    <EditOutlined />
                  </button>
                )}
                {!tmpl.is_system && (
                  <button
                    type="button"
                    className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    onClick={() => setDeleteTarget(tmpl)}
                    title="Delete template"
                  >
                    <DeleteOutlined />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {templates.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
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
