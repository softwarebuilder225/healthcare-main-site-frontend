"use client";
import React from "react";
import { LayoutGrid } from "lucide-react";
import Modal from "@/components/ui/Modal";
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
  if (!app) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="App Details"
      headerIcon={<LayoutGrid className="h-5 w-5" />}
      size="lg"
      bodyClassName="p-6"
      footer={
        <Button
          title="Close"
          variant="tertiary"
          onClick={onClose}
          className="rounded-full px-6"
        />
      }
    >
      <div className="space-y-4">
          {/* Organization Info */}
          <div className="bg-primary/5 p-4 rounded-lg">
            <h4 className="font-medium text-kitsa-navy mb-2">
              Organization Name:
            </h4>
            <p className="text-kitsa-navy">{organizationName}</p>
          </div>

          {/* App Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                App ID
              </label>
              <p className="text-foreground bg-background p-2 rounded">{app.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                App Name
              </label>
              <p className="text-foreground bg-background p-2 rounded">
                {app.app_name || "N/A"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                App Unique Name ID
              </label>
              <p className="text-foreground bg-background p-2 rounded">
                {app.app_uq_name_id || "N/A"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Access Level
              </label>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  app.access_level === "premium"
                    ? "bg-purple-100 text-purple-800"
                    : app.access_level === "basic"
                    ? "bg-primary/10 text-kitsa-navy"
                    : "bg-muted text-foreground"
                }`}
              >
                {app.access_level || "Unknown"}
              </span>
            </div>
          </div>

          {/* App Status */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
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
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Subscription Start
                  </label>
                  <p className="text-foreground bg-background p-2 rounded">
                    {new Date(app.subscription_start).toLocaleString()}
                  </p>
                </div>
              )}
              {app.subscription_end && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Subscription End
                  </label>
                  <p className="text-foreground bg-background p-2 rounded">
                    {new Date(app.subscription_end).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tags */}
          {app.tags && app.tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Tags
              </label>
              <div className="flex flex-wrap gap-1">
                {app.tags.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-muted text-foreground"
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
              <label className="block text-sm font-medium text-foreground mb-1">
                Notes
              </label>
              <p className="text-foreground bg-background p-2 rounded">
                {app.notes}
              </p>
            </div>
          )}

          {/* Raw App Data */}
          <div>
            <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">Raw App Data</h3>
            <div className="bg-background p-4 rounded-lg">
              <pre className="text-sm text-foreground whitespace-pre-wrap">
                {JSON.stringify(app, null, 2)}
              </pre>
            </div>
          </div>
      </div>
    </Modal>
  );
};

export default AppDetailModal;
