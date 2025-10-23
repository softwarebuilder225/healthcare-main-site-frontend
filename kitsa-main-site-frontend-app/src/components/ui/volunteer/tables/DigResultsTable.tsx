import React from "react";
import ResultsTable from "./ResultsTable";
import { DiagnosticReportItem } from "@/types/volunteers";

interface DigResultsTableProps {
  data: DiagnosticReportItem[];
  searchText?: string;
}

const DigResultsTable: React.FC<DigResultsTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "report_start_date",
      name: "Effective DateTime",
      highlight: true,
    },
    {
      accessor: "report_name",
      name: "Report Name",
      highlight: true,
    },
    {
      accessor: "report_status",
      name: "Status",
      highlight: true,
    },
    {
      accessor: "report_end_date",
      name: "Issued",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default DigResultsTable;
