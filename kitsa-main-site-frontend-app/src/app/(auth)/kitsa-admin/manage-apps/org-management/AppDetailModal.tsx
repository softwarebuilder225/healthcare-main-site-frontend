"use client";
import React from "react";
import Button from "@/components/ui/Button";

// App Details Modal Component (for individual app details)
interface AppDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  app: any;
  organizationName: string;
}

const AppDetailModal: React.FC<AppDetailModalProps> = ({
  isOpen,
  onClose,
  app,
  organizationName,
}) => {
  if (!isOpen || !app) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gray-50 rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <h3 className="text-lg font-semibold text-gray-900">App Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Organization Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">
              Organization Name:
            </h4>
            <p className="text-blue-800">{organizationName}</p>
          </div>

          {/* App Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                App ID
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">{app.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                App Name
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {app.app_name || "N/A"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                App Unique Name ID
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {app.app_uq_name_id || "N/A"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Access Level
              </label>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  app.access_level === "premium"
                    ? "bg-purple-100 text-purple-800"
                    : app.access_level === "basic"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {app.access_level || "Unknown"}
              </span>
            </div>
          </div>

          {/* App Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                app.is_active
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {app.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Subscription Information */}
          {(app.subscription_start || app.subscription_end) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {app.subscription_start && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subscription Start
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-2 rounded">
                    {new Date(app.subscription_start).toLocaleString()}
                  </p>
                </div>
              )}
              {app.subscription_end && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subscription End
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-2 rounded">
                    {new Date(app.subscription_end).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tags */}
          {app.tags && app.tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <div className="flex flex-wrap gap-1">
                {app.tags.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {app.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {app.notes}
              </p>
            </div>
          )}

          {/* Raw App Data */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Raw App Data</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(app, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end">
          <Button title="Close" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};

export default AppDetailModal;
