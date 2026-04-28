import React, { useState, useEffect } from "react";
import {
  FilePdfOutlined,
  FileZipOutlined,
  FileTextOutlined,
  FileUnknownOutlined,
  FileOutlined,
  CodeOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import ResultsTable from "./ResultsTable";
import { DocumentResultItem } from "@/types/volunteers";

interface DocumentsTableProps {
  data: DocumentResultItem[];
  downloading?: string[];
  searchText?: string;
  onClick: (record: DocumentResultItem) => void;
}

const DocumentsTable: React.FC<DocumentsTableProps> = ({
  data,
  downloading = [],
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

  const handleDocumentClick = (record: DocumentResultItem) => {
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

  const getFileIcon = (docType: string, s3_key: string) => {
    const fileExtension = (docType || "").toLowerCase();
    const iconProps = { style: { fontSize: 18 } };

    if (downloading.includes(s3_key)) return <LoadingOutlined {...iconProps} />;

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
      render: (fileType: string, record: DocumentResultItem) => {
        const isOpened = record.s3_key
          ? openedDocuments.has(record.s3_key)
          : false;
        return (
          <div
            role="button"
            tabIndex={0}
            className={`flex items-center cursor-pointer select-none ${
              isOpened ? "text-muted-foreground" : "text-primary"
            } hover:underline`}
            onClick={() => handleDocumentClick(record)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleDocumentClick(record);
              }
            }}
          >
            <span className="mr-2 flex items-center">
              {getFileIcon(fileType, record.s3_key)}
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
