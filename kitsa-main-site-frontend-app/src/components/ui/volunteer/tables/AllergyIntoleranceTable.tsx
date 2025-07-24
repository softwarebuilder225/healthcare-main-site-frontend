import React from "react";
import ResultsTable from "./ResultsTable";

interface ClinicalStatusCoding {
  code: string;
  [key: string]: any;
}

interface AllergyIntoleranceRecord {
  code_text?: string;
  clinical_status_coding?: ClinicalStatusCoding[] | string;
  criticality?: string;
  [key: string]: any;
}

interface AllergyIntoleranceTableProps {
  data: AllergyIntoleranceRecord[];
  searchText?: string;
}

const AllergyIntoleranceTable: React.FC<AllergyIntoleranceTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "code_text",
      name: "Name",
      highlight: true,
    },
    {
      accessor: "clinical_status_coding",
      name: "Clinical Status",
      render: (value: ClinicalStatusCoding[] | string) => {
        if (Array.isArray(value)) {
          return value.map(({ code }) => code).join(",");
        }
        return "";
      },
      highlight: true,
    },
    {
      accessor: "criticality",
      name: "Criticality",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default AllergyIntoleranceTable;
