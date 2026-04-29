import React from "react";
import { LoadingOutlined } from "@ant-design/icons";

interface DocumentInfo {
  s3_key: string;
  doc_filetype: string;
  doc_title?: string;
  doc_type?: string;
  doc_date?: string;
}

interface DocumentInfoBoxProps {
  document: DocumentInfo;
  isDownloading: boolean;
  onOpenDocument: (s3Key: string) => void;
}

const DocumentInfoBox: React.FC<DocumentInfoBoxProps> = ({
  document,
  isDownloading,
  onOpenDocument,
}) => {
  const { s3_key, doc_filetype, doc_title, doc_type, doc_date } = document;

  const hasMetadata = doc_title || doc_type || doc_date;

  return (
    <div className="mb-3 border border-border rounded-lg p-3 bg-card text-sm">
      {hasMetadata && (
        <table className="w-full mb-2 text-xs">
          <tbody>
            {doc_title && (
              <tr>
                <td className="font-semibold text-muted-foreground pr-3 py-0.5 w-24">
                  Title
                </td>
                <td className="text-foreground">{doc_title}</td>
              </tr>
            )}
            {doc_type && (
              <tr>
                <td className="font-semibold text-muted-foreground pr-3 py-0.5 w-24">
                  Type
                </td>
                <td className="text-foreground">{doc_type}</td>
              </tr>
            )}
            {doc_date && (
              <tr>
                <td className="font-semibold text-muted-foreground pr-3 py-0.5 w-24">
                  Date
                </td>
                <td className="text-foreground">{doc_date}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      <div
        role="button"
        tabIndex={0}
        className="flex items-center cursor-pointer select-none text-primary hover:underline"
        onClick={() => onOpenDocument(s3_key)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onOpenDocument(s3_key);
        }}
      >
        {isDownloading && (
          <span className="mr-2 flex items-center">
            <LoadingOutlined className="text-[#39e75f] text-sm" />
          </span>
        )}
        <span className="underline">{`View the source document (${doc_filetype})`}</span>
      </div>
    </div>
  );
};

export default DocumentInfoBox;
