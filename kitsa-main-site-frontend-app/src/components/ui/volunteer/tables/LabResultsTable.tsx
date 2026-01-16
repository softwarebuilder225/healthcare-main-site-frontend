import React from "react";
import ResultsTable from "./ResultsTable";
import { LabResultItem } from "@/types/volunteers";

interface LabResultsTableProps {
  data: LabResultItem[];
  searchText?: string;
  code: string;
}

const LabResultsTable: React.FC<LabResultsTableProps> = ({
  data,
  searchText,
  code,
}) => {
  const columns = [
    {
      accessor: "lb_start_date",
      name: "Date",
      highlight: true,
    },
    {
      accessor: "lb_name",
      name: code,
      highlight: true,
    },
    {
      accessor: "lb_result_value",
      name: "Value",
      highlight: true,
    },
    {
      accessor: "lb_result_unit",
      name: "Unit",
      highlight: true,
    },
    {
      accessor: "lb_category",
      name: "Category",
      highlight: true,
    },
    {
      accessor: "lb_status",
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

export default LabResultsTable;
