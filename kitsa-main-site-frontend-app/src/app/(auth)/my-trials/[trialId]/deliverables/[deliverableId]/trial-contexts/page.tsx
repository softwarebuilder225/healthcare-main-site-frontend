"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { getTrialContexts, updateTrialContexts } from "@/app/api/my-trials/apb";
import { myTrialsDetail } from "@/app/api/my-protocols";
import { ProtocolDetails } from "@/types/protocol-agent";

interface TrialContext {
  id?: number; // Only present for existing contexts
  tempId?: number; // Temporary ID for new contexts
  context_type: string;
  trial_info: string;
  source?: string;
  notes?: string;
  tags?: string[];
}

interface TrialContextsResponse {
  deliverable_id: number;
  deliverable_name: string;
  trial_contexts: TrialContext[];
}

export default function TrialContextsPage() {
  const router = useRouter();
  const params = useParams();

  const { trialId, deliverableId } = params;

  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [contexts, setContexts] = useState<TrialContext[]>([]);
  const [protocolDetails, setProtocolDetails] =
    useState<ProtocolDetails | null>(null);
  const [deliverableName, setDeliverableName] = useState<string>("");

  useEffect(() => {
    fetchProtocolDetail();
    fetchTrialContexts();
  }, [deliverableId]);

  const fetchProtocolDetail = async () => {
    try {
      const responseData = await myTrialsDetail({
        trial_id: trialId,
      });
      setProtocolDetails(responseData);
    } catch (err: any) {
      console.error(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const fetchTrialContexts = async () => {
    setLoading(true);
    try {
      const response: TrialContextsResponse = await getTrialContexts(
        parseInt(deliverableId as string)
      );
      setDeliverableName(response.deliverable_name || "");
      // Initialize contexts, ensuring trial_info is always present
      setContexts(
        response.trial_contexts.length > 0
          ? response.trial_contexts.map((ctx) => ({
              id: ctx.id,
              context_type: ctx.context_type || "",
              trial_info: ctx.trial_info || "",
              source: ctx.source,
              notes: ctx.notes,
              tags: ctx.tags,
            }))
          : [{ context_type: "", trial_info: "" }]
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial contexts");
      showErrorToast(err?.message || "Failed to fetch trial contexts");
      // Initialize with empty row on error
      setContexts([{ context_type: "", trial_info: "" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleContextChange = (
    index: number,
    field: "context_type" | "trial_info",
    value: string
  ) => {
    setContexts((prev) =>
      prev.map((ctx, i) => (i === index ? { ...ctx, [field]: value } : ctx))
    );
    setChanged(true);
  };

  const handleAddRow = () => {
    setContexts((prev) => [...prev, { context_type: "", trial_info: "" }]);
    setChanged(true);
  };

  const handleRemoveRow = (index: number) => {
    if (contexts.length > 1) {
      setContexts((prev) => prev.filter((_, i) => i !== index));
      setChanged(true);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Filter out empty rows (where trial_info is empty, as it's required)
      const validContexts = contexts
        .filter((ctx) => ctx.trial_info.trim() !== "")
        .map((ctx) => ({
          context_type: ctx.context_type.trim() || undefined,
          trial_info: ctx.trial_info.trim(),
          source: ctx.source?.trim() || undefined,
          notes: ctx.notes?.trim() || undefined,
          tags: ctx.tags && ctx.tags.length > 0 ? ctx.tags : undefined,
        }));

      // If all rows are empty, show error
      if (validContexts.length === 0) {
        showErrorToast("Please add at least one context with information");
        return;
      }

      await updateTrialContexts(
        parseInt(deliverableId as string),
        validContexts
      );

      showSuccessToast("Successfully updated trial contexts.");
      setChanged(false);
      // Refresh the data
      await fetchTrialContexts();
    } catch (err: any) {
      console.error(err?.message || "Failed to update trial contexts");
      showErrorToast(err?.message || "Failed to update trial contexts");
    } finally {
      setIsSaving(false);
    }
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: protocolDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}`,
    },
    {
      title: "Deliverables",
      to: `/my-trials/${trialId}/deliverables`,
    },
    {
      title: "Section",
      to: `/my-trials/${trialId}/deliverables/${deliverableId}/section`,
    },
    { title: "Trial Contexts" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 mb-8 border border-blue-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Trial Contexts
                  </h1>
                  <p className="text-gray-600 text-base leading-relaxed">
                    Manage trial context information for{" "}
                    {deliverableName || "this deliverable"}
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

            {/* Table */}
            <div className="max-w-[95%] mx-auto">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 mb-4 pb-3 border-b border-gray-200">
                <div className="col-span-5">
                  <label className="block text-sm font-semibold text-gray-900">
                    Type
                  </label>
                </div>
                <div className="col-span-6">
                  <label className="block text-sm font-semibold text-gray-900">
                    Information
                  </label>
                </div>
                <div className="col-span-1"></div>
              </div>

              {/* Table Rows */}
              <div className="space-y-3">
                {contexts.map((context, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 gap-4 items-start"
                  >
                    <div className="col-span-5">
                      <TextField
                        placeholder="Enter context type..."
                        value={context.context_type}
                        onChange={(e) =>
                          handleContextChange(
                            index,
                            "context_type",
                            e.target.value
                          )
                        }
                        variant="primary"
                        className="w-full"
                        fullWidth
                      />
                    </div>
                    <div className="col-span-6">
                      <TextField
                        placeholder="Enter trial information..."
                        value={context.trial_info}
                        onChange={(e) =>
                          handleContextChange(
                            index,
                            "trial_info",
                            e.target.value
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
                        onClick={() => handleRemoveRow(index)}
                        disabled={contexts.length === 1}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                        aria-label="Remove row"
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Row Button */}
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
