"use client";
import React from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { DownloadOutlined } from "@ant-design/icons";

interface FormDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: any;
}

const FormDetailModal: React.FC<FormDetailModalProps> = ({
  isOpen,
  onClose,
  form,
}) => {
  if (!form) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      customHeader={
        <div className="flex items-center gap-3 w-full">
          <h3 className="text-xl font-semibold text-gray-900 flex-1">
            Form Details
          </h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {form.version}
          </span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100 ml-2"
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      }
      size="xl"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            title="Download"
            endIcon={<DownloadOutlined />}
            onClick={() => {
              // TODO: Implement download functionality
              console.log("Download form:", form.fileUrl);
            }}
            className="px-6 py-2"
          />
          <Button title="Close" onClick={onClose} className="px-6 py-2" />
        </div>
      }
    >
      <div className="px-6 py-6">
        <div className="space-y-6">
          {/* Form Title */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Title
            </label>
            <p className="text-base text-gray-900 font-medium">{form.title}</p>
          </div>

          {/* Version */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Version
            </label>
            <p className="text-base text-gray-900">{form.version}</p>
          </div>

          {/* Upload Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Uploaded Date
              </label>
              <p className="text-base text-gray-900">
                {formatDate(form.uploadedAt)}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Uploaded By
              </label>
              <p className="text-base text-gray-900">{form.uploadedBy}</p>
            </div>
          </div>

          {/* File Information */}
          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">
              File Information
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {form.title}.pdf
                    </p>
                    <p className="text-xs text-gray-500">PDF Document</p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  title="Download"
                  size="small"
                  endIcon={<DownloadOutlined />}
                  onClick={() => {
                    // TODO: Implement download functionality
                    console.log("Download form:", form.fileUrl);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Description
            </label>
            <p className="text-sm text-gray-700">
              This is a site feasibility form that assesses the capability and
              readiness of a clinical site to participate in the trial.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default FormDetailModal;