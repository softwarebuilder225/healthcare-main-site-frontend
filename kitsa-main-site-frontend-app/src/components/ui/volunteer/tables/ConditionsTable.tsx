import React from "react";
import ResultsTable from "./ResultsTable";
import { ConditionResultItem } from "@/types/volunteers";

interface ConditionsTableProps {
  data: ConditionResultItem[];
  searchText?: string;
}

const ConditionsTable: React.FC<ConditionsTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "condition_start_date",
      name: "DateTime",
      highlight: true,
    },
    {
      accessor: "condition_code",
      name: "Condition",
      highlight: true,
    },
    {
      accessor: "condition_category",
      name: "Categirt",
      highlight: true,
    },
    {
      accessor: "condition_status",
      name: "Clinical Status",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default ConditionsTable;
