"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import { DeleteOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import {
  addFeasibilityFormOrg,
  deleteFeasibilityFormOrg,
  getFeasibilityFormOrg,
  listFeasibilityFormOrg,
  updateFeasibilityFormOrg,
  type FeasibilityFormOrgListItem,
} from "@/app/api/site-selection";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";

import type { BuiltItem, PaletteElementType } from "@/types/form-builder";
import { uid } from "@/types/form-builder";

import { FormPreviewModal } from "./[form_uq_id]/form-builder/FormPreviewModal";

export default function SiteFeasibilityForms({
  params,
}: {
  params: {
    trialId: string;
    moduleId: string;
  };
}) {
  const trialId = Number(params.trialId);
  const moduleId = Number(params.moduleId);
  const router = useRouter();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newFormName, setNewFormName] = useState("");
  const [isCreatingForm, setIsCreatingForm] = useState(false);

  const [forms, setForms] = useState<FeasibilityFormOrgListItem[]>([]);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewSteps, setPreviewSteps] = useState<
    Array<{
      id: string;
      heading: string;
      subheading: string;
      items: BuiltItem[];
    }>
  >([]);
  const [loadingPreviewFormId, setLoadingPreviewFormId] = useState<
    string | null
  >(null);
  const [deletingFormId, setDeletingFormId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [formToDelete, setFormToDelete] =
    useState<FeasibilityFormOrgListItem | null>(null);

  const stats = useMemo(() => {
    const totalForms = forms.length;
    const byStatus = (status: string) =>
      forms.filter((f) => String(f.status || "").toLowerCase() === status)
        .length;
    const active = byStatus("active");
    const drafts = byStatus("draft");
    const completed = byStatus("completed");
    return { totalForms, active, drafts, completed };
  }, [forms]);

  const toPaletteType = (type: any): PaletteElementType => {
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
  };

  const toTextFieldInputType = (rawType: any, raw: any): "text" | "number" => {
    const t = String(rawType || "").toLowerCase();
    if (t === "number") return "number";
    const candidate = String(
      raw?.inputType ?? raw?.input_type ?? ""
    ).toLowerCase();
    if (candidate === "number") return "number";
    return "text";
  };

  const buildPreviewStepsFromFormStructure = (form_structure: any) => {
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
        const key = String(
          f?.key ||
            f?.id ||
            f?.question_id ||
            f?.questionId ||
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
  };

  const handlePreviewForm = async (row: FeasibilityFormOrgListItem) => {
    if (loadingPreviewFormId) return;
    setLoadingPreviewFormId(row.form_uq_id);
    try {
      const form = await getFeasibilityFormOrg(
        trialId,
        moduleId,
        row.form_uq_id
      );
      const title = String(form?.title ?? row.title ?? "");
      const steps = buildPreviewStepsFromFormStructure(form?.form_structure);

      setPreviewTitle(title);
      setPreviewSteps(steps);
      setIsPreviewOpen(true);
    } catch (err: any) {
      console.error(err?.message || "Failed to load form preview");
    } finally {
      setLoadingPreviewFormId(null);
    }
  };

  const handleDeleteForm = async (row: FeasibilityFormOrgListItem) => {
    if (deletingFormId) return;
    setDeletingFormId(row.form_uq_id);
    try {
      await deleteFeasibilityFormOrg(trialId, moduleId, row.form_uq_id);
      await fetchForms();

      setShowDeleteModal(false);
      setFormToDelete(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to delete form");
    } finally {
      setDeletingFormId(null);
    }
  };

  const requestDeleteForm = (row: FeasibilityFormOrgListItem) => {
    setFormToDelete(row);
    setShowDeleteModal(true);
  };

  const feasibilityFormStatusOptions = useMemo(
    () => [
      { value: "draft", label: "Draft" },
      { value: "active", label: "Active" },
      { value: "completed", label: "Completed" },
      { value: "archived", label: "Archived" },
    ],
    []
  );

  const columns = [
    {
      label: "Form Name",
      accessor: "title",
      sortable: true,
      renderCell: (row: FeasibilityFormOrgListItem, value: string) => {
        const href = `/site-selection/${trialId}/${moduleId}/site-feasibility-forms/${row.form_uq_id}/form-builder`;
        return (
          <Link
            href={href}
            className="font-medium text-[#212121] hover:text-primary hover:underline transition-colors text-left truncate inline-block"
          >
            {value}
          </Link>
        );
      },
    },
    { label: "Created", accessor: "created_at", sortable: true },
    { label: "Updated", accessor: "updated_at", sortable: true },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      renderCell: (row: FeasibilityFormOrgListItem) => {
        const updateStatusAndRefresh = async (payload: {
          form_uq_id: string;
          status: string;
        }) => {
          const res = await updateFeasibilityFormOrg(
            trialId,
            moduleId,
            payload.form_uq_id,
            {
              status: payload.status,
            }
          );
          await fetchForms();
          return res;
        };

        return (
          <StatusCell
            availableStatus={feasibilityFormStatusOptions}
            row={row}
            api={updateStatusAndRefresh}
            buildPayload={(row, status) => ({
              form_uq_id: row.form_uq_id,
              status,
            })}
            className="min-w-[180px]"
            defaultValue="Draft"
          />
        );
      },
    },
    {
      label: "Actions",
      accessor: "actions",
      renderCell: (row: FeasibilityFormOrgListItem) => (
        <ActionCell
          buttons={[
            {
              icon: <EyeOutlined className="text-foreground" />,
              onClick: () => handlePreviewForm(row),
              ariaLabel: "preview-form",
              title: "Preview",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => requestDeleteForm(row),
              ariaLabel: "delete-form",
              title: "Delete",
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [formsError, setFormsError] = useState<string | null>(null);

  const closeCreateModal = () => {
    if (isCreatingForm) return;
    setIsCreateModalOpen(false);
    setNewFormName("");
  };

  const handleCreateForm = async () => {
    const title = newFormName.trim();
    if (!title) return;
    if (!moduleId) return;

    setIsCreatingForm(true);
    try {
      const created = await addFeasibilityFormOrg({
        module_id: moduleId,
        trial_id: trialId,
        title,
      });

      if (!created?.form_uq_id) {
        throw new Error("Missing form_uq_id in response");
      }

      setIsCreateModalOpen(false);
      setNewFormName("");

      router.push(
        `/site-selection/${trialId}/${moduleId}/site-feasibility-forms/${created.form_uq_id}/form-builder`
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to create feasibility form");
    } finally {
      setIsCreatingForm(false);
    }
  };

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(trialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial detail");
    }
  };

  const fetchForms = async () => {
    if (!moduleId) return;
    setFormsError(null);
    try {
      const resp = await listFeasibilityFormOrg({
        trial_id: trialId,
        module_id: moduleId,
        limit: 1000,
        page: 0,
        sort_by: "updated_at",
        sort_dir: "desc",
      });
      setForms((resp?.forms || []) as FeasibilityFormOrgListItem[]);
    } catch (err: any) {
      setForms([]);
      setFormsError(err?.message || "Failed to fetch feasibility forms.");
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTrialDetail(), fetchForms()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, [trialId]);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title:
        trialDetails?.trial_id ||
        trialDetails?.trial_display_id ||
        trialId.toString() ||
        "...",
      to: `/site-selection/${trialId}/${moduleId}/dashboard`,
    },
    {
      title: "Site Feasibility Forms",
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Site Selection"
        title="Site Feasibility Forms"
        actions={
          <Button
            title="Create New Form"
            variant="gradient"
            size="sm"
            startIcon={<PlusOutlined />}
            aria-label="create-form"
            onClick={() => setIsCreateModalOpen(true)}
          />
        }
      />
      {formToDelete ? (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (deletingFormId) return;
            setShowDeleteModal(false);
            setFormToDelete(null);
          }}
          title="Confirm to delete the form"
          description={
            <div>
              <div>
                Are you sure you want to delete{" "}
                <span className="font-semibold">{formToDelete.title}</span>?
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                This action cannot be undone.
              </div>
            </div>
          }
          confirmText={deletingFormId ? "Deleting..." : "Delete"}
          cancelText="Cancel"
          loading={Boolean(deletingFormId)}
          disableBackdropClose
          onConfirm={() => handleDeleteForm(formToDelete)}
        />
      ) : null}
      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewSteps([]);
          setPreviewTitle("");
        }}
        title={previewTitle}
        steps={previewSteps}
      />
      <Modal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        title="Create Feasibility Form"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              title="Cancel"
              variant="tertiary"
              size="default"
              onClick={closeCreateModal}
            />
            <Button
              title={isCreatingForm ? "Creating..." : "Create Form"}
              variant="secondary"
              size="default"
              disabled={isCreatingForm || newFormName.trim().length === 0}
              onClick={handleCreateForm}
            />
          </div>
        }
      >
        <div className="p-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Form Name
          </label>
          <input
            type="text"
            value={newFormName}
            onChange={(e) => setNewFormName(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter form name"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreateForm();
              }
            }}
          />
        </div>
      </Modal>
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <p className="text-sm text-muted-foreground">
          Create and manage feasibility questionnaires to assess site eligibility
        </p>
      </div>

      {/* Stats */}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Total Forms</p>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{stats.totalForms}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Active</p>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{stats.active}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Completed</p>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{stats.completed}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Drafts</p>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{stats.drafts}</p>
        </div>
      </div>

      {/* Forms table */}
      <div className="rounded-lg border border-border">
        {formsError ? (
          <div className="px-4 pt-4 text-sm text-red-600">{formsError}</div>
        ) : null}
        <Table
          id="site-feasibility-forms-table"
          columns={columns as any}
          isBasicTable={true}
          data={forms as any}
          loading={loading}
          filters={[]}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onResetFilters={() => {}}
          onRemoveFilter={() => {}}
          searchPlaceholder="Search forms..."
          onSearch={() => {}}
          isColumnVisibilityEnabled={true}
        />
      </div>
    </div>
  );
}
