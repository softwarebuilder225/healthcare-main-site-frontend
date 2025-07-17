import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { AdminAddUserForm, OrganizationData } from "@/types/org";
import { UserOrg } from "@/types/auth";
import { USER_ROLE_TYPES } from "@/constants/orgs";
import { getOrgs } from "@/app/api/org";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema
const addUserSchema = Yup.object({
  organization: Yup.string()
    .required("Organization is required"),
  email: Yup.string()
    .required("Email address is required")
    .test('email-format', 'Must be a valid email address', function (value) {
      if (!value) return false; // Required field, so don't allow empty
      return validateEmail(value);
    })
    .trim(),
  role: Yup.string()
    .required("User role is required")
    .oneOf(
      USER_ROLE_TYPES.map(role => role.value),
      "Please select a valid role"
    )
});

type AddUserFormValues = Yup.InferType<typeof addUserSchema>;

export default function AddUserModal({
  isOpen,
  onClose,
  activeOrganization,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  activeOrganization: UserOrg;
  onSave: (data: AdminAddUserForm) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
    watch
  } = useForm<AddUserFormValues>({
    resolver: yupResolver(addUserSchema),
    defaultValues: {
      organization: "",
      email: "",
      role: "member"
    },
    mode: "onChange" // Validate on change for better UX
  });

  const [fetchingOrgs, setFetchingOrgs] = useState(false);
  const [orgs, setOrgs] = useState<OrganizationData[]>([]);
  const selectedOrg = watch("organization");
  const [roles, setRoles] = useState(USER_ROLE_TYPES);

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
    if (activeOrganization?.org_uq_id === 'kitsa') {
      if (selectedOrg && selectedOrg === 'kitsa') {
        if (['admin', 'superadmin'].includes(activeOrganization.role)) {
          setRoles(USER_ROLE_TYPES
            .filter(role => role.value !== 'superadmin')
          );
        } else {
          setRoles([]);
        }
      } else {
        if (['admin', 'superadmin'].includes(activeOrganization.role)) {
          setRoles(USER_ROLE_TYPES);
        } else {
          setRoles([]);
        }
      }

    } else {
      if (selectedOrg && selectedOrg === activeOrganization.org_uq_id) {
        // If the selected organization matches the active organization, fetch roles
        if (activeOrganization.role === 'superadmin') {
          setRoles(USER_ROLE_TYPES);
        } else if (activeOrganization.role === 'admin') {
          setRoles(USER_ROLE_TYPES
            .filter(role => role.value !== 'superadmin')
          );
        } else {
          setRoles([]);
        }
      } else {
        // If a different organization is selected, reset roles
        setRoles([]);
      }
    }
  }, [selectedOrg, activeOrganization]);

  const fetchOrgData = async () => {
    setFetchingOrgs(true);
    try {
      // Ensure all required parameters are valid
      const apiParams = {
        page: 0,
        limit: 100,
        admin_only: true,
      };
      if (!activeOrganization?.org_uq_id) {
        throw new Error("Active organization ID is required");
      }
      const response = await getOrgs(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationData[] = response?.data?.organizations || [];
      setOrgs(orgsData);

    } catch (err: any) {
      setMessage(err.message || "Failed to fetch organizations. Please try again.");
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
        organization: "",
        email: "",
        role: "member"
      });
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
        org_uq_id: data.organization,
        email: data.email.trim(),
        role: data.role
      };

      await onSave(formData);

      setMessage('User added to organization successfully!');
      setMessageType('success');

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        handleClose();
      }, 3000);
    } catch (error: any) {
      console.error('Error adding user to organization:', error);

      let errorMessage = error?.message || 'Failed to add user to organization. Please try again.';

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      organization: "",
      email: "",
      role: "member"
    });
    clearMessage();
    clearErrors();
    onClose();
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "" // Add empty string case
    };

    return (
      <div className={`mb-4 sm:mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-8">
          {message}
        </div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add User to Organization</h2>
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
          {renderMessage()}

          {fetchingOrgs ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Spin size="large" />
                <p className="mt-4 text-gray-600">Loading ...</p>
              </div>
            </div>
          ) : (

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <MainCard className="p-4" border={true}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Organization <span className="text-red-500">*</span>
                    </label>
                    <select
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.organization ? 'border-red-500' : 'border-gray-300'
                        }`}
                      disabled={loading}
                      {...register("organization")}
                      onChange={(e) => {
                        handleInputChange();
                        register("organization").onChange(e);
                      }}
                    >
                      {orgs.map((org) => (
                        <option key={org.id} value={org.org_uq_id}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                    {errors.organization && (
                      <p className="mt-1 text-sm text-red-600">{errors.organization.message}</p>
                    )}
                  </div>
                  <TextField
                    label="Email Address"
                    type="email"
                    fullWidth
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

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <select
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.role ? 'border-red-500' : 'border-gray-300'
                        }`}
                      disabled={loading}
                      {...register("role")}
                      onChange={(e) => {
                        handleInputChange();
                        register("role").onChange(e);
                      }}
                    >
                      {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                    {errors.role && (
                      <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                    )}
                  </div>

                  <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
                    <strong>Note:</strong> Only superadmin or admin can add a user to an organization.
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
            endIcon={
              loading ? (
                <Spin size="small" color="white" />
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}