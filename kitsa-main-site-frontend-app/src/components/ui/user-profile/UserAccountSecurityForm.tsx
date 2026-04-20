import React from "react";

import Button from "@/components/ui/Button";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

interface UserAccountSecurityFormProps {
  profile: {
    email: string;
  };
  shouldShowSetPassword: boolean;
}

const Divider = () => <div className="border-t border-gray-100 my-3" />;

export default function UserAccountSecurityForm({
  profile,
  shouldShowSetPassword,
}: UserAccountSecurityFormProps) {
  return (
    <ProfileCard>
      <h3 className="flex text-sm px-5 font-semibold uppercase tracking-wide text-website-100 dark:text-primary-300 items-center">
        Account &amp; Security
      </h3>
      <div className="px-5">
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-secondary-950 dark:text-secondary-100">Email Address</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {profile.email || "—"}
            </p>
          </div>
          <Button
            title="Change"
            variant="tertiary"
            size="small"
            onClick={() => console.log("TODO: change email")}
          />
        </div>
        <Divider />
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-secondary-950 dark:text-secondary-100">
              {shouldShowSetPassword ? "Set Password" : "Password"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {shouldShowSetPassword
                ? "No password set — using Google login"
                : "Last changed 3 months ago"}
            </p>
          </div>
          <Button
            title="Update"
            variant="tertiary"
            size="small"
            onClick={() => console.log("TODO: scroll to password form")}
          />
        </div>
      </div>
    </ProfileCard>
  );
}
