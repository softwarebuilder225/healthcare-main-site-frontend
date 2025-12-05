"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getSiteDetailTeamMembers } from "@/app/api/site/detail";
import {
  createSiteTeamMember,
  updateSiteTeamMember,
  deleteSiteTeamMember,
} from "@/app/api/manage-sites";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { LoadingOutlined } from "@ant-design/icons";

import AddTeamMemberModal from "@/components/ui/manage/site/AddTeamMemberModal";
import EditTeamMemberModal from "@/components/ui/manage/site/EditTeamMemberModal";
import ViewTeamMemberModal from "@/components/ui/manage/site/ViewTeamMemberModal";

import { FilterField } from "@/types";

export default function PrivatePage() {
  const { profileId } = useParams();

  const FILTERS_STORAGE_KEY = "site-detail-team-members-table-filters";
  const defaultFilters: FilterField[] = [];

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

  // Team members state
  const [data, setData] = useState<any[]>([]);
  const [teamMembersLoading, setTeamMembersLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [isDeleteTeamMemberModalOpen, setIsDeleteTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToDelete, setTeamMemberToDelete] = useState<any>(null);
  const [isAddTeamMemberModalOpen, setIsAddTeamMemberModalOpen] =
    useState(false);
  const [isEditTeamMemberModalOpen, setIsEditTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToEdit, setTeamMemberToEdit] = useState<any>(null);
  const [isViewTeamMemberModalOpen, setIsViewTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToView, setTeamMemberToView] = useState<any>(null);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  useEffect(() => {
    const initializeData = async () => {
      try {
        await fetchSiteTeamMembers(false);
      } catch (error) {
        console.log("Error initializing data: " + error);
      }
    };
    initializeData();
  }, [profileId]);

  const fetchSiteTeamMembers = async (isReset: boolean) => {
    try {
      setTeamMembersLoading(true);
      const responseData = await getSiteDetailTeamMembers({
        profile_id: String(profileId),
      });
      const { data } = responseData;
      setData(data?.members || []);
      setPagination((p) => ({
        ...p,
        total: data?.total_members || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch site team members.");
    } finally {
      setTeamMembersLoading(false);
    }
  };

  // Team member handlers
  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setTeamMembersLoading(true);
    await fetchSiteTeamMembers(false);
    setTeamMembersLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setTeamMembersLoading(true);
    await fetchSiteTeamMembers(true);
    setTeamMembersLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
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
      )
    );
  };

  const handleDeleteTeamMember = (teamMember: any) => {
    setTeamMemberToDelete(teamMember);
    setIsDeleteTeamMemberModalOpen(true);
  };

  const handleConfirmDeleteTeamMember = async () => {
    if (!teamMemberToDelete) return;
    setModalLoading(true);
    try {
      const response = await deleteSiteTeamMember(teamMemberToDelete.id);
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Team member deleted successfully"
        );
        setIsDeleteTeamMemberModalOpen(false);
        setData((prev) =>
          prev.filter((member) => member.id !== teamMemberToDelete.id)
        );
        setTeamMemberToDelete(null);
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to delete team member");
    } finally {
      setModalLoading(false);
    }
  };

  const handleAddTeamMember = async (data: any) => {
    setModalLoading(true);
    try {
      const response = await createSiteTeamMember(data);
      if (response?.status === "success") {
        showSuccessToast(response?.message || "Team member added successfully");
        setIsAddTeamMemberModalOpen(false);
        // Refresh the team members list
        await fetchSiteTeamMembers(false);
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to add team member");
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditTeamMember = (teamMember: any) => {
    setTeamMemberToEdit(teamMember);
    setIsEditTeamMemberModalOpen(true);
  };

  const handleViewTeamMember = (teamMember: any) => {
    setTeamMemberToView(teamMember);
    setIsViewTeamMemberModalOpen(true);
  };

  const handleUpdateTeamMember = async (data: any) => {
    if (!teamMemberToEdit) return;
    setModalLoading(true);
    try {
      const response = await updateSiteTeamMember(teamMemberToEdit.id, data);
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Team member updated successfully"
        );
        setIsEditTeamMemberModalOpen(false);
        setTeamMemberToEdit(null);
        // Refresh the team members list
        await fetchSiteTeamMembers(false);
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to update team member");
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    {
      label: "Display Name",
      accessor: "display_name",
      sortable: true,
    },
    { label: "Role", accessor: "role", sortable: true },
    { label: "Email", accessor: "email", sortable: true },
    { label: "Phone", accessor: "phone", sortable: true },
    { label: "URL for CV", accessor: "cv_url", sortable: true },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: (
                <EyeOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
              ),
              onClick: () => handleViewTeamMember(row),
              ariaLabel: "view-team-member",
              title: "View Team Member",
            },
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditTeamMember(row),
              ariaLabel: "edit-team-member",
              title: "Edit Team Member",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteTeamMember(row),
              ariaLabel: "delete-team-member",
              title: "Delete Team Member",
            },
          ]}
        />
      ),
    },
  ];

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => setIsAddTeamMemberModalOpen(true),
      ariaLabel: "add-team-member",
      title: "Add Team Member",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="w-full">
      <div className="mt-2">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Team Members
        </h2>
        <h2 className="text-sm text-gray-500 mb-4">
          This Information will not be shown on the Site Detail Page. It is only
          to be shared with Sponsors when selecting Sites.
        </h2>
        <Table
          id={"site-detail-team-members-table"}
          columns={columns}
          data={data}
          loading={teamMembersLoading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          buttons={tableButtons}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </div>

      <ConfirmModal
        isOpen={isDeleteTeamMemberModalOpen}
        onClose={() => {
          setIsDeleteTeamMemberModalOpen(false);
          setTeamMemberToDelete(null);
        }}
        onConfirm={handleConfirmDeleteTeamMember}
        title="Delete Team Member"
        description={`Are you sure you want to delete ${
          teamMemberToDelete?.display_name || "this team member"
        }? This action cannot be undone.`}
        confirmText="Delete"
        loading={modalLoading}
        confirmLoadingStartIcon={<LoadingOutlined />}
      />

      <AddTeamMemberModal
        isOpen={isAddTeamMemberModalOpen}
        onClose={() => setIsAddTeamMemberModalOpen(false)}
        onSuccess={handleAddTeamMember}
        profileId={String(profileId)}
        loading={modalLoading}
      />

      <EditTeamMemberModal
        isOpen={isEditTeamMemberModalOpen}
        onClose={() => {
          setIsEditTeamMemberModalOpen(false);
          setTeamMemberToEdit(null);
        }}
        onSuccess={handleUpdateTeamMember}
        teamMember={teamMemberToEdit}
        loading={modalLoading}
      />

      <ViewTeamMemberModal
        isOpen={isViewTeamMemberModalOpen}
        onClose={() => {
          setIsViewTeamMemberModalOpen(false);
          setTeamMemberToView(null);
        }}
        teamMember={teamMemberToView}
      />
    </div>
  );
}
