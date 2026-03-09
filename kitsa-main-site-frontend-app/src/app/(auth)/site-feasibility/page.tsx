"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";

import type { BuiltItem, PaletteElementType } from "@/types/form-builder";
import { uid } from "@/types/form-builder";

import {
  getSiteSelectionDetail,
  getFeasibilityFormOrg,
  listFeasibilityFormSent,
  type FeasibilityFormSentListItem,
} from "@/app/api/site-selection";

import {
  addFeasibilityFormResponse,
  editFeasibilityFormResponse,
  getFeasibilityFormResponse,
} from "@/app/api/site-feasibility";

import { FormSubmitModal } from "./FormSubmitModal";

type SiteSelectionTrialInfo = {
  trial_id?: string;
  trial_title?: string;
  conditions?: string[];
};

type FeasibilitySentRow = FeasibilityFormSentListItem & {
  // Some backends may already include these; keep the table resilient.
  trial_id?: string;
  trial_title?: string;
  conditions?: string[];
};

export default function SiteFeasibilityPage() {
  const CLOUD_FRONT_BASE_URL = "https://d9fh0pf9gday6.cloudfront.net";
  const [data, setData] = useState<FeasibilitySentRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formTitle, setFormTitle] = useState<string>("");
  const [formSteps, setFormSteps] = useState<
    Array<{
      id: string;
      heading: string;
      subheading: string;
      items: BuiltItem[];
    }>
  >([]);
  const [activeSentRow, setActiveSentRow] = useState<FeasibilitySentRow | null>(
    null
  );
  const [isLoadingForm, setIsLoadingForm] = useState(false);
  const [initialFormValues, setInitialFormValues] = useState<
    Record<string, any>
  >({});
  const [hasSavedResponses, setHasSavedResponses] = useState(false);

  const [siteSelectionInfoById, setSiteSelectionInfoById] = useState<
    Record<number, SiteSelectionTrialInfo>
  >({});

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });

  const fetchSiteSelectionDetailsIfNeeded = async (
    items: FeasibilitySentRow[]
  ) => {
    const ids = Array.from(
      new Set(
        (items || [])
          .map((x) => Number((x as any).site_selection_id))
          .filter((n) => Number.isFinite(n) && n > 0)
      )
    );

    const missing = ids.filter((id) => !siteSelectionInfoById[id]);
    if (missing.length === 0) return;

    const results = await Promise.allSettled(
      missing.map(async (site_selection_id) => {
        const detail = await getSiteSelectionDetail({ site_selection_id });
        return {
          site_selection_id,
          trial_id: (detail as any)?.trial_id,
          trial_title: (detail as any)?.trial_title,
          conditions: (detail as any)?.conditions,
        } satisfies { site_selection_id: number } & SiteSelectionTrialInfo;
      })
    );

    setSiteSelectionInfoById((prev) => {
      const next = { ...prev };
      results.forEach((r) => {
        if (r.status === "fulfilled") {
          const { site_selection_id, ...info } = r.value;
          next[site_selection_id] = {
            trial_id: info.trial_id,
            trial_title: info.trial_title,
            conditions: Array.isArray(info.conditions)
              ? info.conditions
              : undefined,
          };
        }
      });
      return next;
    });
  };

  const fetchSentForms = async () => {
    setLoading(true);
    try {
      const res = await listFeasibilityFormSent({
        page: pagination.page - 1,
        limit: pagination.pageSize,
      });

      const items = (res as any)?.items || [];
      const p = (res as any)?.pagination || {};

      setData(items);
      setPagination((prev) => ({
        ...prev,
        total:
          Number(p?.total ?? p?.total_count ?? p?.count ?? p?.results ?? 0) ||
          (Array.isArray(items) ? items.length : 0),
      }));

      await fetchSiteSelectionDetailsIfNeeded(items);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch feasibility forms sent");
      setData([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSentForms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.pageSize]);

  const toPaletteType = useCallback((type: any): PaletteElementType => {
    const t = String(type || "").toLowerCase();
    switch (t) {
      case "text_field":
      case "text":
      case "number":
        return "text_field";
      case "textarea":
      case "notes":
        return "textarea";
      case "date_picker":
      case "date":
        return "date_picker";
      case "time":
        return "time";
      case "radio":
        return "radio";
      case "toggle":
        return "toggle";
      case "checklist":
        return "checklist";
      case "dropdown":
        return "dropdown";
      case "checkbox":
        return "checkbox";
      case "upload":
        return "upload";
      case "divider":
        return "divider";
      default:
        return "text_field";
    }
  }, []);

  const toTextFieldInputType = useCallback(
    (rawType: any, raw: any): "text" | "number" => {
      const t = String(rawType || "").toLowerCase();
      if (t === "number") return "number";
      const candidate = String(
        raw?.inputType ?? raw?.input_type ?? ""
      ).toLowerCase();
      if (candidate === "number") return "number";
      return "text";
    },
    []
  );

  const buildStepsFromFormStructure = useCallback(
    (form_structure: any) => {
      const stepsRaw =
        (form_structure &&
          Array.isArray(form_structure.steps) &&
          form_structure.steps) ||
        (form_structure &&
          Array.isArray(form_structure.workflow) &&
          form_structure.workflow) ||
        [];

      if (!Array.isArray(stepsRaw) || stepsRaw.length === 0) {
        return [] as Array<{
          id: string;
          heading: string;
          subheading: string;
          items: BuiltItem[];
        }>;
      }

      return stepsRaw.map((s: any) => {
        const stepId = String(s?.id || s?.step_id || uid());
        const heading = String(s?.heading || s?.title || "Container Heading");
        const subheading = String(s?.subheading || "");

        const fieldsRaw =
          (Array.isArray(s?.fields) && s.fields) ||
          (Array.isArray(s?.items) && s.items) ||
          (Array.isArray(s?.questions) && s.questions) ||
          [];

        const items: BuiltItem[] = fieldsRaw.map((f: any) => {
          const type = toPaletteType(
            f?.type ?? f?.field_type ?? f?.question_type
          );
          // For feasibility form responses, backend uses question_id.
          // Prefer that so getFeasibilityFormResponse can prefill reliably.
          const key = String(
            f?.question_id ||
              f?.questionId ||
              f?.key ||
              f?.id ||
              `${type}_${uid()}`
          );

          const optionsRaw = f?.items ?? f?.options;
          const itemsList = Array.isArray(optionsRaw)
            ? optionsRaw.map((x: any) => String(x ?? "")).filter(Boolean)
            : Array.isArray(optionsRaw?.items)
            ? optionsRaw.items.map((x: any) => String(x ?? "")).filter(Boolean)
            : undefined;

          const requiredFromRules = Boolean(f?.validation_rules?.required);

          return {
            id: uid(),
            key,
            type,
            inputType:
              type === "text_field"
                ? toTextFieldInputType(
                    f?.type ?? f?.field_type ?? f?.question_type,
                    f
                  )
                : undefined,
            title: String(f?.title || f?.label || f?.question_text || key),
            label: String(f?.label || f?.title || f?.question_text || ""),
            placeholder: String(f?.placeholder || ""),
            description: String(f?.description || f?.helper_text || ""),
            required: Boolean(f?.required ?? requiredFromRules),
            colSpan: (f?.colSpan ?? f?.col_span) as 12 | 6 | 4 | 3 | undefined,
            items: itemsList,
          } satisfies BuiltItem;
        });

        return { id: stepId, heading, subheading, items };
      });
    },
    [toPaletteType, toTextFieldInputType]
  );

  const openFeasibilityForm = useCallback(
    async (row: FeasibilitySentRow) => {
      if (isLoadingForm) return;

      const formUqId = String((row as any).form_uq_id || "").trim();
      if (!formUqId) {
        showErrorToast("Missing form id for this record");
        return;
      }

      const sentId = Number((row as any).id);
      if (!Number.isFinite(sentId) || sentId <= 0) {
        showErrorToast("Missing sent_id for this record");
        return;
      }

      setIsLoadingForm(true);
      try {
        const [form, existing] = await Promise.all([
          // TODO: need to fetch another endpoint to get forms in receiver org side.
          getFeasibilityFormOrg(0, 0, formUqId),
          getFeasibilityFormResponse({
            sent_id: sentId,
            include_questions: false,
          }).catch(() => null),
        ]);
        const steps = buildStepsFromFormStructure(
          (form as any)?.form_structure
        );

        const existingResponses = (existing as any)?.responses;
        const nextInitialValues: Record<string, any> = {};
        if (Array.isArray(existingResponses)) {
          for (const r of existingResponses) {
            const qid = String((r as any)?.question_id ?? "").trim();
            if (!qid) continue;
            nextInitialValues[qid] = (r as any)?.response_data;
          }
        }

        setActiveSentRow(row);
        setFormTitle(String((form as any)?.title || "Feasibility Form"));
        setFormSteps(steps);
        setInitialFormValues(nextInitialValues);
        setHasSavedResponses(
          Array.isArray(existingResponses) && existingResponses.length > 0
        );
        setIsFormOpen(true);
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to load feasibility form");
      } finally {
        setIsLoadingForm(false);
      }
    },
    [buildStepsFromFormStructure, isLoadingForm]
  );

  const columns = useMemo(
    () => [
      {
        label: "Trial Info",
        accessor: "trial_info",
        sortable: false,
        renderCell: (row: FeasibilitySentRow) => {
          const siteSelectionId = Number((row as any).site_selection_id);
          const fromDetails =
            Number.isFinite(siteSelectionId) && siteSelectionId > 0
              ? siteSelectionInfoById[siteSelectionId]
              : undefined;

          const trialId =
            (row as any).trial_id ||
            fromDetails?.trial_id ||
            (row as any).trialId;
          const trialTitle =
            (row as any).trial_title ||
            fromDetails?.trial_title ||
            (row as any).trialTitle ||
            (row as any)?.trial_info?.trial_title;

          const left = String(trialId || "").trim();
          const right = String(trialTitle || "").trim();
          const text = left
            ? right
              ? `${left}: ${right}`
              : left
            : right || "—";

          return <span className="text-sm text-gray-800">{text}</span>;
        },
        width: "320px",
      },
      {
        label: "Sponsor",
        accessor: "sender_org_info",
        sortable: false,
        renderCell: (row: FeasibilitySentRow) => {
          const orgInfo = (row as any)?.sender_org_info;
          const name = String(orgInfo?.org_name || "").trim();
          const profileId = String(orgInfo?.profile_id || "").trim();
          const displayName = name || profileId || "—";
          const rawImageUrl =
            orgInfo?.profile_photo_thumbnail_url ||
            orgInfo?.profile_photo_medium_url ||
            orgInfo?.profile_photo_original_url ||
            "";
          const normalizedImageUrl = rawImageUrl
            ? rawImageUrl.startsWith("http")
              ? rawImageUrl
              : rawImageUrl.startsWith("/")
              ? `${CLOUD_FRONT_BASE_URL}${rawImageUrl}`
              : `${CLOUD_FRONT_BASE_URL}/${rawImageUrl}`
            : "";
          const initial =
            (displayName || "").trim().charAt(0).toUpperCase() || "";
          const hasThumb = Boolean(normalizedImageUrl);
          const imageSrc = normalizedImageUrl
            ? normalizedImageUrl.includes("/api/proxy/image-proxy?url=")
              ? normalizedImageUrl
              : `/api/proxy/image-proxy?url=${encodeURIComponent(
                  normalizedImageUrl
                )}`
            : "";

          return (
            <div className="flex items-center gap-3 min-w-0">
              {hasThumb ? (
                <ProfileImage
                  src={imageSrc}
                  fallbackSrc="/images/profile.png"
                  alt={displayName}
                  className="w-8 h-8 rounded-full object-cover border"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-xs border">
                  {initial || "—"}
                </div>
              )}
              <div className="min-w-0">
                {profileId ? (
                  <Link
                    href={`/o/${profileId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary-600 hover:underline truncate"
                  >
                    {displayName}
                  </Link>
                ) : (
                  <span className="text-sm font-medium text-gray-800 truncate">
                    {displayName}
                  </span>
                )}
              </div>
            </div>
          );
        },
        width: "300px",
      },
      {
        label: "Sent Date",
        accessor: "sent_at",
        sortable: true,
        renderCell: (row: FeasibilitySentRow) => {
          const raw = (row as any).sent_at || (row as any).created_at;
          if (!raw) return <span className="text-sm text-gray-700">—</span>;
          const d = new Date(raw);
          if (Number.isNaN(d.getTime())) {
            return <span className="text-sm text-gray-700">—</span>;
          }
          return (
            <span className="text-sm text-gray-700">
              {d.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          );
        },
        width: "160px",
      },
      {
        label: "Status",
        accessor: "status",
        sortable: true,
        renderCell: (row: FeasibilitySentRow) => {
          const raw = String((row as any)?.status ?? "").trim();

          const normalized = raw
            ? raw.toLowerCase().replace(/\s+/g, "_").replace(/-+/g, "_")
            : "";

          const statusKey = normalized || "not_started";
          const label = raw
            ? raw
                .replace(/_/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .replace(/\b\w/g, (c) => c.toUpperCase())
            : "None";

          return <Chip status={statusKey} label={label} className="text-xs" />;
        },
        width: "140px",
      },
      {
        label: "Action",
        accessor: "action",
        sortable: false,
        renderCell: (row: FeasibilitySentRow) => {
          const sentId = Number((row as any).id);
          const formUqId = String((row as any).form_uq_id || "").trim();

          const isDisabled =
            !Number.isFinite(sentId) || sentId <= 0 || !formUqId;

          return (
            <div className="flex items-center">
              <Button
                variant="primary"
                size="small"
                title="Feasibility Form"
                className="whitespace-nowrap"
                disabled={isDisabled || isLoadingForm}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openFeasibilityForm(row);
                }}
              >
                Feasibility Form
              </Button>
            </div>
          );
        },
        width: "210px",
      },
    ],
    [openFeasibilityForm, isLoadingForm, siteSelectionInfoById]
  );

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Table
          id={"site-feasibility-sent-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={[]}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onResetFilters={() => {}}
          onRemoveFilter={() => {}}
          pagination={pagination}
          isBasicTable={false}
        />
      </MainCard>

      <FormSubmitModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setActiveSentRow(null);
          setFormSteps([]);
          setFormTitle("");
          setInitialFormValues({});
          setHasSavedResponses(false);
        }}
        title={formTitle}
        steps={formSteps}
        initialValues={initialFormValues}
        onSubmitValues={async (payload) => {
          const sentId = Number(activeSentRow?.id);
          if (!Number.isFinite(sentId) || sentId <= 0) {
            showErrorToast("Missing sent_id for submission");
            throw new Error("Missing sent_id for submission");
          }

          const values = payload?.values || {};
          const responses = Object.entries(values).map(
            ([question_id, response_data]) => ({
              question_id,
              response_data,
            })
          );

          try {
            if (hasSavedResponses) {
              await editFeasibilityFormResponse(sentId, { responses });
            } else {
              await addFeasibilityFormResponse({
                sent_id: sentId,
                responses,
                mark_submitted: true,
              });
            }
            showSuccessToast("Feasibility form submitted successfully");
            fetchSentForms();
          } catch (err: any) {
            showErrorToast(err?.message || "Failed to submit feasibility form");
            throw err;
          }
        }}
      />
    </div>
  );
}
