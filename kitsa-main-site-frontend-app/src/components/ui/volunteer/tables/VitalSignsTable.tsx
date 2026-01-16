import React from "react";
import ResultsTable from "./ResultsTable";
import { VitalSignItem } from "@/types/volunteers";

interface VitalSignsTableProps {
  data: VitalSignItem[];
  searchText?: string;
  code: string;
}

const VitalSignsTable: React.FC<VitalSignsTableProps> = ({
  data,
  searchText,
  code,
}) => {
  const columns = [
    {
      accessor: "vs_start_date",
      name: "Date",
      highlight: true,
    },
    {
      accessor: "vs_name",
      name: code,
      highlight: true,
    },
    {
      accessor: "vs_result_value",
      name: "Value",
      highlight: true,
    },
    {
      accessor: "vs_result_unit",
      name: "Unit",
      highlight: true,
    },
    {
      accessor: "vs_category",
      name: "Category",
      highlight: true,
    },
    {
      accessor: "vs_status",
      name: "Status",
      highlight: true,
    },
    // {
    //   accessor: "doc_reference",
    //   name: "Document Reference",
    //   highlight: true,
    // },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default VitalSignsTable;
