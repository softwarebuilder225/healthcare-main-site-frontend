"use client";

import React, { useMemo } from "react";

import Button from "@/components/ui/Button";
import ChipItems from "@/components/ui/ChipItems";
import Modal from "@/components/ui/Modal";
import Spin from "@/components/ui/Spin";
import Table from "@/components/ui/table/Table";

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
  const columns = useMemo(
    () => [
      {
        label: "Question ID",
        accessor: "id",
        sortable: true,
      },
      {
        label: "Question",
        accessor: "question_text",
        sortable: true,
      },
      {
        label: "Type",
        accessor: "question_type",
        sortable: true,
      },
      {
        label: "Category",
        accessor: "category",
        sortable: true,
        renderCell: (_row: FeasibilityFormQuestionListItem, value: any) => (
          <span className="text-gray-700">{String(value ?? "")}</span>
        ),
      },
      {
        label: "Tags",
        accessor: "tags",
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
          <div className="text-sm text-gray-600">No questions found.</div>
        ) : (
          <Table
            id="question-bank-table"
            columns={columns as any}
            isBasicTable={true}
            data={questions as any}
            loading={loading}
            filters={[]}
            onFilterChange={() => { }}
            onApplyFilters={() => { }}
            onResetFilters={() => { }}
            onRemoveFilter={() => { }}
            searchPlaceholder=""
            onSearch={() => { }}
            isColumnVisibilityEnabled={false}
          />
        )}
      </div>
    </Modal>
  );
}
