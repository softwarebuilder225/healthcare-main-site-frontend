"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import {
  PlusOutlined,
  EyeOutlined,
  CopyOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { getSiteSelectionDetail } from "@/app/api/site-selection";
import type { BuiltItem } from "@/types/form-builder";
import { FormPreviewModal } from "./form-builder/FormPreviewModal";

type FeasibilityFormStatus = "active" | "completed" | "draft";

type FeasibilityForm = {
  id: number;
  name: string;
  description?: string;
  createdAt: string; // ISO date
  questionCount: number;
  sentToSites: number;
  responsesCount: number;
  responsesTotal: number;
  status: FeasibilityFormStatus;
  steps?: Array<{ id: string; heading: string; subheading: string; items: BuiltItem[] }>;
  builtItems: BuiltItem[];
};

const initialForms: FeasibilityForm[] = [
  {
    id: 1,
    name: "Single Step Feasibility Form",
    description: "Mock: single workflow step",
    createdAt: "2024-01-15",
    questionCount: 4,
    sentToSites: 12,
    responsesCount: 8,
    responsesTotal: 12,
    status: "active",
    steps: [
      {
        id: "step-1",
        heading: "Site Overview",
        subheading: "Basic site and investigator information",
        items: [
          {
            id: "s1-1",
            key: "site_name",
            type: "text_field",
            title: "Text Field",
            label: "Site Name",
            placeholder: "Enter site name",
            description: "Official name of the clinical trial site",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s1-2",
            key: "principal_investigator_name",
            type: "text_field",
            title: "Text Field",
            label: "Principal Investigator",
            placeholder: "Enter PI name",
            description: "Name of the lead investigator",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s1-3",
            key: "anticipated_start_date",
            type: "date_picker",
            title: "Date Picker",
            label: "Anticipated Start Date",
            placeholder: "MM/DD/YYYY",
            description: "When can you begin enrolling patients?",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s1-4",
            key: "additional_comments",
            type: "notes",
            title: "Notes",
            label: "Additional Comments",
            placeholder: "Enter any additional information",
            description: "Please share any relevant details about your site's capabilities",
            required: false,
            colSpan: 12,
            items: [],
          },
        ],
      },
    ],
    builtItems: [
      {
        id: "s1-1",
        key: "site_name",
        type: "text_field",
        title: "Text Field",
        label: "Site Name",
        placeholder: "Enter site name",
        description: "Official name of the clinical trial site",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s1-2",
        key: "principal_investigator_name",
        type: "text_field",
        title: "Text Field",
        label: "Principal Investigator",
        placeholder: "Enter PI name",
        description: "Name of the lead investigator",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s1-3",
        key: "anticipated_start_date",
        type: "date_picker",
        title: "Date Picker",
        label: "Anticipated Start Date",
        placeholder: "MM/DD/YYYY",
        description: "When can you begin enrolling patients?",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s1-4",
        key: "additional_comments",
        type: "notes",
        title: "Notes",
        label: "Additional Comments",
        placeholder: "Enter any additional information",
        description: "Please share any relevant details about your site's capabilities",
        required: false,
        colSpan: 12,
        items: [],
      },
    ],
  },
  {
    id: 2,
    name: "Two Step Feasibility Form",
    description: "Mock: two workflow steps",
    createdAt: "2024-01-10",
    questionCount: 5,
    sentToSites: 8,
    responsesCount: 8,
    responsesTotal: 8,
    status: "completed",
    steps: [
      {
        id: "step-1",
        heading: "Facility Details",
        subheading: "Tell us about your facility",
        items: [
          {
            id: "s2-1",
            key: "facility_name",
            type: "text_field",
            title: "Text Field",
            label: "Facility Name",
            placeholder: "Enter facility name",
            description: "Name of the facility",
            required: true,
            colSpan: 4,
            items: [],
          },
          {
            id: "s2-2",
            key: "facility_type",
            type: "dropdown",
            title: "Dropdown",
            label: "Facility Type",
            placeholder: "",
            description: "Select your facility type",
            required: true,
            colSpan: 4,
            items: [
              "Academic Medical Center",
              "Community Hospital",
              "Private Practice",
              "Research Institute",
            ],
          },
          {
            id: "s2-3",
            key: "number_of_cardiologists",
            type: "text_field",
            title: "Text Field",
            label: "Number of Cardiologists",
            placeholder: "Enter number",
            description: "Total cardiologists on staff",
            required: true,
            colSpan: 4,
            items: [],
          },
        ],
      },
      {
        id: "step-2",
        heading: "Compliance",
        subheading: "Documentation and certification",
        items: [
          {
            id: "s2-4",
            key: "gcp_certified",
            type: "checkbox",
            title: "Checkbox",
            label: "GCP Certified",
            placeholder: "I confirm the site is GCP certified",
            description: "Check if your site has Good Clinical Practice certification",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s2-5",
            key: "pi_cv_upload",
            type: "upload",
            title: "Upload",
            label: "PI CV Upload",
            placeholder: "",
            description: "Upload the PI's curriculum vitae",
            required: true,
            colSpan: 6,
            items: [],
          },
        ],
      },
    ],
    builtItems: [
      {
        id: "s2-1",
        key: "facility_name",
        type: "text_field",
        title: "Text Field",
        label: "Facility Name",
        placeholder: "Enter facility name",
        description: "Name of the facility",
        required: true,
        colSpan: 4,
        items: [],
      },
      {
        id: "s2-2",
        key: "facility_type",
        type: "dropdown",
        title: "Dropdown",
        label: "Facility Type",
        placeholder: "",
        description: "Select your facility type",
        required: true,
        colSpan: 4,
        items: ["Academic Medical Center", "Community Hospital", "Private Practice", "Research Institute"],
      },
      {
        id: "s2-3",
        key: "number_of_cardiologists",
        type: "text_field",
        title: "Text Field",
        label: "Number of Cardiologists",
        placeholder: "Enter number",
        description: "Total cardiologists on staff",
        required: true,
        colSpan: 4,
        items: [],
      },
      {
        id: "s2-4",
        key: "gcp_certified",
        type: "checkbox",
        title: "Checkbox",
        label: "GCP Certified",
        placeholder: "I confirm the site is GCP certified",
        description: "Check if your site has Good Clinical Practice certification",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s2-5",
        key: "pi_cv_upload",
        type: "upload",
        title: "Upload",
        label: "PI CV Upload",
        placeholder: "",
        description: "Upload the PI's curriculum vitae",
        required: true,
        colSpan: 6,
        items: [],
      },
    ],
  },
  {
    id: 3,
    name: "Three Step Feasibility Form",
    description: "Mock: three workflow steps",
    createdAt: "2024-01-05",
    questionCount: 6,
    sentToSites: 5,
    responsesCount: 2,
    responsesTotal: 5,
    status: "draft",
    steps: [
      {
        id: "step-1",
        heading: "Site Contact",
        subheading: "Who should we contact?",
        items: [
          {
            id: "s3-1",
            key: "site_contact_name",
            type: "text_field",
            title: "Text Field",
            label: "Site Contact Name",
            placeholder: "Enter name",
            description: "Primary contact for this study",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s3-2",
            key: "preferred_contact_time",
            type: "time",
            title: "Time",
            label: "Preferred Contact Time",
            placeholder: "hh:mm aa",
            description: "Best time to reach you",
            required: false,
            colSpan: 6,
            items: [],
          },
        ],
      },
      {
        id: "step-2",
        heading: "Patient Population",
        subheading: "Your diabetes patient volumes",
        items: [
          {
            id: "s3-3",
            key: "diabetes_focus_type",
            type: "radio",
            title: "Radio",
            label: "Type of Diabetes Focus",
            placeholder: "",
            description: "Primary diabetes type treated at your site",
            required: true,
            colSpan: 6,
            items: ["Type 1 Diabetes", "Type 2 Diabetes", "Gestational Diabetes", "All Types"],
          },
          {
            id: "s3-4",
            key: "diabetic_patients_monthly",
            type: "text_field",
            title: "Text Field",
            label: "Diabetic Patients per Month",
            placeholder: "Enter number",
            description: "Average number of diabetic patients seen monthly",
            required: true,
            colSpan: 6,
            items: [],
          },
        ],
      },
      {
        id: "step-3",
        heading: "Readiness",
        subheading: "Operational readiness for participation",
        items: [
          {
            id: "s3-5",
            key: "irb_approved",
            type: "toggle",
            title: "Toggle",
            label: "IRB Approved",
            placeholder: "",
            description: "Has the study been approved by your IRB?",
            required: true,
            colSpan: 6,
            items: [],
          },
          {
            id: "s3-6",
            key: "available_equipment",
            type: "checklist",
            title: "Checklist",
            label: "Available Equipment",
            placeholder: "",
            description: "Check all available equipment at your site",
            required: true,
            colSpan: 6,
            items: ["CT Scanner", "MRI", "PET Scanner", "Laboratory", "Infusion Center"],
          },
        ],
      },
    ],
    builtItems: [
      {
        id: "s3-1",
        key: "site_contact_name",
        type: "text_field",
        title: "Text Field",
        label: "Site Contact Name",
        placeholder: "Enter name",
        description: "Primary contact for this study",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s3-3",
        key: "diabetes_focus_type",
        type: "radio",
        title: "Radio",
        label: "Type of Diabetes Focus",
        placeholder: "",
        description: "Primary diabetes type treated at your site",
        required: true,
        colSpan: 6,
        items: ["Type 1 Diabetes", "Type 2 Diabetes", "Gestational Diabetes", "All Types"],
      },
      {
        id: "s3-4",
        key: "diabetic_patients_monthly",
        type: "text_field",
        title: "Text Field",
        label: "Diabetic Patients per Month",
        placeholder: "Enter number",
        description: "Average number of diabetic patients seen monthly",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s3-2",
        key: "preferred_contact_time",
        type: "time",
        title: "Time",
        label: "Preferred Contact Time",
        placeholder: "hh:mm aa",
        description: "Best time to reach you",
        required: false,
        colSpan: 6,
        items: [],
      },
      {
        id: "s3-5",
        key: "irb_approved",
        type: "toggle",
        title: "Toggle",
        label: "IRB Approved",
        placeholder: "",
        description: "Has the study been approved by your IRB?",
        required: true,
        colSpan: 6,
        items: [],
      },
      {
        id: "s3-6",
        key: "available_equipment",
        type: "checklist",
        title: "Checklist",
        label: "Available Equipment",
        placeholder: "",
        description: "Check all available equipment at your site",
        required: true,
        colSpan: 6,
        items: ["CT Scanner", "MRI", "PET Scanner", "Laboratory", "Infusion Center"],
      },
    ],
  },
];


export default function SiteFeasibilityForms() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;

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
            onClick={() => router.push(`/site-selection/${siteSelectionId}/dashboard/site-feasibility-forms/form-builder`)}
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