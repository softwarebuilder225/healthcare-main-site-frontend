import React from "react";
import ResultsTable from "./ResultsTable";
import { AllergyIntoleranceItem } from "@/types/volunteers";

interface AllergyIntoleranceTableProps {
  data: AllergyIntoleranceItem[];
  searchText?: string;
}

const AllergyIntoleranceTable: React.FC<AllergyIntoleranceTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "alrgint_name",
      name: "Name",
      highlight: true,
    },
    {
      accessor: "alrgint_status",
      name: "Clinical Status",
      highlight: true,
    },
    {
      accessor: "alrgint_severity",
      name: "Criticality",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default AllergyIntoleranceTable;
