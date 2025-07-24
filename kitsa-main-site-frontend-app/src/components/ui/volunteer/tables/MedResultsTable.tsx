import React from "react";
import ResultsTable from "./ResultsTable";

interface MedicationRecord {
  med_start_date?: string;
  med_end_date?: string;
  med_code?: string;
  med_name?: string;
  med_dosage?: string;
  med_status?: string;
  [key: string]: any;
}

interface MedResultsTableProps {
  data: MedicationRecord[];
  searchText?: string;
}

const MedResultsTable: React.FC<MedResultsTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "med_start_date",
      name: "Start Date",
      highlight: true,
    },
    {
      accessor: "med_end_date",
      name: "End Date",
      highlight: true,
    },
    {
      accessor: "med_code",
      name: "Medication Code",
      highlight: true,
    },
    {
      accessor: "med_name",
      name: "Medication Name",
      highlight: true,
    },
    {
      accessor: "med_dosage",
      name: "Dosage",
      highlight: true,
    },
    {
      accessor: "med_status",
      name: "Status",
      highlight: true,
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default MedResultsTable;
