"use client";

import React, { useEffect, useMemo, useState } from "react";

import Button from "@/components/ui/Button";
import ChipItems from "@/components/ui/ChipItems";
import Modal from "@/components/ui/Modal";
import Spin from "@/components/ui/Spin";
import Table from "@/components/ui/table/Table";

import type { FilterField } from "@/types";
import type { FeasibilityFormQuestionListItem } from "@/app/api/site-selection";

type QuestionBankModalProps = {
  isOpen: boolean;
  onClose: () => void;
  questions: FeasibilityFormQuestionListItem[];
  loading?: boolean;
};

export default function QuestionBankModal({
  isOpen,
  onClose,
  questions,
  loading = false,
}: QuestionBankModalProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState("");

  const questionTypeOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const q of questions || []) {
      const t = String(q?.question_type ?? "").trim();
      if (t) seen.add(t);
    }
    return Array.from(seen)
      .sort((a, b) => a.localeCompare(b))
      .map((t) => ({ label: t, value: t }));
  }, [questions]);

  const defaultFilters = useMemo<FilterField[]>(
    () => [
      {
        key: "question_type",
        label: "Field Type",
        chipLabel: "Type",
        type: "select",
        value: "",
        options: questionTypeOptions,
      },
    ],
    [questionTypeOptions]
  );

  const [filters, setFilters] = useState<FilterField[]>(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterField[]>(defaultFilters);

  useEffect(() => {
    // Keep select options fresh if the question list changes.
    setFilters((prev) =>
      prev.map((f) =>
        f.key === "question_type" ? { ...f, options: questionTypeOptions } : f
      )
    );
    setAppliedFilters((prev) =>
      prev.map((f) =>
        f.key === "question_type" ? { ...f, options: questionTypeOptions } : f
      )
    );
  }, [questionTypeOptions]);

  useEffect(() => {
    if (!isOpen) return;
    // When reopening the modal, start on page 1.
    setPage(1);
    setSearch("");
  }, [isOpen]);

  useEffect(() => {
    // Search should always start from the first page.
    setPage(1);
  }, [search]);

  const handleApplyFilters = () => {
    setAppliedFilters(filters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setPage(1);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" ||
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete" ||
                f.type === "searchableautocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  const filteredQuestions = useMemo(() => {
    const searchTerm = String(search ?? "").trim().toLowerCase();
    const type = String(appliedFilters.find((f) => f.key === "question_type")?.value ?? "").trim();

    return (questions || []).filter((q) => {
      if (type && String(q.question_type ?? "").trim() !== type) return false;

      if (searchTerm) {
        const hay = [
          q.id,
          q.question_text,
          q.question_type,
          q.category,
          Array.isArray(q.tags) ? q.tags.join(" ") : "",
        ]
          .map((x) => String(x ?? ""))
          .join(" ")
          .toLowerCase();
        if (!hay.includes(searchTerm)) return false;
      }

      return true;
    });
  }, [questions, appliedFilters, search]);

  const total = filteredQuestions.length;
  const maxPage = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, maxPage);
  const pagedQuestions = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    return filteredQuestions.slice(start, end);
  }, [filteredQuestions, safePage, pageSize]);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const columns = useMemo(
    () => [
      {
        label: "Question ID",
        accessor: "id",
        sortable: true,
        searchable_columns: ["id", "question_text", "question_type", "category", "tags"],
      },
      {
        label: "Question",
        accessor: "question_text",
        sortable: true,
        searchable_columns: ["id", "question_text", "question_type", "category", "tags"],
      },
      {
        label: "Type",
        accessor: "question_type",
        sortable: true,
        searchable_columns: ["id", "question_text", "question_type", "category", "tags"],
      },
      {
        label: "Category",
        accessor: "category",
        sortable: true,
        searchable_columns: ["id", "question_text", "question_type", "category", "tags"],
        renderCell: (_row: FeasibilityFormQuestionListItem, value: any) => (
          <span className="text-foreground">{String(value ?? "")}</span>
        ),
      },
      {
        label: "Tags",
        accessor: "tags",
        searchable_columns: ["id", "question_text", "question_type", "category", "tags"],
        renderCell: (row: FeasibilityFormQuestionListItem) => (
          <ChipItems
            items={(row.tags || []).filter(Boolean)}
            chipColor="tag"
            size="small"
            truncate
            maxVisible={3}
          />
        ),
      },
    ],
    []
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Question Bank"
      size="3xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button title="Close" variant="tertiary" size="default" onClick={onClose} />
        </div>
      }
    >
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Spin size="medium" />
          </div>
        ) : questions.length === 0 ? (
          <div className="text-sm text-muted-foreground">No questions found.</div>
        ) : (
          <Table
            id="question-bank-table"
            columns={columns as any}
            data={pagedQuestions as any}
            loading={loading}
            searchValue={search}
            onSearch={setSearch}
            searchPlaceholder="Search"
            filters={filters}
            onFilterChange={(next) => setFilters(next)}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            pagination={{
              page: safePage,
              pageSize,
              total,
              onPageChange: (p) => setPage(p),
              onPageSizeChange: (size) => {
                setPageSize(size);
                setPage(1);
              },
            }}
            isColumnVisibilityEnabled={true}
          />
        )}
      </div>
    </Modal>
  );
}
