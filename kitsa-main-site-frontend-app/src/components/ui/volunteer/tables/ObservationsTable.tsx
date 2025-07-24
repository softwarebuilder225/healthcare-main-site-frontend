import React from "react";
import ResultsTable from "./ResultsTable";

interface ObservationRecord {
  effective_date_time?: string;
  code_coding?: string;
  value_quantity_value?: string | number;
  value_quantity_unit?: string;
  category?: string;
  status?: string;
  doc_reference?: string;
  [key: string]: any;
}

interface ObservationsTableProps {
  data: ObservationRecord[];
  searchText?: string;
  code: string;
}

const ObservationsTable: React.FC<ObservationsTableProps> = ({
  data,
  searchText,
  code,
}) => {
  const columns = [
    {
      accessor: "effective_date_time",
      name: "Date",
      highlight: true,
    },
    {
      accessor: "code_coding",
      name: code,
      highlight: true,
    },
    {
      accessor: "value_quantity_value",
      name: "Value",
      highlight: true,
    },
    {
      accessor: "value_quantity_unit",
      name: "Unit",
      highlight: true,
    },
    {
      accessor: "category",
      name: "Category",
      highlight: true,
    },
    {
      accessor: "status",
      name: "Status",
      highlight: true,
    },
    {
      accessor: "doc_reference",
      name: "Document Reference",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default ObservationsTable;
