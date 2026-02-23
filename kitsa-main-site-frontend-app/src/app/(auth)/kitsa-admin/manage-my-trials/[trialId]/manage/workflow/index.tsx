"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  UserOutlined,
  CloseOutlined,
  PlusOutlined,
  SearchOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import {
  adminGetWorkflowStagesScope,
  adminAddWorkflowStageMember,
  adminRemoveWorkflowStageMember,
  adminListTrialUsers,
} from "@/app/api/kitsa-admin/manage/my-trials";
import type { ApiUser } from "@/types/my-trial-manage";

// ─── Local types ─────────────────────────────────────────────────────────────

type WorkflowAssignee = {
  user_id: number;
  org_id: number;
  name: string;
};

type WorkflowRow = {
  stageId: number;
  sectionPath: string;
  stage: string;
  assigned: WorkflowAssignee[];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildSectionPath(s: {
  module_name?: string | null;
  deliverable_name?: string | null;
  section_name?: string | null;
}): string {
  return [s.module_name, s.deliverable_name, s.section_name]
    .filter(Boolean)
    .join(" › ");
}

export default function WorkflowTab() {
  const params = useParams();
  const trialId = Number(params?.trialId);

  const [rows, setRows] = useState<WorkflowRow[]>([]);
  const [allUsers, setAllUsers] = useState<ApiUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRowStageId, setActiveRowStageId] = useState<number | null>(null);
  const [searchValue, setSearchValue] = useState("");
  // key: `${stageId}-${user_id}`
  const [removingKeys, setRemovingKeys] = useState<Record<string, boolean>>({});
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const dropdownRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const activeRow = rows.find((r) => r.stageId === activeRowStageId) ?? null;

  // ── Load stages + users in parallel ────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!trialId) return;
    setIsLoading(true);
    try {
      const [stagesData, usersData] = await Promise.all([
        adminGetWorkflowStagesScope(trialId),
        adminListTrialUsers(trialId),
      ]);

      const usersList: ApiUser[] = Array.isArray(usersData?.users)
        ? usersData.users
        : Array.isArray(usersData)
          ? usersData
          : [];
      setAllUsers(usersList);

      const userMap = new Map(usersList.map((u) => [u.user_id, u]));

      const stages: any[] = Array.isArray(stagesData?.stages)
        ? stagesData.stages
        : Array.isArray(stagesData)
          ? stagesData
          : [];

      setRows(
        stages.map((s) => ({
          stageId: s.stage_id,
          sectionPath: buildSectionPath(s),
          stage: s.stage_name,
          assigned: (s.assigned_members ?? []).map((m: any) => {
            const user = userMap.get(m.user_id);
            return {
              user_id: m.user_id,
              org_id: m.org_id,
              name: user?.name || user?.full_name || `User ${m.user_id}`,
            };
          }),
        }))
      );
    } catch (err: any) {
      console.error("Failed to load workflow data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [trialId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Available users for the add-assignee dropdown ──────────────────────────
  const availableAssignees = useMemo(() => {
    if (!activeRow) return [];
    const assignedIds = new Set(activeRow.assigned.map((a) => a.user_id));
    const kw = searchValue.toLowerCase().trim();
    return allUsers.filter((u) => {
      if (assignedIds.has(u.user_id)) return false;
      const name = (u.name || u.full_name || "").toLowerCase();
      if (kw && !name.includes(kw)) return false;
      return true;
    });
  }, [activeRow, allUsers, searchValue]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleRemoveAssignment = async (
    stageId: number,
    user_id: number,
    org_id: number
  ) => {
    const key = `${stageId}-${user_id}`;
    setRemovingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      await adminRemoveWorkflowStageMember(stageId, trialId, [{ user_id, org_id }]);
      setRows((prev) =>
        prev.map((row) =>
          row.stageId === stageId
            ? { ...row, assigned: row.assigned.filter((a) => a.user_id !== user_id) }
            : row
        )
      );
    } catch (err: any) {
      console.error("Failed to remove assignee:", err);
    } finally {
      setRemovingKeys((prev) => { const next = { ...prev }; delete next[key]; return next; });
    }
  };

  const handleAddAssignment = async (stageId: number, user: ApiUser) => {
    const key = `${stageId}-${user.user_id}`;
    setAddingKey(key);
    try {
      await adminAddWorkflowStageMember(stageId, trialId, [
        { user_id: user.user_id, org_id: user.org_id },
      ]);
      setRows((prev) =>
        prev.map((row) =>
          row.stageId === stageId
            ? {
              ...row,
              assigned: [
                ...row.assigned,
                {
                  user_id: user.user_id,
                  org_id: user.org_id,
                  name: user.name || user.full_name || `User ${user.user_id}`,
                },
              ],
            }
            : row
        )
      );
      setActiveRowStageId(null);
    } catch (err: any) {
      console.error("Failed to add assignee:", err);
    } finally {
      setAddingKey(null);
    }
  };

  const toggleAddAssignee = (stageId: number) => {
    setActiveRowStageId((prev) => (prev === stageId ? null : stageId));
    setSearchValue("");
  };

  // ── Click-outside / Escape for dropdown ────────────────────────────────────
  useEffect(() => {
    if (!activeRowStageId) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      const container = dropdownRefs.current[activeRowStageId];
      if (container && target && !container.contains(target)) {
        setActiveRowStageId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveRowStageId(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeRowStageId]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-5 py-4">
        <div className="text-base font-semibold text-gray-900">
          Workflow Stage Assignments
        </div>
      </div>

      {isLoading ? (
        <div className="w-full flex justify-center py-10">
          <Spin size="large" />
        </div>
      ) : (
        <div className="overflow-hidden">
          <div className="grid grid-cols-[1.8fr_140px_1.6fr] items-center border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <div>Section</div>
            <div>Stage</div>
            <div>Assigned To</div>
          </div>

          <div className="divide-y divide-gray-200">
            {rows.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">
                No workflow stages found.
              </div>
            ) : (
              rows.map((row) => (
                <div
                  key={row.stageId}
                  className="grid grid-cols-[1.8fr_140px_1.6fr] items-center px-5 py-3"
                >
                  <div className="text-sm text-gray-700">{row.sectionPath}</div>
                  <div>
                    <span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-700">
                      {row.stage}
                    </span>
                  </div>
                  <div className="relative">
                    <div className="flex flex-wrap items-center gap-2">
                      {row.assigned.length === 0 ? (
                        <span className="text-xs text-gray-400">—</span>
                      ) : (
                        row.assigned.map((assignee) => (
                          <span
                            key={assignee.user_id}
                            className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                          >
                            <UserOutlined className="text-[10px] text-blue-500" />
                            <span>{assignee.name}</span>
                            {removingKeys[`${row.stageId}-${assignee.user_id}`] ? (
                              <span className="ml-1 text-gray-400">
                                <LoadingOutlined className="text-[10px] animate-spin" />
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveAssignment(
                                    row.stageId,
                                    assignee.user_id,
                                    assignee.org_id
                                  )
                                }
                                disabled={!!addingKey?.startsWith(`${row.stageId}-`)}
                                className="ml-1 text-gray-400 hover:text-gray-600 disabled:opacity-40"
                                aria-label="Remove assignee"
                              >
                                <CloseOutlined className="text-[10px]" />
                              </button>
                            )}
                          </span>
                        ))
                      )}

                      <div
                        className="relative"
                        ref={(node) => {
                          dropdownRefs.current[row.stageId] = node;
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleAddAssignee(row.stageId)}
                          disabled={!!addingKey?.startsWith(`${row.stageId}-`)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 disabled:opacity-40"
                        >
                          <PlusOutlined className="text-[10px]" /> Add
                        </button>

                        {activeRowStageId === row.stageId ? (
                          <div className="absolute left-0 top-full z-20 mt-2 w-[240px] rounded-xl border border-gray-200 bg-white shadow-lg">
                            <div className="p-2">
                              <TextField
                                placeholder="Search..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                variant="primary"
                                className="w-full"
                                icon={<SearchOutlined />}
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto border-t border-gray-100 py-1">
                              {availableAssignees.length === 0 ? (
                                <div className="px-3 py-2 text-xs text-gray-500">
                                  No matches found.
                                </div>
                              ) : (
                                availableAssignees.map((user) => {
                                  const isAdding = addingKey === `${row.stageId}-${user.user_id}`;
                                  return (
                                    <button
                                      key={user.user_id}
                                      type="button"
                                      onClick={() => handleAddAssignment(row.stageId, user)}
                                      disabled={addingKey !== null}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                      {isAdding ? (
                                        <LoadingOutlined className="animate-spin text-blue-500" />
                                      ) : (
                                        <UserOutlined className="text-blue-500" />
                                      )}
                                      <span>
                                        {user.name || user.full_name || `User ${user.user_id}`}
                                      </span>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
