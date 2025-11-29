"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, TeamOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import ActionButtons from "@/components/ui/ActionButtons";
import Chip from "@/components/ui/Chip";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import Spin from "@/components/ui/Spin";

import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import type { AutocompleteOption } from "@/types/pipelines";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";

type CsrSection = {
  id: number;
  title: string;
  status: string;
  notes: string;
  tags: string[];
};

export default function MyTrialDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] =
    useState<(MyTrial & { id?: number }) | null>(null);
  const [loading, setLoading] = useState(false);

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  const statusOptions: AutocompleteOption[] = [
    { value: "draft", label: "Draft" },
    { value: "in_review", label: "In Review" },
    { value: "finalized", label: "Final" },
  ];

  // mock CSR sections (flat list, no parent)
  const [sections, setSections] = useState<CsrSection[]>([
    {
      id: 1,
      title: "Synopsis",
      status: "finalized",
      notes: "High-level summary of the trial.",
      tags: ["overview"],
    },
    {
      id: 2,
      title: "Introduction",
      status: "draft",
      notes: "",
      tags: [],
    },
    {
      id: 3,
      title: "Study Objectives",
      status: "in_review",
      notes: "",
      tags: [],
    },
    {
      id: 4,
      title: "Investigational Plan",
      status: "draft",
      notes: "",
      tags: [],
    },
    {
      id: 5,
      title: "Study Patients",
      status: "draft",
      notes: "",
      tags: [],
    },
    {
      id: 6,
      title: "Efficacy Evaluation",
      status: "draft",
      notes: "",
      tags: [],
    },
    {
      id: 7,
      title: "Safety Evaluation",
      status: "draft",
      notes: "",
      tags: [],
    },
    {
      id: 8,
      title: "Discussion and Conclusions",
      status: "draft",
      notes: "",
      tags: [],
    },
  ]);

  const [sectionToDelete, setSectionToDelete] = useState<CsrSection | null>(
    null
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleUpdateStatus = (id: number, status: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const handleUpdateNotes = (id: number, notes: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, notes } : s))
    );
  };

  const handleUpdateTags = (id: number, tags: string[]) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, tags } : s))
    );
  };

  const deleteSection = (row: CsrSection) => {
    setSections((prev) => prev.filter((s) => s.id !== row.id));
  };

  const handleConfirmDelete = async () => {
    if (!sectionToDelete) return;
    setIsDeleting(true);
    try {
      // mock delete – hook up API when available
      deleteSection(sectionToDelete);
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setSectionToDelete(null);
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await fetchTrialDetail();
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const menuItems = useMemo(
    () => [
      {
        id: "add-new-section-button",
        label: "Add Section",
        buttonType: "primary" as const,
        onClick: () => {
          router.push(`/my-trials/${trialId}/csr/add-section`);
        },
      },
      {
        id: "edit-trial-button",
        label: "Edit Trial",
        buttonType: "primary" as const,
        onClick: () => {
          router.push(`/my-protocols/${trialId}`);
        },
      },
    ],
    []
  );

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: trialDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}/dashboard`,
    },
    {
      title: "CSR – Clinical Study Report",
    },
  ];

  const columns = [
    {
      label: "Section",
      accessor: "title",
      sortable: true,
      renderCell: (row: CsrSection) => (
        <Button
          variant="primary"
          title={row.title}
          onClick={() => {
            localStorage.setItem("csr-section-name", row.title);
            // router.push(`/my-trials/${trialId}/csr/${row.id}`);
          }}
          className="text-black text-[0.75rem] py-[0.25rem] w-full"
        />
      ),
    },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      width: "200px",
      renderCell: (row: CsrSection) => (
        <StatusCell
          row={row}
          availableStatus={statusOptions}
          api={async () => Promise.resolve()} // mock API
          buildPayload={(_row: CsrSection, status: string) => ({ status })}
          onSave={(newStatus: string) => handleUpdateStatus(row.id, newStatus)}
          valueKey="status"
          className="min-w-[140px]"
        />
      ),
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: true,
      editable: true,
      width: "500px",
      renderCell: (row: CsrSection, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={async () => Promise.resolve()}
          buildPayload={(_row: CsrSection, notes: string) => ({ notes })}
          onSave={(notes: string) => handleUpdateNotes(row.id, notes)}
        />
      ),
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      width: "260px",
      renderCell: (
        row: CsrSection,
        _value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async () => Promise.resolve()}
          buildPayload={(_row: CsrSection, tags: string[]) => ({ tags })}
          tagOptions={[]}
          onSave={(val: string[]) => {
            handleUpdateTags(row.id, val);
            onEdit(val);
          }}
          value={row.tags || []}
        />
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: CsrSection) => {
        const buttons = [
          {
            icon: (
              <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />
            ),
            onClick: () => {
              // router.push(`/my-trials/${trialId}/csr/${row.id}`);
            },
            ariaLabel: "csr-section-edit",
            title: "Edit Section",
          },
          {
            icon: <TeamOutlined className="text-[#1890ff]" />,
            onClick: () => {
              // router.push(
              //   `/my-trials/${trialId}/csr/${row.id}/team`
              // );
            },
            ariaLabel: "csr-section-team",
            title: "Manage Team Members",
          },
        ];

        if (isKitsaAdmin) {
          buttons.push({
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setSectionToDelete(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "csr-section-delete",
            title: "Delete Section",
          });
        }

        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
                ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id
          }
          subheading={"CSR – Clinical Study Report"}
        />

        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Left Section - Trial Info */}
          <div className="col-span-12 sm:col-span-4 md:col-span-5 lg:col-span-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {isKitsaAdmin && trialDetails?.trial_id && (
                  <Button
                    variant="primary"
                    title="Document Hub"
                    onClick={() =>
                      router.push(`/my-trials/${trialId}/document-hub`)
                    }
                  />
                )}
                {trialDetails?.tags?.map((tag: string, index: number) => (
                  <Chip
                    key={index}
                    label={tag}
                    status="tag"
                    className="text-xs"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Section - Actions */}
          {isKitsaAdmin && (
            <div className="col-span-12 sm:col-span-8 md:col-span-7 lg:col-span-6 flex justify-end items-center gap-2">
              <Button
                variant="secondary"
                title="Knowledge Base"
                onClick={() =>
                  router.push(`/my-trials/${trialId}/knowledge-base`)
                }
              />
              <ActionButtons
                menuItems={menuItems}
                defaultSelected="add-new-section-button"
              />
            </div>
          )}
        </div>

        <section className="border border-gray-200 rounded-lg p-4">
          {loading ? (
            <div className="min-h-[200px] flex items-center justify-center">
              <Spin size="medium" color="#1677ff" />
            </div>
          ) : (
            <Table
              id="csr-section-table"
              columns={columns}
              data={sections}
              loading={false}
              filters={[]}
              onFilterChange={() => { }}
              onApplyFilters={() => { }}
              onResetFilters={() => { }}
              onRemoveFilter={() => { }}
            />
          )}
        </section>
      </MainCard>

      {sectionToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setSectionToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the{" "}
              <b>{sectionToDelete.title}</b> section?
            </>
          }
          loading={isDeleting}
          confirmText="Delete"
          cancelText="Cancel"
        />
      )}
    </div>
  );
}
