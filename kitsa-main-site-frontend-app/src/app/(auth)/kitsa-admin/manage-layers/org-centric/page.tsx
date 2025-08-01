"use client";
import React, { useEffect, useState, useRef } from "react";
import { EyeOutlined, InfoCircleOutlined, SettingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { FilterField } from "@/types";
import { getAdminOrgsList, OrganizationWithLayersResponse, AdminOrgLayersListResponse } from "@/app/api/kitsa-admin/layer";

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
                } catch { }
            }
        }
        return defaultFilters;
    });

    // Message state
    const [message, setMessage] = useState<string>("");
    const [messageType, setMessageType] = useState<"success" | "error" | "info" | "">("");

    // Clear messages when user interacts with components
    const clearMessage = () => {
        if (message) {
            setMessage("");
            setMessageType("");
        }
    };

    const handleViewOrgDetails = (orgId: number, orgName: string) => {
        clearMessage();
        console.log("Viewing details for organization:", orgId, orgName);
        setMessage(`Viewing details for organization: ${orgName} (ID: ${orgId})`);
        setMessageType("info");

        // Clear info message after 2 seconds
        setTimeout(() => {
            clearMessage();
        }, 2000);
    };

    const handleManageOrgLayers = (orgId: number, orgName: string) => {
        clearMessage();
        // You can implement navigation to layer management for this org
        console.log("Managing layers for organization:", orgId, orgName);
        setMessage(`Managing layers for organization: ${orgName} (ID: ${orgId})`);
        setMessageType("info");

        // Clear info message after 2 seconds
        setTimeout(() => {
            clearMessage();
        }, 2000);
    };

    const [data, setData] = useState<OrganizationWithLayersResponse[]>([]);

    // Updated columns to match the organization data structure
    const columns = [
        {
            label: "Organization",
            accessor: "org_name",
            sortable: true,
            renderCell: (row: OrganizationWithLayersResponse) => (
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{row.org_name || `Organization ${row.org_id}`}</span>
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
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.org_type === "kitsa"
                        ? "bg-orange-100 text-orange-800"
                        : row.org_type === "company"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                    }`}>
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
                        {row.layer_count} {row.layer_count === 1 ? 'Layer' : 'Layers'}
                    </span>
                    {row.layers && row.layers.length > 0 && (
                        <div className="mt-1 space-y-1 max-h-32 overflow-y-auto">
                            {row.layers.slice(0, 4).map((layer, index) => (
                                <div key={layer.id} className="text-xs bg-gray-50 rounded px-2 py-1">
                                    <div className="font-medium text-gray-800">{layer.name}</div>
                                    <div className="text-gray-600">{layer.layer_id}</div>
                                    {/* Show layer configuration if available */}
                                    {(layer.l1_v_label || layer.l2_v_label) && (
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {layer.l1_v_label && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
                                                    {layer.l1_name}: {layer.l1_v_label}
                                                </span>
                                            )}
                                            {layer.l2_v_label && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                                                    {layer.l2_name}: {layer.l2_v_value}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs ${layer.is_public
                                                ? "bg-green-100 text-green-700"
                                                : "bg-blue-100 text-blue-700"
                                            }`}>
                                            {layer.is_public ? "Public" : "Private"}
                                        </span>
                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs ${layer.is_active
                                                ? "bg-green-100 text-green-700"
                                                : "bg-red-100 text-red-700"
                                            }`}>
                                            {layer.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {row.layers.length > 4 && (
                                <div className="text-xs text-gray-500 px-2 py-1">
                                    +{row.layers.length - 4} more layers...
                                </div>
                            )}
                        </div>
                    )}
                    {row.layer_count === 0 && (
                        <span className="text-xs text-gray-500 mt-1">No layers accessible</span>
                    )}
                </div>
            ),
        },
        {
            label: "Layer Summary",
            accessor: "layers",
            sortable: false,
            renderCell: (row: OrganizationWithLayersResponse) => {
                if (!row.layers || row.layers.length === 0) {
                    return <span className="text-gray-400">No layers</span>;
                }

                const publicLayers = row.layers.filter(layer => layer.is_public).length;
                const privateLayers = row.layers.filter(layer => !layer.is_public).length;
                const activeLayers = row.layers.filter(layer => layer.is_active).length;
                const inactiveLayers = row.layers.filter(layer => !layer.is_active).length;

                return (
                    <div className="text-sm space-y-1">
                        <div className="flex gap-2">
                            <span className="text-green-600">{publicLayers} Public</span>
                            <span className="text-blue-600">{privateLayers} Private</span>
                        </div>
                        <div className="flex gap-2">
                            <span className="text-green-600">{activeLayers} Active</span>
                            {inactiveLayers > 0 && (
                                <span className="text-red-600">{inactiveLayers} Inactive</span>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            label: "Actions",
            accessor: "action",
            renderCell: (row: OrganizationWithLayersResponse) => (
                <ActionCell
                    buttons={[
                        {
                            icon: <EyeOutlined className="text-blue-500" />,
                            onClick: () => handleViewOrgDetails(row.org_id, row.org_name || `Organization ${row.org_id}`),
                            ariaLabel: "view-org-details",
                            disabled: false,
                        },
                        {
                            icon: <SettingOutlined className="text-purple-500" />,
                            onClick: () => handleManageOrgLayers(row.org_id, row.org_name || `Organization ${row.org_id}`),
                            ariaLabel: "manage-org-layers",
                            disabled: false,
                        },
                        {
                            icon: <InfoCircleOutlined className="text-green-500" />,
                            onClick: () => {
                                const layerTypes = row.layers ? row.layers.map(l => l.name).join(', ') : 'None';
                                setMessage(`Organization: ${row.org_name || row.org_id} | Type: ${row.org_type || 'Unknown'} | Layers: ${row.layer_count} | Layer Types: ${layerTypes}`);
                                setMessageType("info");
                                setTimeout(clearMessage, 5000);
                            },
                            ariaLabel: "org-info",
                            disabled: false,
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
        const shouldFetch = isInitialLoadRef.current ||
            currentPage !== prevPage ||
            currentPageSize !== prevPageSize;

        if (shouldFetch) {
            fetchOrgCentricData(false);

            // Update the ref with current values
            prevPaginationRef.current = { page: currentPage, pageSize: currentPageSize };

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
                    is_public: getFilterValue("is_public") === "true" ? true : getFilterValue("is_public") === "false" ? false : undefined,
                    org_id: getFilterValue("org_id") ? parseInt(getFilterValue("org_id")) : undefined,
                    layer_id: getFilterValue("layer_id", undefined),
                };

            // Remove undefined values from payload
            const cleanPayload = Object.fromEntries(
                Object.entries(payload).filter(([_, value]) => value !== undefined && value !== "")
            );

            // Ensure all required parameters are valid
            const apiParams = {
                page: Math.max(0, (pagination.page - 1) || 0),
                limit: Math.max(1, pagination.pageSize || 25),
                sort_by: "name",
                sort_dir: "asc",
                ...cleanPayload,
            };

            console.log("Fetching organizations with params:", apiParams);
            const responseData: AdminOrgLayersListResponse = await getAdminOrgsList(apiParams);

            // Set the organizations data from the response
            const orgsData: OrganizationWithLayersResponse[] = responseData?.orgs || [];
            setData(orgsData);

            // Update pagination
            setPagination((p) => ({
                ...p,
                total: responseData?.pagination?.total_items || orgsData.length
            }));

            if (orgsData.length === 0) {
                setMessage("No organizations found matching the current filters.");
                setMessageType("info");
            }

        } catch (err: any) {
            console.error("Error fetching organizations:", err);

            let errorMessage = err.message || "Failed to load organizations. Please try again.";

            // Handle specific error cases
            if (errorMessage.includes("permission") || errorMessage.includes("403")) {
                errorMessage = "You don't have permission to view organization data. Admin access required.";
            } else if (errorMessage.includes("network") || errorMessage.includes("fetch")) {
                errorMessage = "Network error. Please check your connection and try again.";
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
        <div className="flex-1 min-h-0"> {/* min-h-0 prevents flex overflow */}
            <MainCard className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]" border={true}>
                <div className="mb-4 sm:mb-6 flex-shrink-0">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Organization Centric Management</h2>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        Browse and manage organizations in the system. View which layers each organization has access to.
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
            </MainCard>
        </div>
    );
}