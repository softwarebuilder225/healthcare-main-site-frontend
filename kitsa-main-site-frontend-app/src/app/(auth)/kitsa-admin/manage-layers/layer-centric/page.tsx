"use client";
import React, { useEffect, useState, useRef } from "react";
import { EyeOutlined, InfoCircleOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { FilterField } from "@/types";
import { getAdminLayersList, LayerWithOrgsResponse, AdminLayersListResponse } from "@/app/api/kitsa-admin/layer";

export default function LayerCentricManagementPage() {
    const activeOrganization = localStorage.getItem("active-org")
        ? JSON.parse(localStorage.getItem("active-org") || "{}")
        : null;

    const FILTERS_STORAGE_KEY = "layer-centric-management-table-filters";
    const defaultFilters: FilterField[] = [
        {
            key: "is_public",
            label: "Layer Type",
            chipLabel: "Type",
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

    const handleViewLayerDetails = (layerId: string) => {
        clearMessage();
        // You can implement a detail modal or navigation here
        console.log("Viewing details for layer:", layerId);
        setMessage(`Viewing details for layer: ${layerId}`);
        setMessageType("info");

        // Clear info message after 2 seconds
        setTimeout(() => {
            clearMessage();
        }, 2000);
    };

    const [data, setData] = useState<LayerWithOrgsResponse[]>([]);

    // Updated columns to match the layer data structure
    const columns = [
        {
            label: "Layer Name & Configuration",
            accessor: "name",
            sortable: true,
            renderCell: (row: LayerWithOrgsResponse) => (
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{row.name}</span>
                    <span className="text-xs text-gray-500 mb-1">{row.layer_id}</span>
                    {/* Show the specific configuration for this layer variant */}
                    <div className="text-xs space-y-1">
                        {row.l1_v_label && (
                            <div className="bg-blue-50 px-2 py-1 rounded">
                                <span className="font-medium text-blue-800">{row.l1_name}:</span>
                                <span className="text-blue-700 ml-1">{row.l1_v_label}</span>
                            </div>
                        )}
                        {row.l2_v_label && (
                            <div className="bg-green-50 px-2 py-1 rounded">
                                <span className="font-medium text-green-800">{row.l2_name}:</span>
                                <span className="text-green-700 ml-1">{row.l2_v_label}</span>
                            </div>
                        )}
                        {row.l3_v_label && (
                            <div className="bg-purple-50 px-2 py-1 rounded">
                                <span className="font-medium text-purple-800">{row.l3_name}:</span>
                                <span className="text-purple-700 ml-1">{row.l3_v_label}</span>
                            </div>
                        )}
                    </div>
                </div>
            ),
        },
        {
            label: "Status",
            accessor: "is_public",
            sortable: true,
            renderCell: (row: LayerWithOrgsResponse) => (
                <div className="flex flex-col gap-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.is_public
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                        {row.is_public ? "Public" : "Private"}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                        {row.is_active ? "Active" : "Inactive"}
                    </span>
                </div>
            ),
        },
        {
            label: "Layer Details",
            accessor: "id",
            sortable: true,
            renderCell: (row: LayerWithOrgsResponse) => (
                <div className="text-sm space-y-1">
                    <div><span className="font-medium">Internal ID:</span> {row.id}</div>
                    <div className="text-xs text-gray-600">
                        <span className="font-medium">Base Layer:</span> {row.layer_id}
                    </div>
                </div>
            ),
        },
        {
            label: "Organizations",
            accessor: "organization_count",
            sortable: true,
            renderCell: (row: LayerWithOrgsResponse) => (
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">
                        {row.organization_count} {row.organization_count === 1 ? 'Organization' : 'Organizations'}
                    </span>
                    {row.organizations.length > 0 && (
                        <div className="mt-1 space-y-1">
                            {row.organizations.slice(0, 3).map((org, index) => (
                                <div key={org.org_id} className="text-xs text-gray-600">
                                    <span className="font-medium">{org.org_name || `Org ${org.org_id}`}</span>
                                    {org.org_type && (
                                        <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${org.org_type === 'kitsa'
                                                ? 'bg-orange-100 text-orange-700'
                                                : 'bg-gray-100 text-gray-700'
                                            }`}>
                                            {org.org_type}
                                        </span>
                                    )}
                                </div>
                            ))}
                            {row.organizations.length > 3 && (
                                <div className="text-xs text-gray-500">
                                    +{row.organizations.length - 3} more...
                                </div>
                            )}
                        </div>
                    )}
                    {row.is_public && (
                        <span className="text-xs text-green-600 mt-1">
                            Available to all organizations
                        </span>
                    )}
                </div>
            ),
        },
        {
            label: "Actions",
            accessor: "action",
            renderCell: (row: LayerWithOrgsResponse) => (
                <ActionCell
                    buttons={[
                        {
                            icon: <EyeOutlined className="text-blue-500" />,
                            onClick: () => handleViewLayerDetails(row.layer_id),
                            ariaLabel: "view-layer-details",
                            disabled: false,
                        },
                        {
                            icon: <InfoCircleOutlined className="text-green-500" />,
                            onClick: () => {
                                const configInfo = [];
                                if (row.l1_v_label) configInfo.push(`${row.l1_name}: ${row.l1_v_label}`);
                                if (row.l2_v_label) configInfo.push(`${row.l2_name}: ${row.l2_v_label}`);
                                if (row.l3_v_label) configInfo.push(`${row.l3_name}: ${row.l3_v_label}`);

                                setMessage(`Layer: ${row.name} (ID: ${row.id}) | Config: ${configInfo.join(', ')} | Organizations: ${row.organization_count} | Type: ${row.is_public ? 'Public' : 'Private'}`);
                                setMessageType("info");
                                setTimeout(clearMessage, 5000);
                            },
                            ariaLabel: "layer-info",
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
            fetchLayerCentricData(false);

            // Update the ref with current values
            prevPaginationRef.current = { page: currentPage, pageSize: currentPageSize };

            // Mark initial load as complete
            if (isInitialLoadRef.current) {
                isInitialLoadRef.current = false;
            }
        }
    }, [pagination.page, pagination.pageSize, filters]);

    const fetchLayerCentricData = async (isReset: boolean) => {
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

            console.log("Fetching layers with params:", apiParams);
            const responseData: AdminLayersListResponse = await getAdminLayersList(apiParams);

            // Set the layers data from the response
            const layersData: LayerWithOrgsResponse[] = responseData?.layers || [];
            setData(layersData);

            // Update pagination
            setPagination((p) => ({
                ...p,
                total: responseData?.pagination?.total_items || layersData.length
            }));

            if (layersData.length === 0) {
                setMessage("No layers found matching the current filters.");
                setMessageType("info");
            }

        } catch (err: any) {
            console.error("Error fetching layers:", err);

            let errorMessage = err.message || "Failed to load layers. Please try again.";

            // Handle specific error cases
            if (errorMessage.includes("permission") || errorMessage.includes("403")) {
                errorMessage = "You don't have permission to view layer data. Admin access required.";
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
        await fetchLayerCentricData(false);
    };

    const handleResetFilters = async () => {
        clearMessage(); // Clear messages when resetting filters
        setFilters(defaultFilters);
        if (typeof window !== "undefined") {
            localStorage.removeItem(FILTERS_STORAGE_KEY);
        }
        // Reset to page 1 when resetting filters
        setPagination((p) => ({ ...p, page: 1 }));
        await fetchLayerCentricData(true);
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
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Layer Centric Management</h2>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        Browse and manage layers in the system. View which organizations have access to each layer.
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
                        id={"management-layers-table"}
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
                        searchPlaceholder="Search layers..."
                    />
                </div>
            </MainCard>
        </div>
    );
}