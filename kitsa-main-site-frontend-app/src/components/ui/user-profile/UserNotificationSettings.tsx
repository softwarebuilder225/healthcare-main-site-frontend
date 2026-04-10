import React from "react";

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
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        checked ? "bg-[#3B82F6]" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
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
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";
  const Divider = () => <div className="border-t border-gray-100 my-3" />;

  return (
    <div className={`${cardBase}`}>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Notification Preferences
      </h3>
      <div className="px-4 sm:px-8">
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
    </div>
  );
}
