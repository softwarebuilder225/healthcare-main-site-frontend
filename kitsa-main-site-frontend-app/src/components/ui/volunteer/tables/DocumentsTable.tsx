import React, { useState, useEffect } from "react";
import {
  FilePdfOutlined,
  FileZipOutlined,
  FileTextOutlined,
  FileUnknownOutlined,
  FileOutlined,
  CodeOutlined,
} from "@ant-design/icons";
import ResultsTable from "./ResultsTable";

interface DocumentRecord {
  doc_title?: string;
  doc_date?: string;
  doc_type?: string;
  doc_category?: string;
  doc_status?: string;
  doc_filetype?: string;
  s3_key?: string;
  [key: string]: any;
}

interface DocumentsTableProps {
  data: DocumentRecord[];
  searchText?: string;
  onClick: (record: DocumentRecord) => void;
}

const DocumentsTable: React.FC<DocumentsTableProps> = ({
  data,
  searchText,
  onClick,
}) => {
  const [openedDocuments, setOpenedDocuments] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    const storedStatus = localStorage.getItem("document_opened_status");
    if (storedStatus) {
      setOpenedDocuments(new Set(JSON.parse(storedStatus)));
    }
  }, []);

  const handleDocumentClick = (record: DocumentRecord) => {
    if (!record.s3_key) return;
    const newOpenedDocuments = new Set(openedDocuments);
    newOpenedDocuments.add(record.s3_key);
    setOpenedDocuments(newOpenedDocuments);
    localStorage.setItem(
      "document_opened_status",
      JSON.stringify(Array.from(newOpenedDocuments))
    );
    onClick(record);
  };

  const getFileIcon = (docType?: string) => {
    const fileExtension = (docType || "").toLowerCase();
    const iconProps = { style: { fontSize: 18 } };
    switch (fileExtension) {
      case "application/pdf":
        return <FilePdfOutlined {...iconProps} />;
      case "text/xml":
        return <CodeOutlined {...iconProps} />;
      case "text/html":
        return <FileOutlined {...iconProps} />;
      case "zip":
        return <FileZipOutlined {...iconProps} />;
      case "txt":
        return <FileTextOutlined {...iconProps} />;
      default:
        return <FileUnknownOutlined {...iconProps} />;
    }
  };

  const columns = [
    {
      name: "Title",
      accessor: "doc_title",
      highlight: true,
    },
    {
      name: "Date",
      accessor: "doc_date",
      highlight: true,
    },
    {
      name: "Type",
      accessor: "doc_type",
      highlight: true,
    },
    {
      name: "Category",
      accessor: "doc_category",
      highlight: true,
    },
    {
      name: "Status",
      accessor: "doc_status",
      highlight: true,
    },
    {
      name: "File Type",
      accessor: "doc_filetype",
      render: (fileType: string, record: DocumentRecord) => {
        const isOpened = record.s3_key
          ? openedDocuments.has(record.s3_key)
          : false;
        return (
          <div
            role="button"
            tabIndex={0}
            className={`flex items-center cursor-pointer select-none ${
              isOpened ? "text-gray-500" : "text-blue-600"
            } hover:underline`}
            onClick={() => handleDocumentClick(record)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleDocumentClick(record);
              }
            }}
          >
            <span className="mr-2 flex items-center">
              {getFileIcon(fileType)}
            </span>
            <span className="underline">{fileType}</span>
          </div>
        );
      },
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default DocumentsTable;
