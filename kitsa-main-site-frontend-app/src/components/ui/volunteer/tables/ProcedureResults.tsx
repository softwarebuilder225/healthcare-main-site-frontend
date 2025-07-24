import React from "react";
import ResultsTable from "./ResultsTable";

interface ProcedureRecord {
  code_coding?: string;
  status?: string;
  performed_date_time?: string;
  [key: string]: any;
}

interface ProcedureResultsProps {
  data: ProcedureRecord[];
  searchText?: string;
}

const ProcedureResults: React.FC<ProcedureResultsProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "code_coding",
      name: "Procedure",
      highlight: true,
    },
    {
      accessor: "status",
      name: "Status",
      highlight: true,
    },
    {
      accessor: "performed_date_time",
      name: "Performed At",
      highlight: false,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default ProcedureResults;
