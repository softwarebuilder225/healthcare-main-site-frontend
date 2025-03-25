"use client";

import AuthenticatedLayout from "@/components/Layout/AuthenticatedLayout";
import Image from "next/image";

export default function AccountSettingsPage() {
  return (
    <AuthenticatedLayout>
      <div className="container mx-auto mt-14 py-8 px-6">
        <h1 className="text-h4 text-dark-gray font-semibold mb-8">
          Account Settings
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profile & Contact Card */}
          <div className="bg-white rounded-2xl shadow-md p-6 h-[188px] flex flex-col">
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-md">
                <Image
                  src="/images/AccountSettings/profile-line.png"
                  alt="Profile & Contact"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-body text-dark-gray font-medium">
              Profile & Contact
            </h2>
            <p className="text-body-sm text-mid-gray mt-1">
              Manage your personal details, contact information, and site
              information
            </p>
          </div>

          {/* Security Card */}
          <div className="bg-white rounded-2xl shadow-md p-6 h-[188px] flex flex-col">
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-md">
                <Image
                  src="/images/AccountSettings/security.png"
                  alt="Security"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-body text-dark-gray font-medium">Security</h2>
            <p className="text-body-sm text-mid-gray mt-1">
              Change your password effortlessly in a single click
            </p>
          </div>

          {/* Preferences Card */}
          <div className="bg-white rounded-2xl shadow-md p-6 h-[188px] flex flex-col">
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-md">
                <Image
                  src="/images/AccountSettings/preference.png"
                  alt="Preferences"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-body text-dark-gray font-medium">
              Preferences
            </h2>
            <p className="text-body-sm text-mid-gray mt-1">
              Customize your account experience, notifications, and display
              settings
            </p>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
