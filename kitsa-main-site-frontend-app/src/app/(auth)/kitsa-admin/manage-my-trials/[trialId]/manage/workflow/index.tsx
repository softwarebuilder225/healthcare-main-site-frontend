/// <reference types="react" />
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  UserOutlined,
  CloseOutlined,
  PlusOutlined,
  SearchOutlined,
  LoadingOutlined,
  TeamOutlined,
  DownOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Table from "@/components/ui/table/Table";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  adminGetWorkflowStagesScope,
  adminAddWorkflowStageMember,
  adminRemoveWorkflowStageMember,
  adminBulkAddWorkflowStageMembers,
  adminBulkRemoveWorkflowStageMembers,
  adminListTeams,
} from "@/app/api/kitsa-admin/manage/my-trials";
import { getOrgUsers } from "@/app/api/kitsa-admin/users";
import type { OrgWithUsers, OrgUser, ApiTeam, ApiTeamMember } from "@/types/my-trial-manage";

// ─── Local types ──────────────────────────────────────────────────────────────

type WorkflowAssignee = {
  user_id: number;
  org_id: number;
  name: string;
  org_name?: string;
};

type WorkflowRow = {
  id: number;
  stageId: number;
  sectionPath: string;
  stage: string;
  assigned: WorkflowAssignee[];
  moduleName: string;
  deliverableName: string;
  sectionName: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildSectionPath(s: {
  module_name?: string | null;
  deliverable_name?: string | null;
  section_name?: string | null;
}): string {
  return [s.module_name, s.deliverable_name, s.section_name].filter(Boolean).join(" › ");
}

// ─── Raw filter hierarchy types ───────────────────────────────────────────────

type RawModule      = { id: number; name: string };
type RawDeliverable = { id: number; module_id: number; name: string };
type RawSection     = { id: number; module_id: number; deliverable_id: number; name: string };
type RawStage       = { id: number; module_id: number; deliverable_id: number; section_id: number; name: string };

// ─── BulkAddDropdown ─────────────────────────────────────────────────────────

type BulkAddDropdownProps = {
  teams: ApiTeam[];
  isBulkLoading: boolean;
  onSelectUser: (user: OrgUser) => void;
  onSelectTeam: (team: ApiTeam) => void;
};

function BulkAddDropdown({ teams, isBulkLoading, onSelectUser, onSelectTeam }: BulkAddDropdownProps) {
  const [search, setSearch] = useState("");
  const [orgUsers, setOrgUsers] = useState<OrgUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadUsers = useCallback(
    async (pageNum: number, append: boolean, keyword: string) => {
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      try {
        const params: any = { page: pageNum, limit: 10, kitsa_admin: true };
        if (keyword.trim()) params.name = keyword.trim();
        const res = await getOrgUsers(params);
        const data = res?.data as {
          organizations?: OrgWithUsers[];
          pagination?: { has_next: boolean };
        };
        const orgs = Array.isArray(data?.organizations) ? data.organizations : [];
        const entries: OrgUser[] = [];
        for (const org of orgs) {
          if (org.org_id === "no_org") continue;
          const orgId =
            typeof org.org_id === "number" ? org.org_id : Number(org.org_id);
          if (!orgId) continue;
          for (const user of org.users || []) {
            entries.push({
              user_id: user.user_id,
              org_id: orgId,
              org_name: org.name,
              name: user.name,
              full_name: user.full_name,
              email: user.email,
            });
          }
        }
        const seen = new Set<string>();
        const deduped = entries.filter((e) => {
          const k = `${e.user_id}:${e.org_id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        setOrgUsers((prev) => (append ? [...prev, ...deduped] : deduped));
        setHasNext(Boolean(data?.pagination?.has_next));
        setPage(pageNum);
      } catch (err) {
        console.error("Failed to load users", err);
      } finally {
        if (append) setIsLoadingMore(false);
        else setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const handle = setTimeout(() => loadUsers(0, false, search), 300);
    return () => clearTimeout(handle);
  }, [search, loadUsers]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isLoading || isLoadingMore || !hasNext) return;
    const t = e.currentTarget;
    if (t.scrollTop + t.clientHeight >= t.scrollHeight - 8) {
      loadUsers(page + 1, true, search);
    }
  };

  return (
    <div className="w-72 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
      {/* USERS */}
      <div className="border-b border-gray-100">
        <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Users
        </div>
        <div className="px-3 pb-2">
          <TextField
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            variant="primary"
            className="w-full"
            icon={<SearchOutlined />}
          />
        </div>
        <div className="max-h-44 overflow-y-auto" onScroll={handleScroll}>
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Spin size="small" />
            </div>
          ) : orgUsers.length === 0 ? (
            <div className="px-4 py-3 text-xs text-gray-400">
              {search ? "No users found." : "Type to search users."}
            </div>
          ) : (
            <>
              {orgUsers.map((user) => (
                <button
                  key={`${user.user_id}:${user.org_id}`}
                  type="button"
                  disabled={isBulkLoading}
                  onClick={() => onSelectUser(user)}
                  className="flex w-full items-start gap-2 px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <UserOutlined className="mt-0.5 text-gray-400 flex-shrink-0" />
                  <span className="flex flex-col min-w-0">
                    <span className="truncate">
                      {user.name || user.full_name || `User ${user.user_id}`}
                      {user.email ? (
                        <span className="text-gray-400"> ({user.email})</span>
                      ) : null}
                    </span>
                    {user.org_name ? (
                      <span className="text-[10px] text-gray-400 truncate">
                        {user.org_name}
                      </span>
                    ) : null}
                  </span>
                </button>
              ))}
              {isLoadingMore && (
                <div className="flex justify-center py-2">
                  <Spin size="small" />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* TEAMS */}
      {teams.length > 0 && (
        <div className="pb-1">
          <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Teams
          </div>
          {teams.map((team) => (
            <button
              key={team.id}
              type="button"
              disabled={isBulkLoading || team.members.length === 0}
              onClick={() => onSelectTeam(team)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <TeamOutlined className="text-gray-400 flex-shrink-0" />
              <span className="flex flex-col min-w-0">
                <span className="font-medium truncate">{team.name}</span>
                <span className="text-[10px] text-gray-400">
                  {team.members.length} member{team.members.length !== 1 ? "s" : ""}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WorkflowTab() {
  const params = useParams();
  const trialId = Number(params?.trialId);

  // ── Data ─────────────────────────────────────────────────────────────────
  const [rows, setRows] = useState<WorkflowRow[]>([]);
  const [filteredData, setFilteredData] = useState<WorkflowRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [teams, setTeams] = useState<ApiTeam[]>([]);

  // ── Raw filter hierarchy (from workflow_stages_dashboard filter values) ───
  const [rawModules,      setRawModules]      = useState<RawModule[]>([]);
  const [rawDeliverables, setRawDeliverables] = useState<RawDeliverable[]>([]);
  const [rawSections,     setRawSections]     = useState<RawSection[]>([]);
  const [rawStages,       setRawStages]       = useState<RawStage[]>([]);

  // ── Per-row "Add" dropdown state ──────────────────────────────────────────
  const [activeRowStageId, setActiveRowStageId] = useState<number | null>(null);
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [removingKeys, setRemovingKeys] = useState<Record<string, boolean>>({});
  const dropdownRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const dropdownMenuRef = useRef<HTMLDivElement | null>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties | undefined>(undefined);
  const [perRowOrgUsers, setPerRowOrgUsers] = useState<OrgUser[]>([]);
  const [isPerRowUsersLoading, setIsPerRowUsersLoading] = useState(false);
  const [perRowSearch, setPerRowSearch] = useState("");
  const [perRowPage, setPerRowPage] = useState(0);
  const [perRowHasNext, setPerRowHasNext] = useState(false);
  const [isPerRowLoadingMore, setIsPerRowLoadingMore] = useState(false);

  // ── Bulk action state ─────────────────────────────────────────────────────
  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [isBulkRemoveOpen, setIsBulkRemoveOpen] = useState(false);
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [bulkLoadingId, setBulkLoadingId] = useState<string | null>(null);
  const bulkContainerRef = useRef<HTMLDivElement | null>(null);

  // ── Filters ───────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<FilterField[]>([
    { key: "module",      label: "Module",      chipLabel: "Module",      type: "select" as const, value: "", options: [] },
    { key: "deliverable", label: "Deliverable", chipLabel: "Deliverable", type: "select" as const, value: "", options: [] },
    { key: "section",     label: "Section",     chipLabel: "Section",     type: "select" as const, value: "", options: [] },
    { key: "stage",       label: "Stage",       chipLabel: "Stage",       type: "select" as const, value: "", options: [] },
  ]);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) => setPagination((p) => ({ ...p, pageSize })),
  });

  // ── Derived ───────────────────────────────────────────────────────────────

  const selectedStageIds = useMemo(
    () => Object.keys(selectedRows).filter((k) => selectedRows[Number(k)]).map(Number),
    [selectedRows]
  );

  const availableAssignees = useMemo(() => {
    if (!activeRowStageId) return [];
    const row = rows.find((r) => r.stageId === activeRowStageId);
    if (!row) return [];
    const assignedKeys = new Set(row.assigned.map((a) => `${a.user_id}:${a.org_id}`));
    return perRowOrgUsers.filter((u) => !assignedKeys.has(`${u.user_id}:${u.org_id}`));
  }, [activeRowStageId, rows, perRowOrgUsers]);

  // ── Fetch stages (server-side filtered) ──────────────────────────────────

  const fetchStages = useCallback(async (filterIds?: {
    module_ids?:      number[];
    deliverable_ids?: number[];
    section_ids?:     number[];
    stage_ids?:       number[];
  }) => {
    if (!trialId) return;
    setIsLoading(true);
    try {
      const stagesData = await adminGetWorkflowStagesScope(trialId, filterIds);
      const stages: any[] = Array.isArray(stagesData?.stages)
        ? stagesData.stages
        : Array.isArray(stagesData)
        ? stagesData
        : [];

      const newRows: WorkflowRow[] = stages.map((s) => ({
        id:              s.stage_id,
        stageId:         s.stage_id,
        sectionPath:     buildSectionPath(s),
        stage:           s.stage_name,
        assigned:        (s.assigned_members ?? []).map((m: any) => ({
          user_id:  m.user_id,
          org_id:   m.org_id,
          name:     m.name || m.full_name || `User ${m.user_id}`,
          org_name: m.org_name,
        })),
        moduleName:      s.module_name      || "",
        deliverableName: s.deliverable_name || "",
        sectionName:     s.section_name     || "",
      }));

      setRows(newRows);
      setPagination((p) => ({ ...p, total: newRows.length, page: 1 }));
    } catch (err: any) {
      console.error("Failed to fetch stages:", err);
    } finally {
      setIsLoading(false);
    }
  }, [trialId]);

  // ── Fetch filter values (workflow_stages_dashboard) ───────────────────────

  const fetchFilterValues = useCallback(async () => {
    if (!trialId) return;
    try {
      const data = await agenticPlatformGeneralFilterValues({
        module: "workflow_stages_dashboard",
        trial_id: trialId,
      });

      const modules:      RawModule[]      = data?.modules      ?? [];
      const deliverables: RawDeliverable[] = data?.deliverables ?? [];
      const sections:     RawSection[]     = data?.sections     ?? [];
      const stages:       RawStage[]       = data?.stages       ?? [];

      setRawModules(modules);
      setRawDeliverables(deliverables);
      setRawSections(sections);
      setRawStages(stages);

      // Populate filter options (full lists — no cascading yet)
      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "module":
              return { ...f, options: modules.map((m) => ({ label: m.name, value: String(m.id) })) };
            case "deliverable":
              return { ...f, options: deliverables.map((d) => ({ label: d.name, value: String(d.id) })) };
            case "section":
              return { ...f, options: sections.map((s) => ({ label: s.name, value: String(s.id) })) };
            case "stage":
              return { ...f, options: stages.map((st) => ({ label: st.name, value: String(st.id) })) };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      console.error("Failed to fetch filter values:", err);
    }
  }, [trialId]);

  // ── Load all initial data ─────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    if (!trialId) return;
    try {
      const [, teamsData] = await Promise.all([
        Promise.all([fetchStages(), fetchFilterValues()]),
        adminListTeams(trialId, true).catch(() => null),
      ]);

      if (teamsData) {
        const teamsList = Array.isArray(teamsData?.teams)
          ? teamsData.teams
          : Array.isArray(teamsData)
          ? teamsData
          : [];
        setTeams(
          teamsList.map((t: any) => ({
            id:          t.id ?? t.team_id,
            name:        t.name,
            description: t.description,
            members:     Array.isArray(t.members) ? t.members : [],
          }))
        );
      }
    } catch (err: any) {
      console.error("Failed to load workflow data:", err);
    }
  }, [trialId, fetchStages, fetchFilterValues]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Close bulk dropdowns on outside click ─────────────────────────────────

  useEffect(() => {
    if (!isBulkAddOpen && !isBulkRemoveOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        bulkContainerRef.current &&
        !bulkContainerRef.current.contains(e.target as Node)
      ) {
        setIsBulkAddOpen(false);
        setIsBulkRemoveOpen(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsBulkAddOpen(false);
        setIsBulkRemoveOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [isBulkAddOpen, isBulkRemoveOpen]);

  // ── Per-row user loader ───────────────────────────────────────────────────

  const loadPerRowOrgUsers = useCallback(
    async (pageNum: number, append: boolean, keyword: string) => {
      if (append) setIsPerRowLoadingMore(true);
      else setIsPerRowUsersLoading(true);
      try {
        const p: any = { page: pageNum, limit: 10, kitsa_admin: true };
        if (keyword.trim()) p.name = keyword.trim();
        const res = await getOrgUsers(p);
        const data = res?.data as {
          organizations?: OrgWithUsers[];
          pagination?: { has_next: boolean };
        };
        const orgs = Array.isArray(data?.organizations) ? data.organizations : [];
        const entries: OrgUser[] = [];
        for (const org of orgs) {
          if (org.org_id === "no_org") continue;
          const orgId =
            typeof org.org_id === "number" ? org.org_id : Number(org.org_id);
          if (!orgId) continue;
          for (const user of org.users || []) {
            entries.push({
              user_id: user.user_id,
              org_id: orgId,
              org_name: org.name,
              name: user.name,
              full_name: user.full_name,
              email: user.email,
            });
          }
        }
        const seen = new Set<string>();
        const deduped = entries.filter((e) => {
          const k = `${e.user_id}:${e.org_id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        setPerRowOrgUsers((prev) => (append ? [...prev, ...deduped] : deduped));
        setPerRowHasNext(Boolean(data?.pagination?.has_next));
        setPerRowPage(pageNum);
      } catch (err: any) {
        console.error("Failed to load users:", err);
      } finally {
        if (append) setIsPerRowLoadingMore(false);
        else setIsPerRowUsersLoading(false);
      }
    },
    []
  );

  // ── Per-row dropdown effects ──────────────────────────────────────────────

  useEffect(() => {
    if (!activeRowStageId) return;
    const handle = setTimeout(() => loadPerRowOrgUsers(0, false, perRowSearch), 300);
    return () => clearTimeout(handle);
  }, [activeRowStageId, perRowSearch, loadPerRowOrgUsers]);

  useEffect(() => {
    if (!activeRowStageId) return;
    const updatePosition = () => {
      const trigger = dropdownRefs.current[activeRowStageId];
      const menu = dropdownMenuRef.current;
      if (!trigger || !menu) return;
      const rect = trigger.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const menuWidth = 300;
      const menuHeight = menuRect.height || 260;
      const margin = 8;
      const spaceAbove = rect.top;
      const spaceBelow = window.innerHeight - rect.bottom;
      const placeBelow = spaceBelow >= menuHeight || spaceBelow >= spaceAbove;
      let top = placeBelow ? rect.bottom + margin : rect.top - menuHeight - margin;
      top = Math.max(margin, Math.min(top, window.innerHeight - menuHeight - margin));
      let left = rect.left;
      left = Math.max(margin, Math.min(left, window.innerWidth - menuWidth - margin));
      setDropdownStyle({ position: "fixed", top, left, width: menuWidth, zIndex: 50 });
    };
    const handle = window.setTimeout(updatePosition, 0);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.clearTimeout(handle);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [activeRowStageId]);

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

  // ── Per-row handlers ──────────────────────────────────────────────────────

  const handleRemoveAssignment = async (
    stageId: number,
    user_id: number,
    org_id: number
  ) => {
    const key = `${stageId}-${user_id}`;
    setRemovingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      await adminRemoveWorkflowStageMember(stageId, trialId, [{ user_id, org_id }]);
      const updater = (prev: WorkflowRow[]) =>
        prev.map((row) =>
          row.stageId === stageId
            ? { ...row, assigned: row.assigned.filter((a) => a.user_id !== user_id) }
            : row
        );
      setRows(updater);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to remove assignee");
    } finally {
      setRemovingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleAddAssignment = async (stageId: number, user: OrgUser) => {
    const key = `${stageId}-${user.user_id}:${user.org_id}`;
    setAddingKey(key);
    try {
      await adminAddWorkflowStageMember(stageId, trialId, [
        { user_id: user.user_id, org_id: user.org_id },
      ]);
      const newAssignee: WorkflowAssignee = {
        user_id: user.user_id,
        org_id: user.org_id,
        name: user.name || user.full_name || `User ${user.user_id}`,
        org_name: user.org_name,
      };
      const updater = (prev: WorkflowRow[]) =>
        prev.map((row) =>
          row.stageId === stageId
            ? { ...row, assigned: [...row.assigned, newAssignee] }
            : row
        );
      setRows(updater);
      setActiveRowStageId(null);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add assignee");
    } finally {
      setAddingKey(null);
    }
  };

  const toggleAddAssignee = (stageId: number) => {
    setActiveRowStageId((prev) => (prev === stageId ? null : stageId));
    setPerRowSearch("");
    setPerRowOrgUsers([]);
    setPerRowPage(0);
    setPerRowHasNext(false);
  };

  const handlePerRowScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (isPerRowUsersLoading || isPerRowLoadingMore || !perRowHasNext) return;
    const target = event.currentTarget;
    if (target.scrollTop + target.clientHeight >= target.scrollHeight - 8) {
      loadPerRowOrgUsers(perRowPage + 1, true, perRowSearch);
    }
  };

  // ── Bulk handlers ─────────────────────────────────────────────────────────

  const handleBulkAddUser = async (user: OrgUser) => {
    if (selectedStageIds.length === 0) return;
    setIsBulkAddOpen(false);
    setIsBulkLoading(true);
    setBulkLoadingId("bulk-add");
    try {
      await adminBulkAddWorkflowStageMembers({
        trial_id: trialId,
        stage_ids: selectedStageIds,
        members: [{ user_id: user.user_id, org_id: user.org_id }],
      });
      const newAssignee: WorkflowAssignee = {
        user_id: user.user_id,
        org_id: user.org_id,
        name: user.name || user.full_name || `User ${user.user_id}`,
        org_name: user.org_name,
      };
      const updater = (prev: WorkflowRow[]) =>
        prev.map((row) =>
          selectedStageIds.includes(row.stageId)
            ? {
              ...row,
              assigned: row.assigned.some(
                (a) => a.user_id === user.user_id && a.org_id === user.org_id
              )
                ? row.assigned
                : [...row.assigned, newAssignee],
            }
            : row
        );
      setRows(updater);
      showSuccessToast(
        `Added ${user.name || "user"} to ${selectedStageIds.length} stage(s)`
      );
      setSelectedRows({});
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to bulk add user");
    } finally {
      setIsBulkLoading(false);
      setBulkLoadingId(null);
    }
  };

  const handleBulkAddTeam = async (team: ApiTeam) => {
    if (selectedStageIds.length === 0 || team.members.length === 0) return;
    setIsBulkAddOpen(false);
    setIsBulkLoading(true);
    setBulkLoadingId("bulk-add");
    try {
      const members = (team.members as ApiTeamMember[]).map((m) => ({
        user_id: m.user_id,
        org_id: m.org_id,
      }));
      await adminBulkAddWorkflowStageMembers({
        trial_id: trialId,
        stage_ids: selectedStageIds,
        members,
      });
      showSuccessToast(
        `Added ${team.name} (${members.length} member${members.length !== 1 ? "s" : ""}) to ${selectedStageIds.length} stage(s)`
      );
      await loadData();
      setSelectedRows({});
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to bulk add team members");
    } finally {
      setIsBulkLoading(false);
      setBulkLoadingId(null);
    }
  };

  const handleBulkRemoveAll = async () => {
    if (selectedStageIds.length === 0) return;
    setIsBulkRemoveOpen(false);

    const lookupRows = filteredData.length > 0 ? filteredData : rows;
    const selectedRowObjects = lookupRows.filter((row) => selectedRows[row.id]);
    const membersMap = new Map<string, { user_id: number; org_id: number }>();
    selectedRowObjects.forEach((row) =>
      row.assigned.forEach((a) =>
        membersMap.set(`${a.user_id}:${a.org_id}`, { user_id: a.user_id, org_id: a.org_id })
      )
    );
    const members = Array.from(membersMap.values());

    if (members.length === 0) {
      showSuccessToast("No assignments to remove from selected stages");
      return;
    }

    setIsBulkLoading(true);
    setBulkLoadingId("bulk-remove");
    try {
      await adminBulkRemoveWorkflowStageMembers({
        trial_id: trialId,
        stage_ids: selectedStageIds,
        members,
      });
      const updater = (prev: WorkflowRow[]) =>
        prev.map((row) =>
          selectedStageIds.includes(row.stageId) ? { ...row, assigned: [] } : row
        );
      setRows(updater);
      showSuccessToast(
        `Removed all assignments from ${selectedStageIds.length} stage(s)`
      );
      setSelectedRows({});
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to bulk remove assignments");
    } finally {
      setIsBulkLoading(false);
      setBulkLoadingId(null);
    }
  };

  // ── Filter helpers ────────────────────────────────────────────────────────

  /** Extract numeric IDs from the current filter values for a server-side request. */
  const extractFilterIds = (currentFilters: FilterField[]) => {
    const get = (key: string) => currentFilters.find((f) => f.key === key)?.value || "";
    const moduleVal      = get("module");
    const deliverableVal = get("deliverable");
    const sectionVal     = get("section");
    const stageVal       = get("stage");
    return {
      module_ids:      moduleVal      ? [Number(moduleVal)]      : undefined,
      deliverable_ids: deliverableVal ? [Number(deliverableVal)] : undefined,
      section_ids:     sectionVal     ? [Number(sectionVal)]     : undefined,
      stage_ids:       stageVal       ? [Number(stageVal)]       : undefined,
    };
  };

  /**
   * Recompute cascaded options for all four filters based on the current
   * selection values and the raw hierarchy data.
   */
  const withCascadedOptions = (
    currentFilters: FilterField[],
    moduleVal:      string,
    deliverableVal: string,
    sectionVal:     string
  ): FilterField[] => {
    const delOpts = rawDeliverables
      .filter((d) => !moduleVal || d.module_id === Number(moduleVal))
      .map((d) => ({ label: d.name, value: String(d.id) }));

    const secOpts = rawSections
      .filter((s) => {
        if (moduleVal      && s.module_id      !== Number(moduleVal))      return false;
        if (deliverableVal && s.deliverable_id !== Number(deliverableVal)) return false;
        return true;
      })
      .map((s) => ({ label: s.name, value: String(s.id) }));

    const stgOpts = rawStages
      .filter((st) => {
        if (moduleVal      && st.module_id      !== Number(moduleVal))      return false;
        if (deliverableVal && st.deliverable_id !== Number(deliverableVal)) return false;
        if (sectionVal     && st.section_id     !== Number(sectionVal))     return false;
        return true;
      })
      .map((st) => ({ label: st.name, value: String(st.id) }));

    return currentFilters.map((f) => {
      switch (f.key) {
        case "module":      return { ...f, options: rawModules.map((m)  => ({ label: m.name,  value: String(m.id)  })) };
        case "deliverable": return { ...f, options: delOpts };
        case "section":     return { ...f, options: secOpts };
        case "stage":       return { ...f, options: stgOpts };
        default:            return f;
      }
    });
  };

  // ── Filter handlers ───────────────────────────────────────────────────────

  const handleFilterChange = (newFilters: FilterField[]) => {
    const prevGet = (key: string) => filters.find((f) => f.key === key)?.value || "";
    const newGet  = (key: string) => newFilters.find((f) => f.key === key)?.value || "";

    const prevModule      = prevGet("module");
    const prevDeliverable = prevGet("deliverable");
    const prevSection     = prevGet("section");

    const newModule      = newGet("module");
    const newDeliverable = newGet("deliverable");
    const newSection     = newGet("section");

    let updated = [...newFilters];

    if (newModule !== prevModule) {
      // Module changed → clear and recompute downstream
      updated = updated.map((f) => {
        if (f.key === "deliverable" || f.key === "section" || f.key === "stage")
          return { ...f, value: "" };
        return f;
      });
      updated = withCascadedOptions(updated, newModule, "", "");
    } else if (newDeliverable !== prevDeliverable) {
      // Deliverable changed → clear and recompute section + stage
      updated = updated.map((f) => {
        if (f.key === "section" || f.key === "stage") return { ...f, value: "" };
        return f;
      });
      updated = withCascadedOptions(updated, newModule, newDeliverable, "");
    } else if (newSection !== prevSection) {
      // Section changed → clear and recompute stage
      updated = updated.map((f) => {
        if (f.key === "stage") return { ...f, value: "" };
        return f;
      });
      updated = withCascadedOptions(updated, newModule, newDeliverable, newSection);
    }

    setFilters(updated);
  };

  const handleApplyFilters = () => fetchStages(extractFilterIds(filters));

  const handleResetFilters = () => {
    const reset = withCascadedOptions(
      filters.map((f) => ({ ...f, value: "" })),
      "", "", ""
    );
    setFilters(reset);
    fetchStages();
  };

  const handleRemoveFilter = (key: string) => {
    const cleared = filters.map((f) => (f.key === key ? { ...f, value: "" } : f));
    const moduleVal      = cleared.find((f) => f.key === "module")?.value      || "";
    const deliverableVal = cleared.find((f) => f.key === "deliverable")?.value || "";
    const sectionVal     = cleared.find((f) => f.key === "section")?.value     || "";
    const updated = withCascadedOptions(cleared, moduleVal, deliverableVal, sectionVal);
    setFilters(updated);
    fetchStages(extractFilterIds(updated));
  };

  const handleRowSelectionChange = (newSelectedRows: Record<number, boolean>) => {
    setSelectedRows(
      Object.fromEntries(
        Object.entries(newSelectedRows).filter(([, v]) => v === true)
      )
    );
  };

  // ── Columns ───────────────────────────────────────────────────────────────

  const columns = [
    {
      label: "Section",
      accessor: "sectionPath",
      renderCell: (row: WorkflowRow) => (
        <span className="text-sm text-gray-700">{row.sectionPath}</span>
      ),
    },
    {
      label: "Stage",
      accessor: "stage",
      renderCell: (row: WorkflowRow) => (
        <span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-700">
          {row.stage}
        </span>
      ),
      width: "140px",
    },
    {
      label: "Assigned To",
      accessor: "assigned",
      renderCell: (row: WorkflowRow) => (
        <div className="flex flex-wrap items-center gap-2">
          {row.assigned.length === 0 ? (
            <span className="text-xs text-gray-400">—</span>
          ) : (
            row.assigned.map((assignee) => (
              <span
                key={`${assignee.user_id}:${assignee.org_id}`}
                className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
              >
                <UserOutlined className="text-[10px] text-blue-500" />
                <span>
                  {assignee.name}
                  {assignee.org_name ? (
                    <span className="text-gray-400">{` (${assignee.org_name})`}</span>
                  ) : null}
                </span>
                {removingKeys[`${row.stageId}-${assignee.user_id}`] ? (
                  <span className="ml-1 text-gray-400">
                    <LoadingOutlined className="text-[10px] animate-spin" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveAssignment(row.stageId, assignee.user_id, assignee.org_id)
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

          {/* Per-row Add button */}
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

            {activeRowStageId === row.stageId && (
              <div
                ref={dropdownMenuRef}
                style={dropdownStyle}
                className="rounded-xl border border-gray-200 bg-white shadow-lg"
              >
                <div className="p-2">
                  <TextField
                    placeholder="Search..."
                    value={perRowSearch}
                    onChange={(e) => setPerRowSearch(e.target.value)}
                    variant="primary"
                    className="w-full"
                    icon={<SearchOutlined />}
                  />
                </div>
                <div
                  className="max-h-48 overflow-y-auto border-t border-gray-100 py-1"
                  onScroll={handlePerRowScroll}
                >
                  {isPerRowUsersLoading ? (
                    <div className="flex justify-center px-3 py-2">
                      <Spin size="small" />
                    </div>
                  ) : availableAssignees.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-gray-500">
                      No matches found.
                    </div>
                  ) : (
                    <>
                      {availableAssignees.map((user) => {
                        const isAdding =
                          addingKey === `${row.stageId}-${user.user_id}:${user.org_id}`;
                        return (
                          <button
                            key={`${user.user_id}:${user.org_id}`}
                            type="button"
                            onClick={() => handleAddAssignment(row.stageId, user)}
                            disabled={addingKey !== null}
                            className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                          >
                            {isAdding ? (
                              <LoadingOutlined className="animate-spin text-blue-500 mt-0.5" />
                            ) : (
                              <PlusOutlined className="text-blue-500 mt-0.5" />
                            )}
                            <span className="flex flex-col">
                              <span>
                                {user.name || user.full_name || `User ${user.user_id}`}
                                {user.email ? (
                                  <span className="text-gray-400">{` (${user.email})`}</span>
                                ) : null}
                              </span>
                              {user.org_name ? (
                                <span className="text-[10px] text-gray-400">
                                  {user.org_name}
                                </span>
                              ) : null}
                            </span>
                          </button>
                        );
                      })}
                      {isPerRowLoadingMore && (
                        <div className="flex justify-center px-3 py-2">
                          <Spin size="small" />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  // ── Render ────────────────────────────────────────────────────────────────

  const hasSelection = selectedStageIds.length > 0;

  // Bulk-action split button — passed as headerActions so it renders inside
  // the Table's own header row, visually identical to ActionButtons in site-curation.
  const bulkActionsNode = (
    <div
      ref={bulkContainerRef}
      className="flex flex-col items-end space-y-3 relative"
    >
      <div className="flex items-center gap-3">
        {hasSelection && (
          <span className="text-sm text-gray-500 whitespace-nowrap">
            {selectedStageIds.length} selected
          </span>
        )}

        {/* Split button: mirrors ActionButtons exactly */}
        <div className="flex items-stretch">
          <Button
            variant="primary"
            title="Bulk Add"
            disabled={!hasSelection || isBulkLoading}
            onClick={() => {
              setIsBulkAddOpen((v) => !v);
              setIsBulkRemoveOpen(false);
            }}
            norightborder={true}
          />
          <Button
            variant="primary"
            title=""
            disabled={!hasSelection || isBulkLoading}
            onClick={() => {
              setIsBulkRemoveOpen((v) => !v);
              setIsBulkAddOpen(false);
            }}
            endIcon={
              isBulkLoading ? (
                <Spin size="small" color="#007BFF" />
              ) : (
                <DownOutlined />
              )
            }
            noleftborder={true}
            className="min-w-0 w-9 px-2"
            noGap={true}
          />
        </div>
      </div>

      {/* Bulk Add dropdown — same absolute positioning as ActionButtons popover */}
      {isBulkAddOpen && (
        <div className="absolute top-10 right-0 z-40">
          <BulkAddDropdown
            teams={teams}
            isBulkLoading={isBulkLoading}
            onSelectUser={handleBulkAddUser}
            onSelectTeam={handleBulkAddTeam}
          />
        </div>
      )}

      {/* Bulk Remove dropdown */}
      {isBulkRemoveOpen && (
        <div className="absolute top-10 right-0 z-40 w-52 rounded-[10px] border border-gray-200 bg-white shadow-lg overflow-hidden">
          <button
            type="button"
            disabled={isBulkLoading}
            onClick={handleBulkRemoveAll}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Remove All Assignments
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 min-h-0">
      <Table
        id="workflow-stage-assignments-table"
        columns={columns}
        data={rows}
        loading={isLoading}
        filters={filters}
        pagination={pagination}
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
        selectableRows={true}
        selectedRows={selectedRows}
        onRowSelectionChange={handleRowSelectionChange}
        onFilteredDataChange={setFilteredData}
        headerActions={bulkActionsNode}
      />
    </div>
  );
}
