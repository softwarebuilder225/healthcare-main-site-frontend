import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { UpdateOrgUserData, AdminUpdateUserForm } from "@/types/org";
import { getUserProfile } from "@/app/api/user/profile";

// Edit User Modal Component
export default function EditUserModal({
  isOpen,
  onClose,
  user,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  user: UpdateOrgUserData | null;
  onSave: (data: AdminUpdateUserForm, targetUserId: number) => Promise<void>;
}) {
  const [formData, setFormData] = useState<AdminUpdateUserForm>({
    name: "",
    date_of_birth: "",
    company_name: "",
    phone_primary: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: ""
  });

  const [fetchLoading, setFetchLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch user data when modal opens
  useEffect(() => {
    const fetchUser = async () => {
      if (isOpen && user) {
        setFetchLoading(true);
        try {
          const responseData = await getUserProfile({ user_id: user?.user_id.toString() });
          setFormData(responseData);
        } catch (error) {
          console.error("Error fetching user:", error);
          // Optionally show error toast here
        } finally {
          setFetchLoading(false);
        }
      }
    };

    fetchUser();
  }, [isOpen, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === "" ? undefined : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // Remove empty string values and only send defined values
      const cleanedData: AdminUpdateUserForm = {};
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== "" && value !== undefined) {
          cleanedData[key as keyof AdminUpdateUserForm] = value;
        }
      });

      await onSave(cleanedData, user.user_id);
      onClose();
    } catch (error) {
      console.error("Error saving user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit User Profile</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {fetchLoading ? (
            <div
              className="text-center py-8"
            >
              <Spin size="medium" color="#1677ff" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">Personal Information</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    label="Full Name"
                    name="name"
                    value={formData.name || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="Enter user's display name"
                  />

                  <TextField
                    label="Date of Birth"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth || ""}
                    onChange={handleChange}
                    fullWidth
                  />

                  <TextField
                    label="Company Name"
                    name="company_name"
                    value={formData.company_name || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="User's company or organization"
                  />

                  <TextField
                    label="Primary Phone"
                    name="phone_primary"
                    type="tel"
                    value={formData.phone_primary || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="Primary contact phone number"
                  />
                </div>
              </MainCard>

              {/* Address Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">Address Information</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <TextField
                      label="Address Line 1"
                      name="address_line1"
                      value={formData.address_line1 || ""}
                      onChange={handleChange}
                      fullWidth
                      placeholder="Street address, P.O. box, company name"
                    />
                  </div>

                  <div className="col-span-2">
                    <TextField
                      label="Address Line 2"
                      name="address_line2"
                      value={formData.address_line2 || ""}
                      onChange={handleChange}
                      fullWidth
                      placeholder="Apartment, suite, unit, building, floor, etc."
                    />
                  </div>

                  <TextField
                    label="City"
                    name="city"
                    value={formData.city || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="City"
                  />

                  <TextField
                    label="State/Province"
                    name="state"
                    value={formData.state || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="State or Province"
                  />

                  <TextField
                    label="Postal Code"
                    name="postal_code"
                    value={formData.postal_code || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="ZIP or Postal Code"
                  />

                  <TextField
                    label="Country"
                    name="country"
                    value={formData.country || ""}
                    onChange={handleChange}
                    fullWidth
                    placeholder="ISO 3166-3 alpha-3 code (e.g., USA, CAN, GBR)"
                  />
                </div>
              </MainCard>

              {/* Read-Only Account Information */}
              {/* <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Account Information (Read Only)</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600">
                    {user?.email || "No email"}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Email changes require separate verification</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Role
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600">
                    {user?.role || "No role"}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Use inline editor in table to change role</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600">
                    {user?.org_name || "No organization"}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User ID
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600">
                    {user?.user_id || "N/A"}
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Verification Status
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user?.is_email_verified
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                      }`}>
                      {user?.is_email_verified ? "✓ Verified" : "✗ Not Verified"}
                    </span>
                  </div>
                </div>
              </div>
            </MainCard> */}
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
            title={loading ? "Saving..." : "Save Changes"}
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