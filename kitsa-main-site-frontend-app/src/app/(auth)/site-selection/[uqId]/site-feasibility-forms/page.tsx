"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, EyeOutlined, UploadOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import FormDetailModal from "./FormDetailModal";

// Mock data - replace with actual API call when backend is ready
const MOCK_FORMS = [
  {
    id: 1,
    title: "Site Feasibility Assessment Form",
    version: "v1.0",
    uploadedAt: "2025-09-15T10:30:00Z",
    uploadedBy: "John Doe",
    fileUrl: "#",
  },
  {
    id: 2,
    title: "Patient Recruitment Feasibility",
    version: "v2.1",
    uploadedAt: "2025-09-20T14:45:00Z",
    uploadedBy: "Jane Smith",
    fileUrl: "#",
  },
  {
    id: 3,
    title: "Infrastructure Assessment Form",
    version: "v1.5",
    uploadedAt: "2025-09-25T09:15:00Z",
    uploadedBy: "Mike Johnson",
    fileUrl: "#",
  },
];

export default function SiteFeasibilityFormsPage() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;

  const FILTERS_STORAGE_KEY = "site-feasibility-forms-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "title",
      label: "Title",
      chipLabel: "Title",
      type: "text" as const,
      value: "",
    },
    {
      key: "version",
      label: "Version",
      chipLabel: "Version",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [forms, setForms] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: MOCK_FORMS.length,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });
  const [search, setSearch] = useState("");

  // Modal States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [formToDelete, setFormToDelete] = useState<any>(null);
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const columns = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      width: "40%",
    },
    {
      label: "Version",
      accessor: "version",
      sortable: true,
      width: "15%",
    },
    {
      label: "Uploaded Date",
      accessor: "uploadedAt",
      sortable: true,
      width: "20%",
      renderCell: (row: any, value: any) => {
        const date = new Date(value);
        return (
          <span className="text-sm text-gray-700">
            {date.toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        );
      },
    },
    {
      label: "Action",
      accessor: "action",
      width: "25%",
      renderCell: (row: any) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EyeOutlined className="text-green-500" />,
                onClick: () => handleViewForm(row),
                ariaLabel: "form-view",
              },
              {
                icon: <DeleteOutlined className="text-red-500" />,
                onClick: () => handleDeleteIconClick(row),
                ariaLabel: "form-delete",
              },
            ]}
          />
        );
      },
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await fetchForms();
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Handle filter, search, and pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchForms();
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const [trialId, setTrialId] = useState<string | null>(null);

  useEffect(() => {
      const trialId = localStorage.getItem(`site-feasibility-forms-trial-id-${siteSelectionId}`);
      setTrialId(trialId);
    }, [router]);

  const buildFilterParams = (isReset: boolean = false) => {
    const params: any = {
      site_selection_id: parseInt(siteSelectionId),
      page: pagination.page - 1, // Backend expects 0-based pagination
      limit: pagination.pageSize,
    };

    // If resetting, don't include filter values
    if (isReset) {
      return params;
    }

    filters.forEach((filter) => {
      if (filter.value) {
        if (Array.isArray(filter.value) && filter.value.length > 0) {
          // Handle array values (like multi-select filters)
          const values = filter.value.map((v: any) => v.value || v);
          params[filter.key] = values;
        } else if (typeof filter.value === 'string' && filter.value.trim()) {
          // Handle string values (like text inputs)
          params[filter.key] = filter.value.trim();
        } else if (filter.value && typeof filter.value === 'object' && 'value' in filter.value) {
          // Handle single select values
          params[filter.key] = [filter.value.value];
        }
      }
    });

    return params;
  };

  // TODO: Replace with actual API call when backend is ready
  const fetchForms = async (isReset: boolean = false) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Future API integration point:
      // const response = await getSiteFeasibilityForms(buildFilterParams(isReset));
      // setForms(response?.forms || []);
      // setPagination((p) => ({ ...p, total: response?.pagination?.total_items || 0 }));

      setForms(MOCK_FORMS);
      setPagination((p) => ({ ...p, total: MOCK_FORMS.length }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load feasibility forms");
    }
  };

  // TODO: Replace with actual API call when backend is ready
  const handleUploadForm = () => {
    // Future implementation:
    // - Open upload modal/dialog
    // - Handle file upload
    // - Call API to upload form
    // - Refresh the list

    console.log("Upload functionality will be implemented when backend API is ready");
  };

  const handleViewForm = (form: any) => {
    setSelectedForm(form);
    setShowDetailModal(true);
  };

  const handleDeleteIconClick = (form: any) => {
    setFormToDelete(form);
    setShowDeleteModal(true);
  };

  // TODO: Replace with actual API call when backend is ready
  const confirmDeleteForm = async () => {
    if (!formToDelete) return;

    setIsDeleting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Future API integration point:
      // await deleteSiteFeasibilityForm({
      //   site_selection_id: parseInt(siteSelectionId),
      //   form_id: formToDelete.id,
      // });

      // Refresh the data after deletion
      await fetchForms();

      console.log(`Successfully deleted "${formToDelete.title}".`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete form.");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setFormToDelete(null);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination(p => ({ ...p, page: 1 })); // Reset to first page
    setLoading(true);
    await fetchForms();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    // Reset filters to default values
    const resetFilters = defaultFilters.map((defaultFilter) => {
      const currentFilter = filters.find(f => f.key === defaultFilter.key);
      return {
        ...defaultFilter,
        options: currentFilter?.options || defaultFilter.options || [],
      };
    });

    setFilters(resetFilters);
    setSearch("");
    setPagination(p => ({ ...p, page: 1 })); // Reset to first page

    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(resetFilters));
    }

    setLoading(true);
    await fetchForms(true); // Pass isReset = true
    setLoading(false);
  };

  const handleRemoveFilter = async (key: string) => {
    const newFilters = filters.map((f) =>
      f.key === key
        ? {
          ...f,
          value:
            f.type === "checkbox" ||
              f.type === "select" ||
              f.type === "autocomplete"
              ? []
              : "",
        }
        : f
    );
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }

    // Auto-apply filter changes
    setLoading(true);
    await fetchForms(false); // Pass isReset = false
    setLoading(false);
  };

  const tableButtons = [
    {
      onClick: handleUploadForm,
      ariaLabel: "upload-form",
      title: "Upload Site Feasibility Form",
      variant: "primary" as const,
      icon: <UploadOutlined className="mr-2" />,
    },
  ];

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: trialId || '...',
      to: `/site-selection/${siteSelectionId}/dashboard`,
    },
    {
      title: "Site Feasibility Forms",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} heading="Site Feasibility Forms" />

        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Manage and view all site feasibility forms for this trial. Upload
            new forms or review existing assessments.
          </p>
        </div>

        <Table
          id={"site-feasibility-forms-table"}
          columns={columns}
          data={forms}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          buttons={tableButtons}
          searchPlaceholder="Search forms..."
        />
      </MainCard>

      {/* Form Detail Modal */}
      <FormDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedForm(null);
        }}
        form={selectedForm}
      />

      {/* Delete Form Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setFormToDelete(null);
        }}
        title="Confirm Form Deletion"
        description={
          formToDelete ? (
            <>
              Are you sure you want to delete{" "}
              <strong>"{formToDelete.title}"</strong> (
              {formToDelete.version})? This action cannot be undone.
            </>
          ) : (
            "Are you sure you want to delete this form? This action cannot be undone."
          )
        }
        loading={isDeleting}
        onConfirm={confirmDeleteForm}
        confirmText="Delete Form"
        cancelText="Cancel"
      />
    </div>
  );
}