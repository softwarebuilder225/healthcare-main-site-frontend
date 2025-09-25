import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined, EnvironmentOutlined, MailOutlined, PhoneOutlined, LinkOutlined, HomeOutlined, UserOutlined } from "@ant-design/icons";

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

/**
 * Component for displaying a field with label and value
 */
const InfoField = ({
  label,
  value,
  className = "",
  icon,
  isLink = false,
}: {
  label: string;
  value: string | number | null | undefined;
  className?: string;
  icon?: React.ReactNode;
  isLink?: boolean;
}) => (
  <div className={`${className}`}>
    <dt className="text-sm font-medium text-gray-500 mb-1">{label}</dt>
    <dd className="text-sm text-gray-900 break-words flex items-start gap-2">
      {icon && <span className="text-gray-400 flex-shrink-0">{icon}</span>}
      {isLink ? (
        <a
          href={value as string}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 underline hover:no-underline transition-colors"
        >
          {value || "Not provided"}
        </a>
      ) : (
        <span>{value || "Not provided"}</span>
      )}
    </dd>
  </div>
);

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

  // Build full address
  const fullAddress = [
    claimData?.site_info?.locations?.[0]?.address,
    [
      claimData?.site_info?.locations?.[0]?.city,
      claimData?.site_info?.locations?.[0]?.state,
      claimData?.site_info?.locations?.[0]?.zip,
    ].filter(Boolean).join(", "),
    claimData?.site_info?.locations?.[0]?.country,
  ].filter(Boolean).join(", ");

  const kitsaProfileUrl = `${window.location.origin}/s/${claimData?.site_info?.profile_id}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative"
        style={{ zIndex: 51 }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-900">Site Claim Request Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="space-y-6">
            {/* Site Details Section */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-gray-900">
                  Site Details
                </h3>
              </div>
              <div className="p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoField 
                    label="Site Name" 
                    value={claimData?.site_info?.locations?.[0]?.name}
                    icon={<HomeOutlined />}
                  />
                  <InfoField 
                    label="Kitsa Profile URL" 
                    value={kitsaProfileUrl}
                    icon={<LinkOutlined />}
                    isLink={true}
                  />
                  <InfoField 
                    label="Address" 
                    value={fullAddress} 
                    className="md:col-span-2"
                    icon={<EnvironmentOutlined />}
                  />
                </dl>
              </div>
            </MainCard>

            {/* Requester Details Section */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-gray-900">
                  Requester Details
                </h3>
              </div>
              <div className="p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <InfoField 
                    label="Name" 
                    value={claimData?.name}
                    icon={<UserOutlined />}
                  />
                  <InfoField 
                    label="Contact Email" 
                    value={claimData?.contact_email}
                    icon={<MailOutlined />}
                  />
                  <InfoField 
                    label="Contact Phone" 
                    value={claimData?.contact_phone}
                    icon={<PhoneOutlined />}
                  />
                  <InfoField 
                    label="Role" 
                    value={claimData?.role} 
                  />
                </dl>
                
                {/* Comment */}
                {claimData?.comment && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500 mb-2">Comment</dt>
                    <dd className="text-sm text-gray-900 p-4 bg-gray-50 rounded-lg border leading-relaxed">
                      {claimData.comment}
                    </dd>
                  </div>
                )}
              </div>
            </MainCard>

            {/* Approval/Rejection Section */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-gray-900">
                  Approval/Rejection
                </h3>
              </div>
              <div className="p-6">
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* Organization Selection and Admin Contact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <div className="flex mb-1">
                        <label className="block text-sm font-medium text-gray-700">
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
            </MainCard>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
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
