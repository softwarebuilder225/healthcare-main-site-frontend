"use client";
import RequireAuth from "@/components/Contexts/RequireAuth";
import Link from "next/link";
import { useState, FormEvent } from "react";

// Define types for our state
type NotificationCategory = 'newTrialMatches' | 'upcomingAppointments' | 'statusUpdates';
type NotificationChannel = 'email' | 'sms';
type PrivacySetting = 'dataSharing' | 'profileVisibility';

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
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>({
    newTrialMatches: {
      email: false,
      sms: false
    },
    upcomingAppointments: {
      email: false,
      sms: false
    },
    statusUpdates: {
      email: false,
      sms: false
    }
  });

  // State for privacy settings
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    dataSharing: false,
    profileVisibility: false
  });

  // Handle notification preference changes
  const handleNotificationChange = (category: NotificationCategory, channel: NotificationChannel): void => {
    setNotificationPreferences({
      ...notificationPreferences,
      [category]: {
        ...notificationPreferences[category],
        [channel]: !notificationPreferences[category][channel]
      }
    });
  };

  // Handle privacy setting changes
  const handlePrivacyChange = (setting: PrivacySetting): void => {
    setPrivacySettings({
      ...privacySettings,
      [setting]: !privacySettings[setting]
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
            <span className="text-body-sm font-medium text-light-gray">Preferences</span>
          </nav>
          <h1 className="text-h4 text-dark-gray font-semibold mb-6">
            Preferences
          </h1>
        </div>

        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-6 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Notification Preferences Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-6">Notification Preferences</h2>
              
              <form onSubmit={handleSavePreferences}>
                {/* New Trial Matches */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-sm font-medium text-gray-700">New Trial Matches</p>
                      <p className="text-xs text-gray-500">Get notified when new clinical trials match your profile</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.newTrialMatches.email}
                          onChange={() => handleNotificationChange('newTrialMatches', 'email')}
                        />
                        <span className="ml-2 text-sm">Email</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.newTrialMatches.sms}
                          onChange={() => handleNotificationChange('newTrialMatches', 'sms')}
                        />
                        <span className="ml-2 text-sm">SMS</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Upcoming Appointments */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Upcoming Appointments</p>
                      <p className="text-xs text-gray-500">Receive reminders about scheduled visits</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.upcomingAppointments.email}
                          onChange={() => handleNotificationChange('upcomingAppointments', 'email')}
                        />
                        <span className="ml-2 text-sm">Email</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.upcomingAppointments.sms}
                          onChange={() => handleNotificationChange('upcomingAppointments', 'sms')}
                        />
                        <span className="ml-2 text-sm">SMS</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Status Updates */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Status Updates</p>
                      <p className="text-xs text-gray-500">Get updates on your application status</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.statusUpdates.email}
                          onChange={() => handleNotificationChange('statusUpdates', 'email')}
                        />
                        <span className="ml-2 text-sm">Email</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={notificationPreferences.statusUpdates.sms}
                          onChange={() => handleNotificationChange('statusUpdates', 'sms')}
                        />
                        <span className="ml-2 text-sm">SMS</span>
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
                >
                  Save Preferences
                </button>
              </form>
            </div>

            {/* Privacy Settings Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-6">Privacy Settings</h2>
              
              <form onSubmit={handleSavePrivacySettings}>
                {/* Data Sharing */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Data Sharing or Research</p>
                      <p className="text-xs text-gray-500">Allow anonymous data to be used for improving clinical trial matching</p>
                    </div>
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={privacySettings.dataSharing}
                          onChange={() => handlePrivacyChange('dataSharing')}
                        />
                        <span className="ml-2 text-sm">Enabled</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Profile Visibility */}
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Profile Visibility to Sponsors</p>
                      <p className="text-xs text-gray-500">Allow trial Sponsors to see your anonymized profile for potential matching</p>
                    </div>
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          className="form-checkbox h-4 w-4 text-blue-500"
                          checked={privacySettings.profileVisibility}
                          onChange={() => handlePrivacyChange('profileVisibility')}
                        />
                        <span className="ml-2 text-sm">Enabled</span>
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
                >
                  Save Privacy Settings
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}