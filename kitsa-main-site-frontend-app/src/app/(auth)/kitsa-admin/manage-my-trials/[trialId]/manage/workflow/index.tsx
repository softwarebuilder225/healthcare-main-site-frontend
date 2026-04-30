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
  DownOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { showSuccessToast } from "@/components/ui/Toast";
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
import type { OrgWithUsers, OrgUser, ApiTeam } from "@/types/my-trial-manage";
import { AddBulkUserModal } from "./AddBulkUserModal";
import { RemoveBulkUserModal } from "./RemoveBulkUserModal";

// ─── Local types ──────────────────────────────────────────────────────────────

type WorkflowAssignee = {
  user_id: number;
  org_id: number;
  name: string;
  org_name?: string;
  email?: string;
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

type RawModule = { id: number; name: string };
type RawDeliverable = { id: number; module_id: number; name: string };
type RawSection = { id: number; module_id: number; deliverable_id: number; name: string };
type RawStage = { id: number; module_id: number; deliverable_id: number; section_id: number; name: string };

// ─── Main Component ───────────────────────────────────────────────────────────

interface WorkflowTabProps {
  setHeaderActions?: (node: React.ReactNode) => void;
}

export default function WorkflowTab({ setHeaderActions }: WorkflowTabProps = {}) {
  const params = useParams();
  const trialId = Number(params?.trialId);

  // ── Data ─────────────────────────────────────────────────────────────────
  const [rows, setRows] = useState<WorkflowRow[]>([]);
  const [filteredData, setFilteredData] = useState<WorkflowRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [orgUsers, setOrgUsers] = useState<OrgUser[]>([]);

  // ── Raw filter hierarchy (from workflow_stages_dashboard filter values) ───
  const [rawModules, setRawModules] = useState<RawModule[]>([]);
  const [rawDeliverables, setRawDeliverables] = useState<RawDeliverable[]>([]);
  const [rawSections, setRawSections] = useState<RawSection[]>([]);
  const [rawStages, setRawStages] = useState<RawStage[]>([]);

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
  const [isRemoveUsersDropdownOpen, setIsRemoveUsersDropdownOpen] = useState(false);
  const [isAddUsersModalOpen, setIsAddUsersModalOpen] = useState(false);
  const [isRemoveUsersModalOpen, setIsRemoveUsersModalOpen] = useState(false);
  const [addUsersLoading, setAddUsersLoading] = useState(false);
  const [removeUsersLoading, setRemoveUsersLoading] = useState(false);
  const bulkContainerRef = useRef<HTMLDivElement | null>(null);

  // ── Filters ───────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<FilterField[]>([
    { key: "module", label: "Module", chipLabel: "Module", type: "select" as const, value: "", options: [] },
    { key: "deliverable", label: "Deliverable", chipLabel: "Deliverable", type: "select" as const, value: "", options: [] },
    { key: "section", label: "Section", chipLabel: "Section", type: "select" as const, value: "", options: [] },
    { key: "stage", label: "Stage", chipLabel: "Stage", type: "select" as const, value: "", options: [] },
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

  const selectedRowObjects = useMemo(
    () =>
      (filteredData.length > 0 ? filteredData : rows).filter(
        (row) => selectedRows[row.id]
      ),
    [filteredData, rows, selectedRows]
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
    module_ids?: number[];
    deliverable_ids?: number[];
    section_ids?: number[];
    stage_ids?: number[];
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
        id: s.stage_id,
        stageId: s.stage_id,
        sectionPath: buildSectionPath(s),
        stage: s.stage_name,
        assigned: (s.assigned_members ?? []).map((m: any) => ({
          user_id: m.user_id,
          org_id: m.org_id,
          name: m.name || m.full_name || `User ${m.user_id}`,
          org_name: m.org_name,
          email: m.email,
        })),
        moduleName: s.module_name || "",
        deliverableName: s.deliverable_name || "",
        sectionName: s.section_name || "",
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

      const modules: RawModule[] = data?.modules ?? [];
      const deliverables: RawDeliverable[] = data?.deliverables ?? [];
      const sections: RawSection[] = data?.sections ?? [];
      const stages: RawStage[] = data?.stages ?? [];

      setRawModules(modules);
      setRawDeliverables(deliverables);
      setRawSections(sections);
      setRawStages(stages);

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

  // ── Fetch users for bulk Add Users modal (via adminListTeams members) ───────

  const fetchOrgUsers = useCallback(async () => {
    if (!trialId) return;
    try {
      const teamsData = await adminListTeams(trialId, true).catch(() => null);
      if (!teamsData) return;

      const teamsList: ApiTeam[] = Array.isArray(teamsData?.teams)
        ? teamsData.teams
        : Array.isArray(teamsData)
          ? teamsData
          : [];

      const seen = new Set<string>();
      const users: OrgUser[] = [];

      for (const team of teamsList) {
        for (const member of team.members || []) {
          const k = `${member.user_id}:${member.org_id}`;
          if (!seen.has(k)) {
            seen.add(k);
            users.push({
              user_id: member.user_id,
              org_id: member.org_id,
              org_name: member.org_name,
              name: member.name || member.full_name || `User ${member.user_id}`,
              full_name: member.full_name,
              email: member.email || "",
            });
          }
        }
      }

      setOrgUsers(users);
    } catch (err) {
      console.error("Failed to load team users", err);
    }
  }, [trialId]);

  // ── Load all initial data ─────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    if (!trialId) return;
    try {
      await Promise.all([fetchStages(), fetchFilterValues(), fetchOrgUsers()]);
    } catch (err: any) {
      console.error("Failed to load workflow data:", err);
    }
  }, [trialId, fetchStages, fetchFilterValues, fetchOrgUsers]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Close remove-users dropdown on outside click ──────────────────────────

  useEffect(() => {
    if (!isRemoveUsersDropdownOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        bulkContainerRef.current &&
        !bulkContainerRef.current.contains(e.target as Node)
      ) {
        setIsRemoveUsersDropdownOpen(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsRemoveUsersDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [isRemoveUsersDropdownOpen]);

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
      console.error(err?.message || "Failed to remove assignee");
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
        email: user.email,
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
      console.error(err?.message || "Failed to add assignee");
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

  const handleConfirmAddUsers = async (
    members: { user_id: number; org_id: number }[]
  ) => {
    if (selectedStageIds.length === 0) return;

    setAddUsersLoading(true);
    try {
      await adminBulkAddWorkflowStageMembers({
        trial_id: trialId,
        stage_ids: selectedStageIds,
        members,
      });
      showSuccessToast(
        `Successfully added users to ${selectedStageIds.length} stage(s)`
      );
      setIsAddUsersModalOpen(false);
      setSelectedRows({});

      setAddUsersLoading(false);

      setIsLoading(true);
      await fetchStages(extractFilterIds(filters));
      setIsLoading(false);
    } catch (err: any) {
      throw new Error(err?.message || "Failed to add users to stages");
    } finally {
      setAddUsersLoading(false);
    }
  };

  const handleConfirmRemoveUsers = async (
    members: { user_id: number; org_id: number }[]
  ) => {
    if (selectedStageIds.length === 0) return;

    setRemoveUsersLoading(true);
    try {
      await adminBulkRemoveWorkflowStageMembers({
        trial_id: trialId,
        stage_ids: selectedStageIds,
        members,
      });
      showSuccessToast(
        `Successfully removed users from ${selectedStageIds.length} stage(s)`
      );
      setIsRemoveUsersModalOpen(false);
      setSelectedRows({});

      setRemoveUsersLoading(false);

      setIsLoading(true);
      await fetchStages(extractFilterIds(filters));
      setIsLoading(false);
    } catch (err: any) {
      throw new Error(err?.message || "Failed to remove users from stages");
    } finally {
      setRemoveUsersLoading(false);
    }
  };

  // ── Filter helpers ────────────────────────────────────────────────────────

  const extractFilterIds = (currentFilters: FilterField[]) => {
    const get = (key: string) => currentFilters.find((f) => f.key === key)?.value || "";
    const moduleVal = get("module");
    const deliverableVal = get("deliverable");
    const sectionVal = get("section");
    const stageVal = get("stage");
    return {
      module_ids: moduleVal ? [Number(moduleVal)] : undefined,
      deliverable_ids: deliverableVal ? [Number(deliverableVal)] : undefined,
      section_ids: sectionVal ? [Number(sectionVal)] : undefined,
      stage_ids: stageVal ? [Number(stageVal)] : undefined,
    };
  };

  const withCascadedOptions = (
    currentFilters: FilterField[],
    moduleVal: string,
    deliverableVal: string,
    sectionVal: string
  ): FilterField[] => {
    const delOpts = rawDeliverables
      .filter((d) => !moduleVal || d.module_id === Number(moduleVal))
      .map((d) => ({ label: d.name, value: String(d.id) }));

    const secOpts = rawSections
      .filter((s) => {
        if (moduleVal && s.module_id !== Number(moduleVal)) return false;
        if (deliverableVal && s.deliverable_id !== Number(deliverableVal)) return false;
        return true;
      })
      .map((s) => ({ label: s.name, value: String(s.id) }));

    const stgOpts = rawStages
      .filter((st) => {
        if (moduleVal && st.module_id !== Number(moduleVal)) return false;
        if (deliverableVal && st.deliverable_id !== Number(deliverableVal)) return false;
        if (sectionVal && st.section_id !== Number(sectionVal)) return false;
        return true;
      })
      .map((st) => ({ label: st.name, value: String(st.id) }));

    return currentFilters.map((f) => {
      switch (f.key) {
        case "module": return { ...f, options: rawModules.map((m) => ({ label: m.name, value: String(m.id) })) };
        case "deliverable": return { ...f, options: delOpts };
        case "section": return { ...f, options: secOpts };
        case "stage": return { ...f, options: stgOpts };
        default: return f;
      }
    });
  };

  // ── Filter handlers ───────────────────────────────────────────────────────

  const handleFilterChange = (newFilters: FilterField[]) => {
    const prevGet = (key: string) => filters.find((f) => f.key === key)?.value || "";
    const newGet = (key: string) => newFilters.find((f) => f.key === key)?.value || "";

    const prevModule = prevGet("module");
    const prevDeliverable = prevGet("deliverable");
    const prevSection = prevGet("section");

    const newModule = newGet("module");
    const newDeliverable = newGet("deliverable");
    const newSection = newGet("section");

    let updated = [...newFilters];

    if (newModule !== prevModule) {
      updated = updated.map((f) => {
        if (f.key === "deliverable" || f.key === "section" || f.key === "stage")
          return { ...f, value: "" };
        return f;
      });
      updated = withCascadedOptions(updated, newModule, "", "");
    } else if (newDeliverable !== prevDeliverable) {
      updated = updated.map((f) => {
        if (f.key === "section" || f.key === "stage") return { ...f, value: "" };
        return f;
      });
      updated = withCascadedOptions(updated, newModule, newDeliverable, "");
    } else if (newSection !== prevSection) {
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
    const moduleVal = cleared.find((f) => f.key === "module")?.value || "";
    const deliverableVal = cleared.find((f) => f.key === "deliverable")?.value || "";
    const sectionVal = cleared.find((f) => f.key === "section")?.value || "";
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
        <span className="text-sm text-foreground">{row.sectionPath}</span>
      ),
    },
    {
      label: "Stage",
      accessor: "stage",
      renderCell: (row: WorkflowRow) => (
        <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-semibold text-foreground">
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
            <span className="text-xs text-muted-foreground">—</span>
          ) : (
            row.assigned.map((assignee) => (
              <span
                key={`${assignee.user_id}:${assignee.org_id}`}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground"
              >
                <UserOutlined className="text-[10px] text-primary" />
                <span>
                  {assignee.name}
                  {assignee.org_name ? (
                    <span className="text-muted-foreground">{` (${assignee.org_name})`}</span>
                  ) : null}
                </span>
                {removingKeys[`${row.stageId}-${assignee.user_id}`] ? (
                  <span className="ml-1 text-muted-foreground">
                    <LoadingOutlined className="text-[10px] animate-spin" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveAssignment(row.stageId, assignee.user_id, assignee.org_id)
                    }
                    disabled={!!addingKey?.startsWith(`${row.stageId}-`)}
                    className="ml-1 text-muted-foreground hover:text-muted-foreground disabled:opacity-40"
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
              className="inline-flex items-center gap-1 text-xs font-medium text-primary disabled:opacity-40"
            >
              <PlusOutlined className="text-[10px]" /> Add
            </button>

            {activeRowStageId === row.stageId && (
              <div
                ref={dropdownMenuRef}
                style={dropdownStyle}
                className="rounded-xl border border-border bg-card shadow-lg"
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
                  className="max-h-48 overflow-y-auto border-t border-border py-1"
                  onScroll={handlePerRowScroll}
                >
                  {isPerRowUsersLoading ? (
                    <div className="flex justify-center px-3 py-2">
                      <Spin size="small" />
                    </div>
                  ) : availableAssignees.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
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
                            className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs text-foreground hover:bg-background disabled:opacity-50"
                          >
                            {isAdding ? (
                              <LoadingOutlined className="animate-spin text-primary mt-0.5" />
                            ) : (
                              <PlusOutlined className="text-primary mt-0.5" />
                            )}
                            <span className="flex flex-col">
                              <span>
                                {user.name || user.full_name || `User ${user.user_id}`}
                                {user.email ? (
                                  <span className="text-muted-foreground">{` (${user.email})`}</span>
                                ) : null}
                              </span>
                              {user.org_name ? (
                                <span className="text-[10px] text-muted-foreground">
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
  const isBulkLoading = addUsersLoading || removeUsersLoading;

  const bulkActionsNode = (
    <div ref={bulkContainerRef} className="flex items-center gap-2 relative">
      {/* Split pill: "Add Users" | chevron → "Remove Users" */}
      <div className="flex items-stretch">
        <button
          type="button"
          disabled={!hasSelection || isBulkLoading}
          onClick={() => {
            setIsRemoveUsersDropdownOpen(false);
            setIsAddUsersModalOpen(true);
          }}
          className="inline-flex items-center gap-1 h-7 pl-3.5 pr-2.5 rounded-l-full bg-primary/5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed border-r border-primary/20"
        >
          <PlusOutlined />
          Add Users
        </button>
        <button
          type="button"
          disabled={!hasSelection || isBulkLoading}
          onClick={() => setIsRemoveUsersDropdownOpen((v) => !v)}
          className="inline-flex items-center justify-center h-7 w-7 rounded-r-full bg-primary/5 text-xs text-primary hover:bg-primary/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isBulkLoading ? <Spin size="small" color="currentColor" /> : <DownOutlined />}
        </button>
      </div>

      {/* Remove Users dropdown */}
      {isRemoveUsersDropdownOpen && (
        <div className="absolute top-8 right-0 z-40 w-52 rounded-[10px] border border-border bg-card shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={() => {
              setIsRemoveUsersDropdownOpen(false);
              setIsRemoveUsersModalOpen(true);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-foreground hover:bg-muted"
          >
            Remove Users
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

      <AddBulkUserModal
        isOpen={isAddUsersModalOpen}
        onClose={() => setIsAddUsersModalOpen(false)}
        onConfirm={handleConfirmAddUsers}
        loading={addUsersLoading}
      />

      <RemoveBulkUserModal
        isOpen={isRemoveUsersModalOpen}
        onClose={() => setIsRemoveUsersModalOpen(false)}
        onConfirm={handleConfirmRemoveUsers}
        selectedRows={selectedRowObjects}
        loading={removeUsersLoading}
      />
    </div>
  );
}
