"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  EyeOutlined,
  InfoCircleOutlined,
  SettingOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ChipItems from "@/components/SharedComponent/ChipItems";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import {
  getAdminOrgsList,
  OrganizationWithLayersResponse,
  AdminOrgLayersListResponse,
} from "@/app/api/kitsa-admin/layer";

// Layer Details Modal Component (for individual layer details)
interface LayerDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  layer: any;
  organizationName: string;
}

const LayerDetailsModal: React.FC<LayerDetailsModalProps> = ({
  isOpen,
  onClose,
  layer,
  organizationName,
}) => {
  if (!isOpen || !layer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <h3 className="text-lg font-semibold text-gray-900">Layer Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Organization Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Organization</h4>
            <p className="text-blue-800">{organizationName}</p>
          </div>

          {/* Layer Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layer ID
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">{layer.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layer Name
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {layer.name || "N/A"}
              </p>
            </div>
          </div>

          {/* Layer Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  layer.is_active
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {layer.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Visibility
              </label>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  layer.is_public
                    ? "bg-blue-100 text-blue-800"
                    : "bg-orange-100 text-orange-800"
                }`}
              >
                {layer.is_public ? "Public" : "Private"}
              </span>
            </div>
          </div>

          {/* L1 Information */}
          {(layer.l1_name || layer.l1_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L1 Information</h4>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l1_name && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Name
                      </label>
                      <p className="text-blue-800">{layer.l1_name}</p>
                    </div>
                  )}
                  {layer.l1_id && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 ID
                      </label>
                      <p className="text-blue-800">{layer.l1_id}</p>
                    </div>
                  )}
                  {layer.l1_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Value
                      </label>
                      <p className="text-blue-800">{layer.l1_v_value}</p>
                    </div>
                  )}
                  {layer.l1_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Version Label
                      </label>
                      <p className="text-blue-800">{layer.l1_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* L2 Information */}
          {(layer.l2_name || layer.l2_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L2 Information</h4>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l2_name && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Name
                      </label>
                      <p className="text-green-800">{layer.l2_name}</p>
                    </div>
                  )}
                  {layer.l2_id && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 ID
                      </label>
                      <p className="text-green-800">{layer.l2_id}</p>
                    </div>
                  )}
                  {layer.l2_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Value
                      </label>
                      <p className="text-green-800">{layer.l2_v_value}</p>
                    </div>
                  )}
                  {layer.l2_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Version Label
                      </label>
                      <p className="text-green-800">{layer.l2_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* L3 Information */}
          {(layer.l3_name || layer.l3_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L3 Information</h4>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l3_name && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Name
                      </label>
                      <p className="text-purple-800">{layer.l3_name}</p>
                    </div>
                  )}
                  {layer.l3_id && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 ID
                      </label>
                      <p className="text-purple-800">{layer.l3_id}</p>
                    </div>
                  )}
                  {layer.l3_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Value
                      </label>
                      <p className="text-purple-800">{layer.l3_v_value}</p>
                    </div>
                  )}
                  {layer.l3_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Version Label
                      </label>
                      <p className="text-purple-800">{layer.l3_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Additional Properties */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Raw Layer Data</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(layer, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Organization Layers Modal Component (for all organization layers)
interface OrganizationLayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: OrganizationWithLayersResponse | null;
}

const OrganizationLayersModal: React.FC<OrganizationLayersModalProps> = ({
  isOpen,
  onClose,
  organization,
}) => {
  if (!isOpen || !organization) return null;

  const renderLayerCard = (layer: any, index: number) => (
    <div
      key={layer.id}
      className="border border-gray-200 rounded-lg p-4 space-y-3"
    >
      {/* Layer Header */}
      <div className="flex items-start justify-between">
        <div>
          <h5 className="font-medium text-gray-900">{layer.name}</h5>
          <p className="text-sm text-gray-500">
            ID: {layer.id} • Layer ID: {layer.layer_id}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              layer.is_active
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {layer.is_active ? "Active" : "Inactive"}
          </span>
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              layer.is_public
                ? "bg-blue-100 text-blue-800"
                : "bg-orange-100 text-orange-800"
            }`}
          >
            {layer.is_public ? "Public" : "Private"}
          </span>
        </div>
      </div>

      {/* Layer Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* L1 Information */}
        {layer.l1_name && (
          <div className="bg-blue-50 p-3 rounded">
            <h6 className="font-medium text-blue-900 text-sm mb-2">
              L1 - {layer.l1_name}
            </h6>
            <p className="text-xs text-blue-700">ID: {layer.l1_id}</p>
            <p className="text-xs text-blue-700">Value: {layer.l1_v_value}</p>
            <p className="text-sm text-blue-800 font-medium mt-1">
              {layer.l1_v_label}
            </p>
          </div>
        )}

        {/* L2 Information */}
        {layer.l2_name && (
          <div className="bg-green-50 p-3 rounded">
            <h6 className="font-medium text-green-900 text-sm mb-2">
              L2 - {layer.l2_name}
            </h6>
            <p className="text-xs text-green-700">ID: {layer.l2_id}</p>
            <p className="text-xs text-green-700">Value: {layer.l2_v_value}</p>
            <p className="text-sm text-green-800 font-medium mt-1">
              {layer.l2_v_label}
            </p>
          </div>
        )}

        {/* L3 Information */}
        {layer.l3_name && (
          <div className="bg-purple-50 p-3 rounded">
            <h6 className="font-medium text-purple-900 text-sm mb-2">
              L3 - {layer.l3_name}
            </h6>
            <p className="text-xs text-purple-700">ID: {layer.l3_id}</p>
            <p className="text-xs text-purple-700">Value: {layer.l3_v_value}</p>
            <p className="text-sm text-purple-800 font-medium mt-1">
              {layer.l3_v_label}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Organization Layer Details
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {organization.org_name || `Organization ${organization.org_id}`} •{" "}
              {organization.layer_count} layers
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Organization Summary */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization Name
                </label>
                <p className="text-blue-800">
                  {organization.org_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization ID
                </label>
                <p className="text-blue-800">{organization.org_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Unique ID
                </label>
                <p className="text-blue-800">
                  {organization.org_uq_id || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Type
                </label>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    organization.org_type === "kitsa"
                      ? "bg-orange-100 text-orange-800"
                      : organization.org_type === "company"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {organization.org_type || "Unknown"}
                </span>
              </div>
            </div>
          </div>

          {/* Layers Section */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">
              Accessible Layers ({organization.layer_count})
            </h4>
            {organization.layers && organization.layers.length > 0 ? (
              <div className="space-y-4">
                {organization.layers.map((layer, index) =>
                  renderLayerCard(layer, index)
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No layers found for this organization.</p>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default function OrgCentricManagementPage() {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "org-centric-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "is_public",
      label: "Layer Type",
      chipLabel: "Layer Type",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Public Layers",
          value: "true",
        },
        {
          label: "Private Layers",
          value: "false",
        },
      ],
    },
    {
      key: "org_id",
      label: "Organization ID",
      chipLabel: "Org ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "layer_id",
      label: "Layer ID",
      chipLabel: "Layer ID",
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
        } catch {}
      }
    }
    return defaultFilters;
  });

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Modal states
  const [selectedOrganization, setSelectedOrganization] =
    useState<OrganizationWithLayersResponse | null>(null);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);

  const [selectedLayer, setSelectedLayer] = useState<any>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string>("");
  const [isLayerModalOpen, setIsLayerModalOpen] = useState(false);

  // Clear messages when user interacts with components
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const [data, setData] = useState<OrganizationWithLayersResponse[]>([]);

  // Handle organization details click (eye icon)
  const handleShowOrganizationDetails = (
    organization: OrganizationWithLayersResponse
  ) => {
    setSelectedOrganization(organization);
    setIsOrgModalOpen(true);
  };

  // Handle layer chip click (for individual layer details)
  const handleLayerChipClick = (
    item: string,
    index: number,
    layers: any[],
    orgName: string
  ) => {
    const layer = layers[index];
    if (layer) {
      setSelectedLayer(layer);
      setSelectedOrgName(orgName);
      setIsLayerModalOpen(true);
    }
  };

  // Close modals
  const closeOrgModal = () => {
    setIsOrgModalOpen(false);
    setSelectedOrganization(null);
  };

  const closeLayerModal = () => {
    setIsLayerModalOpen(false);
    setSelectedLayer(null);
    setSelectedOrgName("");
  };

  // Updated columns to match the organization data structure
  const columns = [
    {
      label: "Organization",
      accessor: "org_name",
      sortable: true,
      renderCell: (row: OrganizationWithLayersResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.org_name || `Organization ${row.org_id}`}
          </span>
          <span className="text-xs text-gray-500">ID: {row.org_id}</span>
          {row.org_uq_id && (
            <span className="text-xs text-gray-500">UUID: {row.org_uq_id}</span>
          )}
        </div>
      ),
    },
    {
      label: "Organization Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrganizationWithLayersResponse) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : row.org_type === "company"
              ? "bg-blue-100 text-blue-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {row.org_type || "Unknown"}
        </span>
      ),
    },
    {
      label: "Accessible Layers",
      accessor: "layer_count",
      sortable: true,
      renderCell: (row: OrganizationWithLayersResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.layer_count} {row.layer_count === 1 ? "Layer" : "Layers"}
          </span>
          {row.layers && row.layers.length > 0 && (
            <div className="mt-1">
              <ChipItems
                size="small"
                items={row.layers.map(
                  (layer) =>
                    `${layer.id} ${layer.name}${
                      layer.l1_v_label
                        ? ` (${layer.l1_name}:${layer.l1_v_label})`
                        : ""
                    }`
                )}
                onChipClick={(item, index) =>
                  handleLayerChipClick(
                    item,
                    index,
                    row.layers,
                    row.org_name || `Organization ${row.org_id}`
                  )
                }
              />
            </div>
          )}
          {row.layer_count === 0 && (
            <span className="text-xs text-gray-500 mt-1">
              No layers accessible
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: OrganizationWithLayersResponse) => (
        <ActionCell
          buttons={[
            {
              disabled: false,
              onClick: () => handleShowOrganizationDetails(row),
              ariaLabel: "view-org-details",
              icon: <EyeOutlined className="text-blue-500" />,
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  // Use refs to track the previous values to prevent unnecessary API calls
  const prevPaginationRef = useRef({ page: 1, pageSize: 25 });
  const isInitialLoadRef = useRef(true);

  // Single useEffect to handle both initial load and pagination changes
  useEffect(() => {
    const currentPage = pagination.page;
    const currentPageSize = pagination.pageSize;
    const prevPage = prevPaginationRef.current.page;
    const prevPageSize = prevPaginationRef.current.pageSize;

    // Check if this is initial load or if page/pageSize actually changed
    const shouldFetch =
      isInitialLoadRef.current ||
      currentPage !== prevPage ||
      currentPageSize !== prevPageSize;

    if (shouldFetch) {
      fetchOrgCentricData(false);

      // Update the ref with current values
      prevPaginationRef.current = {
        page: currentPage,
        pageSize: currentPageSize,
      };

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, filters]);

  const fetchOrgCentricData = async (isReset: boolean) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages when fetching data

    try {
      // Helper function to extract filter values properly
      const getFilterValue = (key: string, defaultValue: any = "") => {
        const filter = filters.find((f) => f.key === key);
        if (!filter) return defaultValue;

        // Handle select filters - return the selected value
        if (filter.type === "select") {
          return filter.value || defaultValue;
        }

        // Handle text filters - return string value
        return filter.value || defaultValue;
      };

      const payload = isReset
        ? {
            is_public: undefined,
            org_id: undefined,
            layer_id: undefined,
          }
        : {
            is_public:
              getFilterValue("is_public") === "true"
                ? true
                : getFilterValue("is_public") === "false"
                ? false
                : undefined,
            org_id: getFilterValue("org_id")
              ? parseInt(getFilterValue("org_id"))
              : undefined,
            layer_id: getFilterValue("layer_id", undefined),
          };

      // Remove undefined values from payload
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([_, value]) => value !== undefined && value !== ""
        )
      );

      // Ensure all required parameters are valid
      const apiParams = {
        page: Math.max(0, pagination.page - 1 || 0),
        limit: Math.max(1, pagination.pageSize || 25),
        sort_by: "name",
        sort_dir: "asc",
        ...cleanPayload,
      };

      console.log("Fetching organizations with params:", apiParams);
      const responseData: AdminOrgLayersListResponse = await getAdminOrgsList(
        apiParams
      );

      // Set the organizations data from the response
      const orgsData: OrganizationWithLayersResponse[] =
        responseData?.orgs || [];
      setData(orgsData);

      // Update pagination
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || orgsData.length,
      }));

      if (orgsData.length === 0) {
        setMessage("No organizations found matching the current filters.");
        setMessageType("info");
      }
    } catch (err: any) {
      console.error("Error fetching organizations:", err);

      let errorMessage =
        err.message || "Failed to load organizations. Please try again.";

      // Handle specific error cases
      if (errorMessage.includes("permission") || errorMessage.includes("403")) {
        errorMessage =
          "You don't have permission to view organization data. Admin access required.";
      } else if (
        errorMessage.includes("network") ||
        errorMessage.includes("fetch")
      ) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    clearMessage(); // Clear messages when filters change
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    clearMessage(); // Clear messages when applying filters
    // Reset to page 1 when applying filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrgCentricData(false);
  };

  const handleResetFilters = async () => {
    clearMessage(); // Clear messages when resetting filters
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    // Reset to page 1 when resetting filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrgCentricData(true);
  };

  const handleRemoveFilter = (key: string) => {
    clearMessage(); // Clear messages when removing filters
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value: f.type === "select" ? "" : "",
            }
          : f
      )
    );
  };

  // Handle search changes
  const handleSearch = (searchValue: string) => {
    clearMessage(); // Clear messages when searching
    setSearch(searchValue);
    // Note: The backend doesn't have a search parameter, so this would need to be implemented
    // as a client-side filter or the backend API would need to be extended
  };

  return (
    <div className="flex-1 min-h-0">
      {" "}
      {/* min-h-0 prevents flex overflow */}
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
          Organization Centric Management
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Browse and manage organizations in the system. View which layers each
          organization has access to.
        </p>
      </div>
      {/* Display message */}
      {message && messageType && (
        <InlineMessage
          type={messageType}
          message={message}
          onClose={clearMessage}
        />
      )}
      <div className="flex-1 min-h-0">
        <Table
          id={"management-orgs-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={handleSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          searchPlaceholder="Search organizations..."
        />
      </div>
      {/* Organization Layers Modal (Eye icon click) */}
      <OrganizationLayersModal
        isOpen={isOrgModalOpen}
        onClose={closeOrgModal}
        organization={selectedOrganization}
      />
      {/* Layer Details Modal (Chip click) */}
      <LayerDetailsModal
        isOpen={isLayerModalOpen}
        onClose={closeLayerModal}
        layer={selectedLayer}
        organizationName={selectedOrgName}
      />
    </div>
  );
}
