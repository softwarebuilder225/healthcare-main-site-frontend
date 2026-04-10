import React from "react";

import Button from "@/components/ui/Button";

interface UserAccountSecurityFormProps {
  profile: {
    email: string;
  };
  shouldShowSetPassword: boolean;
}

const cardBase =
  "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";
const Divider = () => <div className="border-t border-gray-100 my-3" />;

export default function UserAccountSecurityForm({
  profile,
  shouldShowSetPassword,
}: UserAccountSecurityFormProps) {
  return (
    <div className={`${cardBase}`}>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Account &amp; Security
      </h3>
      <div className="px-4 sm:px-8">
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-[#101828]">Email Address</p>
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
            <p className="text-sm font-medium text-[#101828]">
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
    </div>
  );
}
