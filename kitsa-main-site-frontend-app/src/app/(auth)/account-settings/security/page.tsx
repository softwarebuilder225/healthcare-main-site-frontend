"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import Link from "next/link";
import { useState } from "react";

export default function AccountSecurityPage() {
  // State for password form fields
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Handle form input changes
  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setPasswordForm({
      ...passwordForm,
      [name]: value,
    });
  };

  // Handle password form submission
  const handleSaveChanges = (e: any) => {
    e.preventDefault();
    // Validate passwords match
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    // Logic to save password changes
    console.log("Saving password changes", passwordForm);
    // Here you would typically call an API to update the password
  };

  return (
    <RequireAuth>
      <div className="bg-gray-50 min-h-screen mt-14">
        {/* Breadcrumb */}
        <div className="mx-auto lg:max-w-screen-xl md:max-w-screen-md px-6 pt-6">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-primary text-primary-button hover:underline"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-body-sm font-medium text-light-gray">Security</span>
          </nav>
          <h1 className="text-h4 text-dark-gray font-semibold mb-6">
            Security
          </h1>
        </div>

        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-6 pb-10">
          {/* Password Change Card */}
          <div className="bg-white rounded-lg shadow p-6 max-w-md">
            <h2 className="text-lg font-semibold mb-6">Change Password</h2>
            <form onSubmit={handleSaveChanges}>
              <div className="mb-4">
                <label className="block text-sm text-gray-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  className="w-full p-2 border border-gray-300 rounded"
                  value={passwordForm.currentPassword}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  className="w-full p-2 border border-gray-300 rounded"
                  value={passwordForm.newPassword}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm text-gray-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="w-full p-2 border border-gray-300 rounded"
                  value={passwordForm.confirmPassword}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}