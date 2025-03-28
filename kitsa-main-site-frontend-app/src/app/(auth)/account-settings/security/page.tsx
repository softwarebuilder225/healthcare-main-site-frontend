"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import Link from "next/link";
import { useState } from "react";

export default function AccountSecurityPage() {
  // State for password form fields
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // State for validation errors
  const [errors, setErrors] = useState({
    confirmPassword: false,
  });

  // Handle form input changes
  const handleInputChange = (name: string, value: string) => {
    setPasswordForm({
      ...passwordForm,
      [name]: value,
    });

    // Clear errors when typing new values
    if (name === "confirmPassword" || name === "newPassword") {
      setErrors({
        ...errors,
        confirmPassword: false,
      });
    }
  };

  // Handle password form submission
  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate passwords match
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrors({
        ...errors,
        confirmPassword: true,
      });
      return;
    }

    // Logic to save password changes
    console.log("Saving password changes", passwordForm);
    // Here you would typically call an API to update the password
  };

  return (
    <RequireAuth>
      <div className="min-h-screen mt-14">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-screen-lg px-6 pt-6">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-label font-medium text-secondary-800 hover:text-brand"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-label font-medium text-secondary-800">
              Security
            </span>
          </nav>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-h4 font-semibold text-secondary-900">
              Security
            </h4>
          </div>
        </div>

        <div className="container mx-auto max-w-screen-lg px-6 pb-10">
          {/* Password Change Card */}
          <div className="bg-white rounded-lg shadow-md ring-1 ring-gray-200 p-6 max-w-md">
            <h2 className="text-body-lg font-medium text-secondary-900 mb-6">
              Change Password
            </h2>
            <form onSubmit={handleSaveChanges}>
              <div className="mb-4">
                <CustomInput
                  label="Current Password"
                  id="currentPassword"
                  type="password"
                  placeholder="Enter your current password"
                  value={passwordForm.currentPassword}
                  onChange={(value) =>
                    handleInputChange("currentPassword", value)
                  }
                  required
                />
              </div>

              <div className="mb-4">
                <CustomInput
                  label="New Password"
                  id="newPassword"
                  type="password"
                  placeholder="Enter your new password"
                  value={passwordForm.newPassword}
                  onChange={(value) => handleInputChange("newPassword", value)}
                  required
                />
              </div>

              <div className="mb-6">
                <CustomInput
                  label="Confirm New Password"
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your new password"
                  value={passwordForm.confirmPassword}
                  onChange={(value) =>
                    handleInputChange("confirmPassword", value)
                  }
                  error={errors.confirmPassword}
                  helperText={
                    errors.confirmPassword ? "Passwords do not match" : ""
                  }
                  required
                />
              </div>

              <div className="flex justify-end">
                <CustomButton
                  name="Save Changes"
                  type="submit"
                  onClick={() => {}}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
