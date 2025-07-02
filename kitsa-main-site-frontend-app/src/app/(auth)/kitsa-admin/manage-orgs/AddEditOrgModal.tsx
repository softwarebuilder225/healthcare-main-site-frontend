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

  // Determine if we're in add or edit mode
  const isEditMode = mode === "edit" && organization;
  const isAddMode = mode === "add" || !organization;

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
  }, [organization, mode, user?.id, isEditMode, isAddMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error(`Error ${isAddMode ? 'creating' : 'saving'} organization:`, error);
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
    onClose();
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
                  />
                </div>

                <TextField
                  label="Website"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  fullWidth
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Type
                  </label>
                  <select
                    name="org_type"
                    value={formData.org_type}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required={!!(isAddMode || (isEditMode && !formData.org_uq_id))}
                  >
                    <option value="">Select Type</option>
                    {ORGANIZATION_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <TextField
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  fullWidth
                  type="email"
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