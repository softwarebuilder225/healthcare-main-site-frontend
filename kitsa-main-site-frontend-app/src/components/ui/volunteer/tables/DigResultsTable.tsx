import React from "react";
import ResultsTable from "./ResultsTable";

interface DigResultRecord {
  effective_date_time?: string;
  code_text?: string;
  status?: string;
  issued?: string;
  [key: string]: any;
}

interface DigResultsTableProps {
  data: DigResultRecord[];
  searchText?: string;
}

const DigResultsTable: React.FC<DigResultsTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "effective_date_time",
      name: "Effective DateTime",
      highlight: true,
    },
    {
      accessor: "code_text",
      name: "Report Name",
      highlight: true,
    },
    {
      accessor: "status",
      name: "Status",
      highlight: true,
    },
    {
      accessor: "issued",
      name: "Issued",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default DigResultsTable;
