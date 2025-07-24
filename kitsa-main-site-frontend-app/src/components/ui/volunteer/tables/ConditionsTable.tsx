import React from "react";
import ResultsTable from "./ResultsTable";

interface ConditionRecord {
  onset_date_time?: string;
  code_coding?: string;
  verification_status_coding?: string;
  clinical_status_coding?: string;
  [key: string]: any;
}

interface ConditionsTableProps {
  data: ConditionRecord[];
  searchText?: string;
}

const ConditionsTable: React.FC<ConditionsTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "onset_date_time",
      name: "DateTime",
      highlight: true,
    },
    {
      accessor: "code_coding",
      name: "Condition",
      highlight: true,
    },
    {
      accessor: "verification_status_coding",
      name: "Verification Status",
      highlight: true,
    },
    {
      accessor: "clinical_status_coding",
      name: "Clinical Status",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default ConditionsTable;
