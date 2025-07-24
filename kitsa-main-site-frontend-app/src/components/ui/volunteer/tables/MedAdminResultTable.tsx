import React from "react";
import ResultsTable from "./ResultsTable";

interface DosageRecord {
  dose: {
    doses?: string;
    meds?: string;
    units?: string;
  };
  route?: string;
}

interface MedAdminRecord {
  medication?: string;
  dosage?: DosageRecord;
  recorded?: string;
  occurrence_date_time?: string;
  [key: string]: any;
}

interface MedAdminResultTableProps {
  data: MedAdminRecord[];
  searchText?: string;
}

const MedAdminResultTable: React.FC<MedAdminResultTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "medication",
      name: "Medication",
      highlight: true,
    },
    {
      accessor: "dosage",
      name: "Dosage",
      render: (record: DosageRecord) => {
        if (record === undefined || record === null) {
          return "";
        }
        const { dose: { doses = "", meds = "", units = "" } = {}, route = "" } =
          record;
        return `${doses} ${meds} ${units}(${route})`;
      },
      highlight: true,
    },
    {
      accessor: "recorded",
      name: "Recorded",
      highlight: true,
    },
    // {
    //   accessor: 'occurrence_date_time',
    //   name: 'Occurrence At',
    //   highlight: true
    // }
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default MedAdminResultTable;
