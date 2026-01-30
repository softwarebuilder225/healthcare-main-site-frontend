"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import {
  PlusOutlined,
  EyeOutlined,
  CopyOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { addFeasibilityFormOrg, getSiteSelectionDetail } from "@/app/api/site-selection";
import { FormPreviewModal } from "./[form_uq_id]/form-builder/FormPreviewModal";

import {
  initialForms,
  type FeasibilityForm,
  type FeasibilityFormStatus,
} from "./initialForms";


export default function SiteFeasibilityForms() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newFormName, setNewFormName] = useState("");
  const [isCreatingForm, setIsCreatingForm] = useState(false);

  const [forms, setForms] = useState<FeasibilityForm[]>(initialForms);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<FeasibilityForm | null>(null);

  const stats = useMemo(() => {
    const totalForms = forms.length;
    const active = forms.filter((f) => f.status === "active").length;
    const totalResponses = forms.reduce((acc, f) => acc + f.responsesCount, 0);
    const drafts = forms.filter((f) => f.status === "draft").length;
    return { totalForms, active, totalResponses, drafts };
  }, [forms]);

  const handleDuplicate = (form: FeasibilityForm) => {
    const nextId = Math.max(...forms.map((f) => f.id)) + 1;
    setForms([
      {
        ...form,
        id: nextId,
        name: `${form.name} (Copy)`,
        status: "draft",
        responsesCount: 0,
        responsesTotal: 0,
      },
      ...forms,
    ]);
  };

  const handleDelete = (form: FeasibilityForm) => {
    setForms((prev) => prev.filter((f) => f.id !== form.id));
  };

  const handleViewForm = (form: FeasibilityForm) => {
    setSelectedForm(form);
    setIsPreviewOpen(true);
  };

  const columns = [
    {
      label: "Form Name",
      accessor: "name",
      sortable: true,
      renderCell: (row: FeasibilityForm, value: string) => (
        <button
          onClick={() => handleViewForm(row)}
          className="font-medium text-[#212121] hover:text-primary-600 hover:underline transition-colors text-left truncate"
        >
          {value}
        </button>
      ),
    },
    { label: "Created", accessor: "createdAt", sortable: true },
    {
      label: "Questions",
      accessor: "questionCount",
      sortable: true,
    },
    {
      label: "Sent To",
      accessor: "sentToSites",
      sortable: true,
      renderCell: (row: FeasibilityForm, value: number) => (
        <span className="text-sm">{value} sites</span>
      ),
    },
    {
      label: "Responses",
      accessor: "responsesCount",
      sortable: true,
      renderCell: (row: FeasibilityForm) => (
        <span className="text-sm">
          <span className="font-semibold">{row.responsesCount}</span>
          <span className="text-gray-500">/{row.responsesTotal}</span>
        </span>
      ),
    },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      renderCell: (row: FeasibilityForm) => {
        const styles: Record<FeasibilityFormStatus, string> = {
          active: "bg-blue-50 text-blue-600 border border-blue-200",
          completed: "bg-green-50 text-green-600 border border-green-200",
          draft: "bg-yellow-50 text-yellow-600 border border-yellow-200",
        };
        const labels: Record<FeasibilityFormStatus, string> = {
          active: "Active",
          completed: "Completed",
          draft: "Draft",
        };
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs ${styles[row.status]}`}
            data-no-expand
          >
            {labels[row.status]}
          </span>
        );
      },
    },
    {
      label: "Actions",
      accessor: "actions",
      renderCell: (row: FeasibilityForm) => (
        <ActionCell
          buttons={[
            {
              icon: <EyeOutlined className="text-gray-700" />,
              onClick: () => handleViewForm(row),
              ariaLabel: "view-form",
              title: "View",
            },
            {
              icon: <CopyOutlined className="text-gray-700" />,
              onClick: () => { },
              ariaLabel: "duplicate-form",
              title: "Duplicate",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDelete(row),
              ariaLabel: "delete-form",
              title: "Delete",
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
  const [siteSelectionDetails, setSiteSelectionDetails] = useState<any>(null);

  const closeCreateModal = () => {
    if (isCreatingForm) return;
    setIsCreateModalOpen(false);
    setNewFormName("");
  };

  const handleCreateForm = async () => {
    const title = newFormName.trim();
    if (!title) return;
    if (!siteSelectionId) return;

    setIsCreatingForm(true);
    try {
      const created = await addFeasibilityFormOrg({
        site_selection_id: parseInt(siteSelectionId),
        title,
      });

      if (!created?.form_uq_id) {
        throw new Error("Missing form_uq_id in response");
      }

      setIsCreateModalOpen(false);
      setNewFormName("");

      router.push(
        `/site-selection/${siteSelectionId}/dashboard/site-feasibility-forms/${created.form_uq_id}/form-builder`
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to create feasibility form");
    } finally {
      setIsCreatingForm(false);
    }
  };

  const fetchSiteSelectionDetails = async () => {
    try {
      const details = await getSiteSelectionDetail({
        site_selection_id: parseInt(siteSelectionId),
      });
      setSiteSelectionDetails(details);
    } catch (err: any) {
      console.log("Error fetching site selection details:", err?.message);
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchSiteSelectionDetails(),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: `${siteSelectionDetails?.trial_id || ""}`,
      to: `/site-selection/${siteSelectionId}/dashboard`,
    },
    {
      title: "Site Feasibility Forms",
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Breadcrumbs
        links={breadcrumbLinks}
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Form Name
          </label>
          <input
            type="text"
            value={newFormName}
            onChange={(e) => setNewFormName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
      <FormPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setSelectedForm(null);
        }}
        title={selectedForm?.name || ""}
        steps={
          selectedForm?.steps?.length
            ? selectedForm.steps
            : [
              {
                id: "step-1",
                heading: "Container Heading",
                subheading: "Container SubHeading",
                items: selectedForm?.builtItems || [],
              },
            ]
        }
      />
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Site Feasibility Forms
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Create and manage feasibility questionnaires to assess site eligibility
        </p>
      </div>

      {/* Top stats and create button */}
      <div className="grid grid-cols-12 gap-4 mb-6">
        <div className="col-span-12">
          <div className="grid grid-cols-4 gap-4 w-full">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalForms}</div>
              <div className="text-sm text-blue-600 font-medium">Total Forms</div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-indigo-600">{stats.active}</div>
              <div className="text-sm text-indigo-600 font-medium">Active</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalResponses}</div>
              <div className="text-sm text-green-600 font-medium">Total Responses</div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.drafts}</div>
              <div className="text-sm text-yellow-600 font-medium">Drafts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Forms table */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex justify-between items-center">
          <div className="flex-shrink-0">
            <h2 className="text font-medium text-gray-800">
              Your Forms
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Click on a form to edit or view responses
            </p>
          </div>
          <Button
            title="Create New Form"
            variant="secondary"
            size="default"
            startIcon={<PlusOutlined />}
            aria-label="create-form"
            onClick={() => setIsCreateModalOpen(true)}
          />
        </div>
        <div className="mt-4">
          <Table
            id="site-feasibility-forms-table"
            columns={columns as any}
            isBasicTable={true}
            data={forms as any}
            loading={loading}
            filters={[]}
            onFilterChange={() => { }}
            onApplyFilters={() => { }}
            onResetFilters={() => { }}
            onRemoveFilter={() => { }}
            searchPlaceholder="Search forms..."
            onSearch={() => { }}
            isColumnVisibilityEnabled={true}
          />
        </div>
      </div>
    </div>
  );
}