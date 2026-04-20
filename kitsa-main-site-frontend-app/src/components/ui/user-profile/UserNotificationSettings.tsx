import React from "react";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${checked ? "bg-primary" : "bg-gray-300"
        }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"
          }`}
      />
    </button>
  );
}

interface UserNotificationSettingsProps {
  notifications: {
    email_trial_invitations: boolean;
    weekly_digest: boolean;
    push_messages: boolean;
    protocol_updates: boolean;
  };
  setNotifications: React.Dispatch<
    React.SetStateAction<{
      email_trial_invitations: boolean;
      weekly_digest: boolean;
      push_messages: boolean;
      protocol_updates: boolean;
    }>
  >;
}

export default function UserNotificationSettings({
  notifications,
  setNotifications,
}: UserNotificationSettingsProps) {
  const Divider = () => <div className="border-t border-gray-100 my-3" />;

  return (
    <ProfileCard>
      <h3 className="flex text-sm px-5 font-semibold uppercase tracking-wide text-website-100 dark:text-primary-300 items-center">
        Notification Preferences
      </h3>
      <div className="px-5">
        {(
          [
            {
              key: "email_trial_invitations",
              label: "Email notifications for new trial invitations",
            },
            {
              key: "weekly_digest",
              label: "Weekly digest of network activity",
            },
            {
              key: "push_messages",
              label: "Push notifications for messages",
            },
            { key: "protocol_updates", label: "Protocol update alerts" },
          ] as { key: keyof typeof notifications; label: string }[]
        ).map(({ key, label }, i) => (
          <div key={key}>
            {i > 0 && <Divider />}
            <div className="flex items-center justify-between py-1">
              <span className="text-sm text-gray-700">{label}</span>
              <Toggle
                checked={notifications[key]}
                onChange={() =>
                  setNotifications((prev) => ({
                    ...prev,
                    [key]: !prev[key],
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </ProfileCard>
  );
}
