"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  UserOutlined,
  TeamOutlined,
  CloseOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import TextField from "@/components/ui/TextField";

type AssigneeType = "user" | "team";

type Assignee = {
  id: string;
  type: AssigneeType;
  name: string;
};

type WorkflowRow = {
  id: string;
  sectionPath: string;
  stage: string;
  assigned: Assignee[];
};

const mockAssignees: Assignee[] = [
  { id: "u-1", type: "user", name: "Dr. Sarah Chen" },
  { id: "u-2", type: "user", name: "James Wilson" },
  { id: "u-3", type: "user", name: "Maria Rodriguez" },
  { id: "u-4", type: "user", name: "David Kim" },
  { id: "u-5", type: "user", name: "Emily Zhang" },
  { id: "t-1", type: "team", name: "Regulatory Team" },
  { id: "t-2", type: "team", name: "Clinical Ops" },
  { id: "t-3", type: "team", name: "Safety Team" },
];

const mockRows: WorkflowRow[] = [
  {
    id: "row-1",
    sectionPath: "Regulatory Documents › Protocol Synopsis",
    stage: "Draft",
    assigned: [mockAssignees[0], mockAssignees[5]],
  },
  {
    id: "row-2",
    sectionPath: "Regulatory Documents › Protocol Synopsis",
    stage: "Review",
    assigned: [mockAssignees[1]],
  },
  {
    id: "row-3",
    sectionPath: "Regulatory Documents › Protocol Synopsis",
    stage: "Approved",
    assigned: [],
  },
  {
    id: "row-4",
    sectionPath: "Regulatory Documents › Protocol › Objectives & Endpoints",
    stage: "Draft",
    assigned: [mockAssignees[2], mockAssignees[0]],
  },
  {
    id: "row-5",
    sectionPath: "Regulatory Documents › Protocol › Objectives & Endpoints",
    stage: "Review",
    assigned: [],
  },
  {
    id: "row-6",
    sectionPath: "Regulatory Documents › Protocol › Objectives & Endpoints",
    stage: "Approved",
    assigned: [],
  },
  {
    id: "row-7",
    sectionPath: "Regulatory Documents › Protocol › Eligibility Criteria",
    stage: "Draft",
    assigned: [],
  },
  {
    id: "row-8",
    sectionPath: "Regulatory Documents › Protocol › Eligibility Criteria",
    stage: "Review",
    assigned: [],
  },
  {
    id: "row-9",
    sectionPath: "Regulatory Documents › Protocol › Eligibility Criteria",
    stage: "Approved",
    assigned: [],
  },
  {
    id: "row-10",
    sectionPath: "Regulatory Documents › Protocol › Study Design",
    stage: "Draft",
    assigned: [mockAssignees[0]],
  },
  {
    id: "row-11",
    sectionPath: "Regulatory Documents › Protocol › Study Design",
    stage: "Review",
    assigned: [],
  },
  {
    id: "row-12",
    sectionPath: "Regulatory Documents › Protocol › Study Design",
    stage: "Approved",
    assigned: [],
  },
];

export default function WorkflowTab() {
  const [rows, setRows] = useState<WorkflowRow[]>(() => mockRows);
  const [activeRowId, setActiveRowId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeRow = rows.find((row) => row.id === activeRowId) || null;

  const availableAssignees = useMemo(() => {
    if (!activeRow) return [];
    const assignedIds = new Set(activeRow.assigned.map((item) => item.id));
    const kw = searchValue.toLowerCase().trim();
    return mockAssignees.filter((assignee) => {
      if (assignedIds.has(assignee.id)) return false;
      if (!kw) return true;
      return assignee.name.toLowerCase().includes(kw);
    });
  }, [activeRow, searchValue]);

  const handleRemoveAssignment = (rowId: string, assigneeId: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            assigned: row.assigned.filter((item) => item.id !== assigneeId),
          }
          : row
      )
    );
  };

  const handleAddAssignment = (rowId: string, assignee: Assignee) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
            ...row,
            assigned: [...row.assigned, assignee],
          }
          : row
      )
    );
  };

  const toggleAddAssignee = (rowId: string) => {
    setActiveRowId((prev) => (prev === rowId ? null : rowId));
    setSearchValue("");
  };

  useEffect(() => {
    if (!activeRowId) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      const container = dropdownRefs.current[activeRowId];
      if (container && target && !container.contains(target)) {
        setActiveRowId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveRowId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeRowId]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-5 py-4">
        <div className="text-base font-semibold text-gray-900">
          Workflow Stage Assignments
        </div>
      </div>

      <div className="overflow-hidden">
        <div className="grid grid-cols-[1.8fr_140px_1.6fr] items-center border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600">
          <div>Section</div>
          <div>Stage</div>
          <div>Assigned To</div>
        </div>

        <div className="divide-y divide-gray-200">
          {rows.map((row) => (
            <div
              key={row.id}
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
                        key={assignee.id}
                        className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                      >
                        {assignee.type === "team" ? (
                          <TeamOutlined className="text-[10px] text-emerald-500" />
                        ) : (
                          <UserOutlined className="text-[10px] text-blue-500" />
                        )}
                        <span>{assignee.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAssignment(row.id, assignee.id)}
                          className="ml-1 text-gray-400 hover:text-gray-600"
                          aria-label="Remove assignee"
                        >
                          <CloseOutlined className="text-[10px]" />
                        </button>
                      </span>
                    ))
                  )}

                  <div
                    className="relative"
                    ref={(node) => {
                      dropdownRefs.current[row.id] = node;
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAddAssignee(row.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600"
                    >
                      <PlusOutlined className="text-[10px]" /> Add
                    </button>

                    {activeRowId === row.id ? (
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
                            availableAssignees.map((assignee) => (
                              <button
                                key={assignee.id}
                                type="button"
                                onClick={() => handleAddAssignment(row.id, assignee)}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                              >
                                {assignee.type === "team" ? (
                                  <TeamOutlined className="text-emerald-500" />
                                ) : (
                                  <UserOutlined className="text-blue-500" />
                                )}
                                <span>{assignee.name}</span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
