// Updated OrganizationManagementPage.tsx - Complete with inline message handling
"use client";
import React, { useEffect, useState, useRef } from "react";
import { EditOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import EditOrganizationModal from "./EditOrgModal";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import {
  updateOrgInfo,
  updateOrgContact,
  updateOrgLocation,
  uploadOrgProfilePhoto,
  deleteOrgProfilePhoto,
} from "@/app/api/manage-orgs";
import { getOrgInfo } from "@/app/api/org";

import ProfileImage from "@/components/ui/ProfileImage";

export default function OrganizationManagementSection({
  activeOrganization,
  setPageNotification,
}: {
  activeOrganization: any;
  setPageNotification: React.Dispatch<
    React.SetStateAction<{
      type: "success" | "error" | "info";
      text: string;
    } | null>
  >;
}) {
  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] =
    useState<OrganizationData | null>(null);

  const handleEditOrganization = (orgId: number) => {
    const organization = data.find((org) => org.id === orgId);
    if (organization) {
      setSelectedOrganization(organization);
      setIsEditModalOpen(true);
    }
  };

  const handleSaveOrganization = async (formData: OrganizationFormData) => {
    try {
      if (!selectedOrganization?.id) {
        throw new Error("Organization ID is required");
      }

      const orgId = selectedOrganization.id;

      // Handle photo operations first (upload or delete)
      if (formData.shouldDeletePhoto) {
        try {
          await deleteOrgProfilePhoto(orgId);
        } catch (error: any) {
          setPageNotification({
            type: "error",
            text: error?.message || "Failed to delete profile photo",
          });
          throw error;
        }
      } else if (formData.croppedPhotoBlob) {
        try {
          await uploadOrgProfilePhoto({
            org_id: orgId,
            photo: formData.croppedPhotoBlob,
          });
        } catch (error: any) {
          setPageNotification({
            type: "error",
            text: error?.message || "Failed to upload profile photo",
          });
          throw error;
        }
      }

      // Update organization info (name, description)
      const infoPromise = updateOrgInfo({
        org_id: orgId,
        name: formData.name,
        description: formData.description || undefined,
      });

      // Update organization contact (website_url, phone, email)
      const contactPromise = updateOrgContact({
        org_id: orgId,
        website_url: formData.website || undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
      });

      // Update organization location (address fields)
      const locationPromise = updateOrgLocation({
        org_id: orgId,
        address1: formData.address1 || undefined,
        address2: formData.address2 || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        postal_code: formData.postal_code || undefined,
        country: formData.country || undefined,
      });

      // Execute all updates in parallel
      await Promise.all([infoPromise, contactPromise, locationPromise]);

      setPageNotification({
        type: "success",
        text: "Organization updated successfully!",
      });

      setIsEditModalOpen(false);

      // Refresh the data
      if (activeOrganization?.id) {
        await fetchOrganizationData(Number(activeOrganization.id));
      }
    } catch (error: any) {
      setPageNotification({
        type: "error",
        text: error?.message || "Failed to update organization",
      });
      throw error;
    }
  };

  const [data, setData] = useState<OrganizationData[]>([]);

  // Helper function to determine if editing should be disabled for an org
  const isEditingDisabled = (row: OrganizationData) => {
    if (!activeOrganization?.id) return true;

    if (activeOrganization.org_uq_id === "kitsa") {
      return !["admin", "superadmin"].includes(activeOrganization.role);
    } else {
      // For other organizations, user can only edit within their own organization
      // and only if they are admin or superadmin
      return (
        row.org_uq_id !== activeOrganization.org_uq_id ||
        !["admin", "superadmin"].includes(activeOrganization.role)
      );
    }
  };

  // Updated columns to match the organization data structure
  const columns = [
    {
      label: "",
      accessor: "logo_url",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const initial = (row?.name || "").trim().charAt(0).toUpperCase() || "";
        const hasThumb = Boolean((row as any)?.logo_url);
        if (hasThumb) {
          return (
            <ProfileImage
              src={(row as any)?.logo_url}
              fallbackSrc="/images/profile.png"
              alt={initial}
              className="w-10 h-10 rounded-full object-cover border"
            />
          );
        }
        return (
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm border">
            {initial}
          </div>
        );
      },
    },
    {
      label: "Organization Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrganizationData) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : row.org_type === "company"
              ? "bg-blue-100 text-blue-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {row.org_type}
        </span>
      ),
    },
    {
      label: "Website",
      accessor: "website",
      sortable: true,
      renderCell: (row: OrganizationData) =>
        row.website ? (
          <a
            href={
              row.website.startsWith("http")
                ? row.website
                : `https://${row.website}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.website}
          </a>
        ) : (
          <span className="text-gray-400">No website</span>
        ),
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.email ? (
          <a
            href={`mailto:${row.contact.email}`}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.contact.email}
          </a>
        ) : (
          <span className="text-gray-400">No email</span>
        ),
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.phone ? (
          <span>{row.contact.phone}</span>
        ) : (
          <span className="text-gray-400">No phone</span>
        ),
    },
    {
      label: "Location",
      accessor: "address",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const { address1, address2, city, state, country, postal_code } =
          row.address || {};
        const location = [address1, address2, city, state, country, postal_code]
          .filter(Boolean)
          .join(", ");
        return location || <span className="text-gray-400">No location</span>;
      },
    },
    {
      label: "Description",
      accessor: "description",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.description ? (
          <span className="text-sm" title={row.description}>
            {row.description.length > 50
              ? `${row.description.substring(0, 50)}...`
              : row.description}
          </span>
        ) : (
          <span className="text-gray-400">No description</span>
        ),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: OrganizationData) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditOrganization(row.id),
              ariaLabel: "edit-organization",
              disabled: isEditingDisabled(row),
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);

  // Use refs to track the previous values to prevent unnecessary API calls
  const isInitialLoadRef = useRef(true);

  // Single useEffect to handle both initial load and pagination changes
  useEffect(() => {
    // Check if this is initial load or if page/pageSize actually changed
    const shouldFetch = isInitialLoadRef.current;

    if (shouldFetch) {
      if (activeOrganization?.id) {
        // Fetch organization data only if org_id is available
        fetchOrganizationData(Number(activeOrganization?.id));
      }

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, []);

  const fetchOrganizationData = async (orgId: number) => {
    setLoading(true);
    try {
      const responseData = await getOrgInfo({ org_id: orgId });

      if (responseData?.status === "success" && responseData?.data) {
        const orgData = responseData.data;
        // Map the response to match OrganizationData structure
        const mappedOrg: OrganizationData = {
          id: orgData.id,
          org_uq_id: orgData.org_uq_id,
          profile_id: orgData.profile_id || "",
          name: orgData.name,
          org_type: orgData.org_type,
          description: orgData.description || null,
          website: orgData.website || null,
          logo_url: orgData.logo_url || null,
          address: orgData.address || {
            address1: null,
            address2: null,
            city: null,
            state: null,
            postal_code: null,
            country: null,
          },
          contact: {
            phone: orgData.phone || null,
            email: orgData.email || null,
          },
        };
        setData([mappedOrg]);
      }
    } catch (err: any) {
      console.error("Error fetching organizations:", err);
      setPageNotification({
        type: "error",
        text: err?.message || "Failed to fetch organizations",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <div>
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg font-medium text-[#262626]">
            Organization Settings
          </h2>
        </div>

        <div className="flex-1 min-h-0">
          <Table
            id={"organization-management-table"}
            columns={columns}
            data={data}
            loading={loading}
            filters={[]}
            onFilterChange={() => {}}
            onApplyFilters={() => {}}
            onResetFilters={() => {}}
            onRemoveFilter={() => {}}
            isBasicTable={true}
          />
        </div>
      </div>

      {/* Edit Modal */}
      <EditOrganizationModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        organization={selectedOrganization}
        onSave={handleSaveOrganization}
      />
    </div>
  );
}
