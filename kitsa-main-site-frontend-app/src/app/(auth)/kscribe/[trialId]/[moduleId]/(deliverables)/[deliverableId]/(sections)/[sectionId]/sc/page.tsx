"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  listSectionContext,
  createSectionContext,
  updateSectionContext,
  deleteSectionContext,
} from "@/app/api/my-trials/apb";
import { myTrialsDetail } from "@/app/api/my-protocols";
import { getKScribeDeliverables } from "@/app/api/kscribe";
import type { MyTrial } from "@/types/my-trials";

interface SectionContextRow {
  id?: number;
  info_type: string;
  info_content: string;
}

export default function SectionContextPage() {
  const router = useRouter();
  const params = useParams();

  const { trialId, moduleId, deliverableId, sectionId } = params;

  const numericTrialId = Number(trialId);
  const numericModuleId = Number(moduleId);
  const numericDeliverableId = Number(deliverableId);
  const numericSectionId = Number(sectionId);

  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [contexts, setContexts] = useState<SectionContextRow[]>([]);
  const [serverRows, setServerRows] = useState<SectionContextRow[]>([]);
  const [trialDetail, setTrialDetail] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
  const [sectionTitle, setSectionTitle] = useState<string>("");

  const loadContexts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listSectionContext(numericSectionId);
      setSectionTitle(data?.section_name || "");
      const list: SectionContextRow[] = Array.isArray(data?.context)
        ? data.context.map((c: any) => ({
          id: c.id,
          info_type: c.info_type || "",
          info_content: c.info_content || "",
        }))
        : [];
      const initial =
        list.length > 0
          ? list
          : [{ info_type: "", info_content: "" }];
      setContexts(initial);
      setServerRows(
        list.map((r) => ({
          id: r.id,
          info_type: r.info_type,
          info_content: r.info_content,
        })),
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch section context");
      setContexts([{ info_type: "", info_content: "" }]);
      setServerRows([]);
    } finally {
      setLoading(false);
    }
  }, [numericSectionId]);

  useEffect(() => {
    void loadContexts();
  }, [loadContexts]);

  useEffect(() => {
    const fetchTrialAndDeliverable = async () => {
      try {
        const [responseData, deliverablesResp] = await Promise.all([
          myTrialsDetail({
            trial_id: numericTrialId,
          }),
          getKScribeDeliverables({
            trial_id: numericTrialId,
            module_id: numericModuleId,
          }),
        ]);
        setTrialDetail(responseData);
        const deliverable =
          deliverablesResp?.deliverables.find(
            (d: any) => d.id === numericDeliverableId
          ) || null;
        setCurrentDeliverable(deliverable);
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch trial detail");
      }
    };
    void fetchTrialAndDeliverable();
  }, [numericTrialId, numericModuleId, numericDeliverableId]);

  const handleBack = () => {
    router.back();
  };

  const handleContextChange = (
    index: number,
    field: "info_type" | "info_content",
    value: string,
  ) => {
    setContexts((prev) =>
      prev.map((ctx, i) => (i === index ? { ...ctx, [field]: value } : ctx)),
    );
    setChanged(true);
  };

  const handleAddRow = () => {
    setContexts((prev) => [...prev, { info_type: "", info_content: "" }]);
    setChanged(true);
  };

  const handleRemoveRow = (index: number) => {
    setContexts((prev) => prev.filter((_, i) => i !== index));
    setChanged(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const hadServerIds = new Set(
        serverRows.filter((r) => r.id != null).map((r) => r.id!),
      );
      const currentIds = new Set(
        contexts.filter((c) => c.id != null).map((c) => c.id!),
      );

      for (const id of Array.from(hadServerIds)) {
        if (!currentIds.has(id)) {
          await deleteSectionContext(id);
          showSuccessToast("Section context deleted.");
        }
      }

      for (const ctx of contexts) {
        const type = (ctx.info_type || "").trim();
        const content = (ctx.info_content || "").trim();

        if (!content) {
          if (ctx.id != null) {
            await deleteSectionContext(ctx.id);
          }
          continue;
        }

        if (!type) {
          showErrorToast("Each context row needs a type (e.g. background).");
          return;
        }

        if (ctx.id == null) {
          await createSectionContext({
            trial_id: numericTrialId,
            module_id: numericModuleId,
            deliverable_id: numericDeliverableId,
            section_id: numericSectionId,
            info_type: type,
            info_content: content,
          });
          showSuccessToast("Section context saved.");
        } else {
          await updateSectionContext(ctx.id, {
            info_type: type,
            info_content: content,
          });
          showSuccessToast("Section context updated.");
        }
      }
      setChanged(false);
      await loadContexts();
    } catch (err: any) {
      console.error(err?.message || "Failed to save section context");
      showErrorToast(err?.message || "Failed to save section context");
    } finally {
      setIsSaving(false);
    }
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title:
        trialDetail?.trial_display_id ||
        String(trialId),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Section context" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader label="KScribe" title="Section Context" />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spin size="large" />
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 mb-8 border border-primary/20">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-foreground mb-2">
                    Section context
                  </h1>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    Manage context for{" "}
                    {sectionTitle || "this section"}.
                  </p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <Button
                    title="Back"
                    variant="tertiary"
                    startIcon={<ArrowLeftOutlined />}
                    onClick={handleBack}
                    className="px-4"
                  />
                  <Button
                    variant="primary"
                    title="Save Changes"
                    onClick={handleSave}
                    disabled={isSaving || !changed}
                    endIcon={
                      isSaving ? (
                        <LoadingOutlined className="animate-spin" />
                      ) : null
                    }
                    className="px-6"
                  />
                </div>
              </div>
            </div>

            <div className="max-w-[95%] mx-auto">
              <div className="grid grid-cols-12 gap-4 mb-4 pb-3 border-b border-border">
                <div className="col-span-5">
                  <label className="block text-sm font-semibold text-foreground">
                    Type
                  </label>
                </div>
                <div className="col-span-6">
                  <label className="block text-sm font-semibold text-foreground">
                    Information
                  </label>
                </div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-3">
                {contexts.map((context, index) => (
                  <div
                    key={context.id ?? `new-${index}`}
                    className="grid grid-cols-12 gap-4 items-start"
                  >
                    <div className="col-span-5">
                      <TextField
                        placeholder="e.g. background, rationale"
                        value={context.info_type}
                        onChange={(e) =>
                          handleContextChange(
                            index,
                            "info_type",
                            e.target.value,
                          )
                        }
                        variant="primary"
                        className="w-full"
                        fullWidth
                      />
                    </div>
                    <div className="col-span-6">
                      <TextField
                        placeholder="Context content..."
                        value={context.info_content}
                        onChange={(e) =>
                          handleContextChange(
                            index,
                            "info_content",
                            e.target.value,
                          )
                        }
                        variant="primary"
                        className="w-full"
                        fullWidth
                        multiple
                        rows={3}
                        required
                      />
                    </div>
                    <div className="col-span-1 flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(index)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label="Remove row"
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Button
                  title="Add Row"
                  variant="secondary"
                  onClick={handleAddRow}
                  startIcon={<PlusOutlined />}
                  className="mt-2"
                />
              </div>
            </div>
          </>
        )}
      </MainCard>
    </div>
  );
}
