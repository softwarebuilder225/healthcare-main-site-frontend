"use client";
import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import Link from "next/link";
import { useState, FormEvent } from "react";

// Define types for our state
type NotificationCategory =
  | "newTrialMatches"
  | "upcomingAppointments"
  | "statusUpdates";
type NotificationChannel = "email" | "sms";
type PrivacySetting = "dataSharing" | "profileVisibility";

interface NotificationPreferences {
  newTrialMatches: {
    email: boolean;
    sms: boolean;
  };
  upcomingAppointments: {
    email: boolean;
    sms: boolean;
  };
  statusUpdates: {
    email: boolean;
    sms: boolean;
  };
}

interface PrivacySettings {
  dataSharing: boolean;
  profileVisibility: boolean;
}

export default function AccountPreferencesPage() {
  // State for notification preferences
  const [notificationPreferences, setNotificationPreferences] =
    useState<NotificationPreferences>({
      newTrialMatches: {
        email: false,
        sms: false,
      },
      upcomingAppointments: {
        email: false,
        sms: false,
      },
      statusUpdates: {
        email: false,
        sms: false,
      },
    });

  // State for privacy settings
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    dataSharing: false,
    profileVisibility: false,
  });

  // Handle notification preference changes
  const handleNotificationChange = (
    category: NotificationCategory,
    channel: NotificationChannel
  ): void => {
    setNotificationPreferences({
      ...notificationPreferences,
      [category]: {
        ...notificationPreferences[category],
        [channel]: !notificationPreferences[category][channel],
      },
    });
  };

  // Handle privacy setting changes
  const handlePrivacyChange = (setting: PrivacySetting): void => {
    setPrivacySettings({
      ...privacySettings,
      [setting]: !privacySettings[setting],
    });
  };

  // Handle notification preferences submission
  const handleSavePreferences = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("Saving notification preferences", notificationPreferences);
    // Here you would typically call an API to update the preferences
  };

  // Handle privacy settings submission
  const handleSavePrivacySettings = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("Saving privacy settings", privacySettings);
    // Here you would typically call an API to update the privacy settings
  };

  return (
    <RequireAuth>
      <div className="bg-white min-h-screen">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-screen-lg px-4">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-label font-medium text-secondary-800 hover:text-[#0057c2]"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-label font-medium text-secondary-800">
              Preferences
            </span>
          </nav>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-h4 font-semibold text-secondary-900">
              Preferences
            </h4>
          </div>
        </div>

        <div className="container mx-auto max-w-screen-lg px-4 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Notification Preferences Card */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-100 p-6">
              <h2 className="text-body-lg font-semibold text-secondary-900 mb-6">
                Notification Preferences
              </h2>

              <form onSubmit={handleSavePreferences}>
                {/* New Trial Matches */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-label font-semibold text-[#212121]">
                        New Trial Matches
                      </p>
                      <p className="text-caption text-[#212121]">
                        Get notified when new clinical trials match your profile
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={
                            notificationPreferences.newTrialMatches.email
                          }
                          onChange={() =>
                            handleNotificationChange("newTrialMatches", "email")
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          Email
                        </span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={notificationPreferences.newTrialMatches.sms}
                          onChange={() =>
                            handleNotificationChange("newTrialMatches", "sms")
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          SMS
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Upcoming Appointments */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-label font-semibold text-[#212121]">
                        Upcoming Appointments
                      </p>
                      <p className="text-caption text-[#212121]">
                        Receive reminders about scheduled visits
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={
                            notificationPreferences.upcomingAppointments.email
                          }
                          onChange={() =>
                            handleNotificationChange(
                              "upcomingAppointments",
                              "email"
                            )
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          Email
                        </span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={
                            notificationPreferences.upcomingAppointments.sms
                          }
                          onChange={() =>
                            handleNotificationChange(
                              "upcomingAppointments",
                              "sms"
                            )
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          SMS
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Status Updates */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-label font-semibold text-[#212121]">
                        Status Updates
                      </p>
                      <p className="text-caption text-[#212121]">
                        Get updates on your application status
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={notificationPreferences.statusUpdates.email}
                          onChange={() =>
                            handleNotificationChange("statusUpdates", "email")
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          Email
                        </span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={notificationPreferences.statusUpdates.sms}
                          onChange={() =>
                            handleNotificationChange("statusUpdates", "sms")
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          SMS
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <CustomButton
                    name="Save Preferences"
                    type="submit"
                    onClick={() => {}}
                  />
                </div>
              </form>
            </div>

            {/* Privacy Settings Card */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-100 p-6">
              <h2 className="text-body-lg font-medium text-secondary-900 mb-6">
                Privacy Settings
              </h2>

              <form onSubmit={handleSavePrivacySettings}>
                {/* Data Sharing */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-label font-semibold text-[#212121]">
                        Data Sharing for Research
                      </p>
                      <p className="text-caption text-[#212121]">
                        Allow anonymous data to be used for improving clinical
                        trial matching
                      </p>
                    </div>
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={privacySettings.dataSharing}
                          onChange={() => handlePrivacyChange("dataSharing")}
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          Enabled
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Profile Visibility */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-label font-semibold text-[#212121]">
                        Profile Visibility to Sponsors
                      </p>
                      <p className="text-caption text-[#212121]">
                        Allow trial Sponsors to see your anonymized profile for
                        potential matching
                      </p>
                    </div>
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-[#0057c2]"
                          checked={privacySettings.profileVisibility}
                          onChange={() =>
                            handlePrivacyChange("profileVisibility")
                          }
                        />
                        <span className="ml-2 text-label text-[#212121]">
                          Enabled
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <CustomButton
                    name="Save Privacy Settings"
                    type="submit"
                    onClick={() => {}}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
