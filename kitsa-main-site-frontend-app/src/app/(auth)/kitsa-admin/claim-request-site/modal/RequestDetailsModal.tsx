import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

// Validation schema
const approvalSchema = Yup.object({
  org_uq_id: Yup.string().required("Organization is required"),
  admin_contact: Yup.string()
    .required("Admin contact is required")
    .email("Must be a valid email address")
    .trim(),
});

// Define the form type
type ApprovalFormValues = {
  org_uq_id: string;
  admin_contact: string;
};

// Request Details Modal Component
export default function RequestDetailsModal({
  isOpen,
  onClose,
  claimData,
  allOrgs,
  onApprove,
}: {
  isOpen: boolean;
  onClose: () => void;
  claimData: any;
  allOrgs: any[];
  onApprove: (data: {
    org_uq_id: string;
    site_id: number;
    admin_contact: string;
  }) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ApprovalFormValues>({
    resolver: yupResolver(approvalSchema),
    defaultValues: {
      org_uq_id: "",
      admin_contact: "",
    },
    mode: "onChange",
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      reset({
        org_uq_id: "",
        admin_contact: claimData?.contact_email || "",
      });
    }
  }, [isOpen, reset, claimData]);

  const onSubmit = async (data: ApprovalFormValues) => {
    setLoading(true);
    try {
      await onApprove({
        org_uq_id: data.org_uq_id,
        site_id: claimData?.site_id,
        admin_contact: data.admin_contact,
      });
      showSuccessToast("Claim approved successfully!");
      onClose();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to approve claim");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      // TODO: Implement reject API call
      showSuccessToast("Claim rejected successfully!");
      onClose();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to reject claim");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative"
        style={{ zIndex: 51 }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Request Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div
          className="px-6 py-2 overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          <div>
            {/* Site Details Section */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#212121] dark:text-white mb-2">
                Site Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[10px]">
                <TextField
                  label="Site Name"
                  id="site_name"
                  placeholder="Site Name"
                  type="text"
                  value={claimData?.site_info?.locations?.[0]?.name || ""}
                  disabled
                  required
                />
                <TextField
                  label="Kitsa Profile URL"
                  id="kitsa_profile_url"
                  placeholder="Kitsa Profile URL"
                  type="text"
                  value={`${window.location.origin}/s/${claimData?.site_info?.profile_id}`}
                  disabled
                  required
                />
              </div>

              <div className="mb-4">
                <TextField
                  label="Address"
                  id="address"
                  placeholder="Address"
                  type="text"
                  value={
                    (claimData?.site_info?.locations?.[0]?.address || "") +
                    " " +
                    [
                      claimData?.site_info?.locations?.[0]?.city,
                      claimData?.site_info?.locations?.[0]?.state,
                      claimData?.site_info?.locations?.[0]?.zip,
                    ]
                      .filter(Boolean)
                      .join(", ") +
                    " " +
                    (claimData?.site_info?.locations?.[0]?.country || "")
                  }
                  disabled
                  required
                />
              </div>
            </div>

            {/* Requester Details Section */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#212121] dark:text-white mb-2">
                Requester Details
              </h2>

              {/* Name and Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[10px]">
                <TextField
                  label="Name"
                  id="name"
                  placeholder="Name"
                  value={claimData?.name || ""}
                  disabled
                  required
                />
                <TextField
                  label="Contact Email"
                  id="contact_email"
                  placeholder="Contact Email"
                  type="email"
                  value={claimData?.contact_email || ""}
                  disabled
                  required
                />
              </div>

              {/* Contact Phone and Role */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[10px]">
                <TextField
                  label="Contact Phone"
                  id="contact_phone"
                  placeholder="Contact Phone"
                  value={claimData?.contact_phone || ""}
                  disabled
                />
                <TextField
                  label="Role"
                  id="role"
                  placeholder="Role"
                  value={claimData?.role || ""}
                  disabled
                />
              </div>

              {/* Comment */}
              <div className="mb-4">
                <TextField
                  label="Comment"
                  id="comment"
                  placeholder="Please provide additional information about yourself that can help Kitsa validate your claim"
                  rows={2}
                  multiple
                  value={claimData?.comment || ""}
                  disabled
                  required
                />
              </div>
            </div>

            {/* Approval/Rejection Section */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#212121] dark:text-white mb-2">
                Approval/Rejection
              </h2>

              <form onSubmit={handleSubmit(onSubmit)}>
                {/* Organization Selection and Admin Contact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[10px]">
                  <div>
                    <div className="flex mb-1">
                      <label className="block text-sm text-link-100">
                        Organization
                      </label>
                      <span className="text-red-600 ml-1" aria-label="required">
                        *
                      </span>
                    </div>
                    <div className="flex gap-3 items-start">
                      <div className="flex-1">
                        <Select
                          placeholder="Select Organization"
                          isDisabled={loading}
                          options={allOrgs
                            .filter((org) => org.org_type !== "kitsa")
                            .map((org) => ({
                              value: org.org_uq_id,
                              label: org.name,
                            }))}
                          value={
                            allOrgs
                              .filter((org) => org.org_type !== "kitsa")
                              .map((org) => ({
                                value: org.org_uq_id,
                                label: org.name,
                              }))
                              .find(
                                (option) => option.value === watch("org_uq_id")
                              ) || null
                          }
                          onChange={(selectedOption: any) => {
                            setValue("org_uq_id", selectedOption?.value || "");
                          }}
                          styles={{
                            control: (provided: any, state: any) => ({
                              ...provided,
                              minHeight: "39px",
                              borderRadius: "12px",
                              borderColor: errors.org_uq_id
                                ? "#ef4444"
                                : "#d1d5db",
                              "&:hover": {
                                borderColor: errors.org_uq_id
                                  ? "#ef4444"
                                  : "#9ca3af",
                              },
                            }),
                            placeholder: (provided: any) => ({
                              ...provided,
                              color: "#8b7355",
                              fontSize: "14px",
                            }),
                            singleValue: (provided) => ({
                              ...provided,
                              color: "#212121",
                              fontWeight: 500,
                              fontSize: "14px",
                            }),
                            option: (provided: any, state: any) => ({
                              ...provided,
                              color: "#212121",
                              fontWeight: 500,
                              fontSize: "14px",
                            }),
                          }}
                        />
                        {errors.org_uq_id && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.org_uq_id.message}
                          </p>
                        )}
                      </div>
                      <Button
                        title="Add New Org"
                        variant="secondary"
                        size="large"
                        onClick={() => {
                          // TODO: Open AddOrgModal
                          console.log("Open Add New Organization modal");
                        }}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <TextField
                    label="Admin Contact"
                    id="admin_contact"
                    placeholder="admin@organization.com"
                    type="email"
                    required
                    error={!!errors.admin_contact}
                    helperText={errors.admin_contact?.message}
                    {...register("admin_contact")}
                    onChange={(e) => {
                      register("admin_contact").onChange(e);
                    }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                  <Button
                    title="Approve"
                    variant="secondary"
                    size="large"
                    type="submit"
                    disabled={loading}
                    endIcon={
                      loading ? <Spin size="small" color="white" /> : undefined
                    }
                  />
                  <Button
                    title="Reject"
                    variant="tertiary"
                    size="large"
                    onClick={handleReject}
                    disabled={loading}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
