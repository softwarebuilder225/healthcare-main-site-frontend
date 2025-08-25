import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { AdminAddUserForm, OrganizationInfo } from "@/types/org";
import { UserOrg } from "@/types/auth";
import { USER_ROLE_TYPES } from "@/constants/orgs";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { checkUserEmail } from "@/app/api/kitsa-admin/users";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema
const addUserSchema = Yup.object({
  organization: Yup.number().required("Organization is required"),
  name: Yup.string().trim().required("Full name is required"),
  email: Yup.string()
    .required("Email address is required")
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return false; // Required field, so don't allow empty
      return validateEmail(value);
    })
    .trim(),
  role: Yup.string()
    .required("User role is required")
    .oneOf(
      USER_ROLE_TYPES.map((role) => role.value),
      "Please select a valid role"
    ),
});

type AddUserFormValues = Yup.InferType<typeof addUserSchema>;

export default function AddUserModal({
  isOpen,
  onClose,
  activeOrganization,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  activeOrganization: UserOrg;
  onSave: (data: AdminAddUserForm) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
    clearErrors,
    watch,
  } = useForm<AddUserFormValues>({
    resolver: yupResolver(addUserSchema),
    defaultValues: {
      organization: 0,
      name: "",
      email: "",
      role: "",
    },
    mode: "onChange", // Validate on change for better UX
  });

  const [fetchingOrgs, setFetchingOrgs] = useState(false);
  const [orgs, setOrgs] = useState<OrganizationInfo[]>([]);
  const selectedOrg = watch("organization");
  const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);

  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [emailVerificationResult, setEmailVerificationResult] = useState<{
    email_exists: boolean;
    user_info?: { name: string; email: string };
  } | null>(null);

  // Watch all form values for validation
  const formValues = watch();

  // Custom validation function to check if form is valid
  const isFormValid = () => {
    return (
      formValues.email?.trim() &&
      formValues.organization &&
      formValues.role &&
      validateEmail(formValues.email.trim()) &&
      Object.keys(errors).length === 0
    );
  };

  useEffect(() => {
    if (["admin", "superadmin"].includes(activeOrganization.role)) {
      if (Number(selectedOrg) === 1) {
        setRoles(USER_ROLE_TYPES.filter((role) => role.value !== "superadmin"));
      } else {
        setRoles(USER_ROLE_TYPES);
      }
    } else {
      setRoles([]);
    }
  }, [selectedOrg]);

  const handleVerifyEmail = async () => {
    const email = formValues.email?.trim();

    setIsVerifyingEmail(true);

    try {
      // Call the checkUserEmail API
      const response = await checkUserEmail(email);

      console.log(response);

      setEmailVerificationResult(response);

      if (response.email_exists && response.user_info) {
        // Email exists - prefill the name and keep field disabled
        setValue("name", response.user_info.name);
        setIsEmailVerified(true);
      } else {
        // Email doesn't exist - enable the name field
        setIsEmailVerified(false);
        setValue("name", ""); // Clear any existing name
      }
    } catch (error: any) {
      setMessage(error?.message || "Failed to verify email. Please try again.");
      setMessageType("error");
      setEmailVerificationResult(null);
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const fetchOrgData = async () => {
    setFetchingOrgs(true);
    try {
      // Ensure all required parameters are valid
      if (!activeOrganization?.id) {
        throw new Error("Active organization ID is required");
      }

      const apiParams = {
        kitsa_admin: ["admin", "superadmin"].includes(activeOrganization.role),
        module: "user_management",
      };
      const response = await websiteGeneralFilterValues(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationInfo[] = response?.organizations || [];
      setOrgs(orgsData);
    } catch (err: any) {
      setMessage(
        err.message || "Failed to fetch organizations. Please try again."
      );
      setMessageType("error");
    } finally {
      setFetchingOrgs(false);
    }
  };

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage(); // Clear any existing messages when user starts typing
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        organization: 0,
        name: "",
        email: "",
        role: "",
      });
      setEmailVerificationResult(null);
      setIsEmailVerified(false);
      fetchOrgData();
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: AddUserFormValues) => {
    // Clear any existing messages
    setMessage("");
    setMessageType("");
    setLoading(true);

    try {
      // Convert form data to the expected format
      const formData: AdminAddUserForm = {
        org_id: data.organization,
        name: data.name.trim(),
        email: data.email.trim(),
        role: data.role,
      };

      await onSave(formData);

      setMessage("User added to organization successfully!");
      setMessageType("success");

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        handleClose();
      }, 3000);
    } catch (error: any) {
      console.error("Error adding user to organization:", error);

      let errorMessage =
        error?.message ||
        "Failed to add user to organization. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      organization: 0,
      name: "",
      email: "",
      role: "",
    });
    clearMessage();
    clearErrors();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-[#262626]">
            Add User to Organization
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
          {message && messageType && (
            <InlineMessage
              type={messageType}
              message={message}
              onClose={clearMessage}
            />
          )}

          {fetchingOrgs ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Spin size="large" />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <MainCard className="p-4" border={true}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-normal text-[#595959]">
                      Organization <span className="text-red-500">*</span>
                    </label>
                    <Select
                      options={orgs.map((org) => ({
                        label: org.name,
                        value: org.id,
                      }))}
                      value={
                        orgs.find((org) => org.id === selectedOrg)
                          ? {
                              label: orgs.find((org) => org.id === selectedOrg)!
                                .name,
                              value: orgs.find((org) => org.id === selectedOrg)!
                                .id,
                            }
                          : null
                      }
                      onChange={(selected: any) => {
                        handleInputChange();
                        if (selected && selected.value) {
                          setValue("organization", selected.value);
                        }
                      }}
                      placeholder="Select an organization"
                      isDisabled={loading}
                      isClearable={false}
                      className={errors.organization ? "border-red-500" : ""}
                    />
                    {errors.organization && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.organization.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-normal text-[#595959]">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <TextField
                          type="email"
                          fullWidth
                          showCounter={true}
                          maxLength={250}
                          placeholder="Enter user's email address"
                          required
                          disabled={loading}
                          error={!!errors.email}
                          helperText={errors.email?.message}
                          {...register("email")}
                          onChange={(e) => {
                            handleInputChange();
                            register("email").onChange(e);
                          }}
                        />
                      </div>
                      <Button
                        title="Verify"
                        variant="secondary"
                        size="medium"
                        onClick={handleVerifyEmail}
                        disabled={
                          loading ||
                          isVerifyingEmail ||
                          !formValues.email?.trim() ||
                          !validateEmail(formValues.email.trim())
                        }
                        endIcon={
                          isVerifyingEmail ? (
                            <Spin size="small" color="white" />
                          ) : undefined
                        }
                        className="h-[40px]"
                      />
                    </div>
                    {emailVerificationResult && (
                      <div
                        className={`text-sm p-2 rounded ${
                          emailVerificationResult.email_exists
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-green-50 text-green-700 border border-green-200"
                        }`}
                      >
                        {emailVerificationResult.email_exists
                          ? `Email already exists.`
                          : "Email does not exist."}
                      </div>
                    )}
                  </div>

                  <TextField
                    label="Full Name"
                    type="text"
                    fullWidth
                    showCounter={true}
                    minLength={2}
                    maxLength={50}
                    placeholder="Enter user's full name"
                    required
                    disabled={loading || isEmailVerified}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    onChange={(e) => {
                      handleInputChange();
                      register("name").onChange(e);
                    }}
                  />

                  <div className="space-y-2">
                    <label className="block text-sm font-normal text-[#595959]">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <Select
                      options={roles.map((role) => ({
                        label: role.label,
                        value: role.value,
                      }))}
                      value={
                        roles.find((role) => role.value === formValues.role)
                          ? {
                              label: roles.find(
                                (role) => role.value === formValues.role
                              )!.label,
                              value: roles.find(
                                (role) => role.value === formValues.role
                              )!.value,
                            }
                          : null
                      }
                      onChange={(selected: any) => {
                        handleInputChange();
                        if (selected && selected.value) {
                          setValue("role", selected.value);
                        }
                      }}
                      placeholder="Select a role"
                      isDisabled={loading}
                      isClearable={false}
                      className={errors.role ? "border-red-500" : ""}
                    />
                    {errors.role && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.role.message}
                      </p>
                    )}
                  </div>

                  <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-[10px]">
                    <strong>Note:</strong> Only superadmin or admin can add a
                    user to an organization.
                  </div>
                </div>
              </MainCard>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Add User"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isFormValid()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
