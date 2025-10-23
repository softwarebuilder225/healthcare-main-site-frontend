import React from "react";
import ResultsTable from "./ResultsTable";
import { ProcedureResultItem } from "@/types/volunteers";

interface ProcedureResultsProps {
  data: ProcedureResultItem[];
  searchText?: string;
}

const ProcedureResults: React.FC<ProcedureResultsProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "proc_code",
      name: "Procedure",
      highlight: true,
    },
    {
      accessor: "proc_status",
      name: "Status",
      highlight: true,
    },
    {
      accessor: "proc_start_date",
      name: "Performed At",
      highlight: false,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default ProcedureResults;
