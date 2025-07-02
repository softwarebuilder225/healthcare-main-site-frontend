import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { useAuth } from "@/components/Contexts/AuthContext";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";

// Add/Edit Organization Modal Component
export default function OrganizationModal({
  isOpen,
  onClose,
  organization,
  onSave,
  mode = "edit"
}: {
  isOpen: boolean;
  onClose: () => void;
  organization?: OrganizationData | null;
  onSave: (data: OrganizationFormData) => Promise<void>;
  mode?: "add" | "edit";
}) {
  const { user } = useAuth();

  const initialFormData: OrganizationFormData = {
    name: "",
    website: "",
    phone: "",
    email: "",
    description: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
    org_type: "",
    user_id: user?.id || "",
    org_uq_id: ""
  };

  const [formData, setFormData] = useState<OrganizationFormData>(initialFormData);
  const [loading, setLoading] = useState(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Determine if we're in add or edit mode
  const isEditMode = mode === "edit" && organization;
  const isAddMode = mode === "add" || !organization;

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Optional field
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validate website format
  const validateWebsite = (website: string): boolean => {
    if (!website) return true; // Optional field
    const re = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return re.test(website);
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Required fields
    if (!formData.name.trim()) {
      newErrors.name = "Organization name is required";
    }

    if (!formData.org_type) {
      newErrors.org_type = "Organization type is required";
    }

    // Optional field validations
    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.website && !validateWebsite(formData.website)) {
      newErrors.website = "Please enter a valid website URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Populate form when organization changes or mode changes
  useEffect(() => {
    if (isEditMode && organization) {
      setFormData({
        name: organization.name || "",
        website: organization.website || "",
        phone: organization.contact?.phone || "",
        email: organization.contact?.email || "",
        description: organization.description || "",
        address1: organization.address?.address1 || "",
        address2: organization.address?.address2 || "",
        city: organization.address?.city || "",
        state: organization.address?.state || "",
        postal_code: organization.address?.postal_code || "",
        country: organization.address?.country || "",
        org_type: organization.org_type || "",
        org_uq_id: organization.org_uq_id || "",
        user_id: user?.id || ""
      });
    } else if (isAddMode) {
      // Reset form for add mode
      setFormData({
        ...initialFormData,
        user_id: user?.id || ""
      });
    }

    // Clear messages and errors when modal opens/closes or mode changes
    clearMessage();
    setErrors({});
  }, [organization, mode, user?.id, isEditMode, isAddMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    clearMessage(); // Clear messages when user types

    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear field-specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    clearMessage(); // Clear any existing messages

    // Validate form before submission
    if (!validateForm()) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);

      // Success message will be handled by parent component
      // Clear form and close modal
      if (isAddMode) {
        setFormData({
          ...initialFormData,
          user_id: user?.id || ""
        });
      }
      setErrors({});
      onClose();
    } catch (error) {
      console.error(`Error ${isAddMode ? 'creating' : 'saving'} organization:`, error);

      let errorMessage = `Failed to ${isAddMode ? 'create' : 'update'} organization. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check your organization information and try again.";
        } else if (error.message.toLowerCase().includes('duplicate')) {
          errorMessage = "An organization with this name already exists.";
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form when closing
    if (isAddMode) {
      setFormData({
        ...initialFormData,
        user_id: user?.id || ""
      });
    }
    setErrors({});
    clearMessage();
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
      <div className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]}`}>
        {message}
      </div>
    );
  };

  if (!isOpen) return null;

  const modalTitle = isAddMode ? "Add Organization" : "Edit Organization";
  const submitButtonText = isAddMode ? "Add New Organization" : "Save Changes";
  const loadingText = isAddMode ? "Creating..." : "Saving...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{modalTitle}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Display message */}
          {renderMessage()}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Organization Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Organization Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Organization Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    fullWidth
                    required
                    error={!!errors.name}
                    helperText={errors.name}
                  />
                </div>

                <TextField
                  label="Website"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  fullWidth
                  error={!!errors.website}
                  helperText={errors.website}
                  placeholder="https://example.com"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="org_type"
                    value={formData.org_type}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.org_type ? 'border-red-500' : 'border-gray-300'
                      }`}
                    required
                  >
                    <option value="">Select Type</option>
                    {ORGANIZATION_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {errors.org_type && (
                    <p className="mt-1 text-sm text-red-600">{errors.org_type}</p>
                  )}
                </div>

                <TextField
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  fullWidth
                  type="tel"
                />

                <TextField
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  fullWidth
                  type="email"
                  error={!!errors.email}
                  helperText={errors.email}
                />

                <div className="col-span-2">
                  <TextField
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    fullWidth
                  />
                </div>
              </div>
            </MainCard>

            {/* Address Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Address Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Address Line 1"
                    name="address1"
                    value={formData.address1}
                    onChange={handleChange}
                    fullWidth
                  />
                </div>

                <div className="col-span-2">
                  <TextField
                    label="Address Line 2"
                    name="address2"
                    value={formData.address2}
                    onChange={handleChange}
                    fullWidth
                  />
                </div>

                <TextField
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  label="Postal Code"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  label="Country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  fullWidth
                />
              </div>
            </MainCard>
          </form>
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
            title={loading ? loadingText : submitButtonText}
            variant="secondary"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}