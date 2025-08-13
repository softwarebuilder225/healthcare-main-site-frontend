"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";
import { FilterField } from "@/types";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { ActiveOrgUser, ProtocolMember } from "@/types/user";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  NewProtocolMemberFormData,
  ProtocolDetails,
  UpdateProtocolMemberFormData,
} from "@/types/protocol-agent";
import { myProtocolsDetail } from "@/app/api/my-protocols";
import { getActiveOrgUsers } from "@/app/api/kitsa-admin/org";
import NewProtocolMemberModal from "./NewMemberModal";
import EditProtocolMemberModal from "./EditMemberModal";

export default function ProtocolMembersPage() {
  const params = useParams();
  const FILTERS_STORAGE_KEY = "my-protocol-members-table-filters";
  const { protocolId } = params;

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [protocolInfo, setProtocolInfo] = useState<ProtocolDetails | null>(
    null
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Mock protocol members data
  const mockProtocolMembers: ProtocolMember[] = [
    {
      user_id: 2,
      protcol_id: 2,
      email: "ajay@nyamati.org",
      name: "Ajay Nyamati",
      role: "viewer",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 3,
      protcol_id: 2,
      email: "tejal@kitsa.com",
      name: "Tejal Patel",
      role: "viewer",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 8,
      protcol_id: 2,
      email: "datnoor@gmail.com",
      name: "D A",
      role: "viewer",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 4,
      protcol_id: 2,
      email: "general.taru928@gmail.com",
      name: "Wen",
      role: "admin",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 13,
      protcol_id: 2,
      email: "kitsa@phillyresearch.com",
      name: "Kitsa Kitsa",
      role: "admin",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 1,
      protcol_id: 2,
      email: "rohit.banga@gmail.com",
      name: "Rohit Banga Update",
      role: "superad",
      can_edit: true,
      can_manage_team: true,
    },
    {
      user_id: 43,
      protcol_id: 2,
      email: "fulai+44@kitsa.ai",
      name: "fulai+44@kitsa.ai",
      role: "viewer",
      can_edit: true,
      can_manage_team: false,
    },
    {
      user_id: 34,
      protcol_id: 2,
      email: "ming@kitsa.ai",
      name: "Ming Li",
      role: "admin",
      can_edit: true,
      can_manage_team: false,
    },
  ];

  const [protocolMembers, setProtocolMembers] = useState<ProtocolMember[]>([]);
  const [curMember, setCurMember] = useState<ProtocolMember | null>(null);
  const [filteredProtocolMembers, setFilteredProtocolMembers] = useState<
    ProtocolMember[]
  >([]);

  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "Keyword",
      chipLabel: "Keyword",
      type: "text" as const,
      value: "",
    },
    {
      key: "role",
      label: "Role",
      chipLabel: "Role",
      type: "autocomplete" as const,
      value: [],
      options: [
        {
          label: "Admin",
          value: "admin",
        },
        {
          label: "Editor",
          value: "editor",
        },
        {
          label: "Viewer",
          value: "viewer",
        },
      ],
    },
  ];

  const applyMemberFilter = () => {
    const keywordFilter = filters.find((value) => value.key == "keyword");
    const roleFilter = filters.find((value) => value.key == "role");
    const keywordFilterResult =
      keywordFilter && !!keywordFilter.value
        ? protocolMembers.filter(
            (member) =>
              member.name
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0 ||
              member.email
                .toLowerCase()
                .indexOf(keywordFilter.value.toLowerCase()) >= 0
          )
        : protocolMembers;
    if (roleFilter && !!roleFilter.value.length) {
      setFilteredProtocolMembers(
        keywordFilterResult.filter((member) => member.role === roleFilter.value)
      );
    } else {
      setFilteredProtocolMembers(keywordFilterResult);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    applyMemberFilter();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.key === "keyword" ? "" : [],
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    applyMemberFilter();
    setLoading(false);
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

  const deleteMemberHandler = async () => {
    if (!curMember) return;

    setProtocolMembers(
      protocolMembers.filter((member) => member.user_id !== curMember.user_id)
    );
    setShowDeleteModal(false);
    showSuccessToast(
      `${curMember.name}(${curMember.email}) hidden but not deleted yet.`
    );
    setCurMember(null);
  };

  const edditMemberHandler = async () => {
    if (!curMember) return;
  };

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

  const buttons = [
    {
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-protocol-member",
      title: "Add New Member",
      variant: "secondary" as const,
    },
  ];

  useEffect(() => {
    getActiveOrgUsers().then(({ data }) => {
      const users: ActiveOrgUser[] = data.users || [];

      setOrgMembers(users);
    });

    setProtocolMembers(mockProtocolMembers);
  }, []);

  useEffect(() => {
    setFilteredProtocolMembers(protocolMembers);
  }, [protocolMembers]);

  useEffect(() => {
    setLoading(true);
    myProtocolsDetail({ protocol_id: protocolId })
      .then((response) => {
        setProtocolInfo(response);
      })
      .catch((err) => {
        console.error(err);
        showErrorToast(err?.message || "Failed to fetch protocol details");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [protocolId]);

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: `Protocol Members for (${protocolInfo?.trial_id})`,
      to: `/my-protocols/protocol-feasibility/${protocolId}`,
    },
  ];

  const columns = [
    {
      label: "Name",
      accessor: "name",
      sortable: true,
      width: "150px",
    },
    {
      label: "Email",
      accessor: "email",
      sortable: true,
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
    },
    {
      label: "Can edit",
      accessor: "can_edit",
      renderCell: (row: ProtocolMember) => {
        if (row.can_edit) {
          return <CheckCircleOutlined className="text-[#1890ff]" />;
        } else {
          return <CloseCircleOutlined className="text-[#EF4444]" />;
        }
      },
    },
    {
      label: "Can manage team",
      accessor: "can_manage_team",
      renderCell: (row: ProtocolMember) => {
        if (row.can_manage_team) {
          return <CheckCircleOutlined className="text-[#1890ff]" />;
        } else {
          return <CloseCircleOutlined className="text-[#EF4444]" />;
        }
      },
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: ProtocolMember) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EditOutlined className="text-[#1890ff]" />,
                onClick: () => {
                  setCurMember(row);
                  setShowEditModal(true);
                },
                ariaLabel: "member-edit",
                disabled: loading,
              },
              {
                icon: loading ? (
                  <Spin size="small" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
                onClick: () => {
                  setCurMember(row);
                  setShowDeleteModal(true);
                },
                ariaLabel: "protocol-delete",
                disabled: loading,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <Table
          id={"my-protocol-members-table"}
          columns={columns}
          data={filteredProtocolMembers}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={buttons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
      {curMember && (
        <>
          <ConfirmModal
            isOpen={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            title="Confirm to delete the member"
            description={`Are you sure to delete ${curMember.name}(${curMember.email})?`}
            onConfirm={deleteMemberHandler}
          />
          <EditProtocolMemberModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            protocolMember={curMember}
            onSave={async (data: UpdateProtocolMemberFormData) => {
              setProtocolMembers(
                protocolMembers.map((member) =>
                  member.user_id === curMember.user_id
                    ? { ...member, ...data }
                    : member
                )
              );
              setShowEditModal(false);
            }}
          />
        </>
      )}
      <NewProtocolMemberModal
        isOpen={showNewModal}
        onClose={() => {
          setShowNewModal(false);
        }}
        orgUsers={orgMembers.filter(
          (member) =>
            !protocolMembers.map((item) => item.user_id).includes(member.id)
        )}
        onSave={async (data: NewProtocolMemberFormData) => {
          const selectedUser = orgMembers.find(
            (member) => member.id === data.user_id
          );
          if (!selectedUser) {
            showErrorToast(`User not found with user_id = ${data.user_id}`);
            return;
          }
          setIsSaving(true);
          setProtocolMembers([
            ...protocolMembers,
            {
              ...data,
              protcol_id: parseInt(protocolId as string),
              name: selectedUser.name,
              email: selectedUser.email,
            },
          ]);
          setIsSaving(false);
        }}
      />
    </div>
  );
}
