import React, { useState } from "react";

import {
  EyeInvisibleOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
} from "@ant-design/icons";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

interface UserPasswordUpdateFormProps {
  isPasswordUpdating: boolean;
  shouldShowSetPassword: boolean;
  handlePasswordFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  allRequirementsMet: boolean;
}

function Req({ met, label }: { met: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      {met ? (
        <CheckOutlined className="text-[#475569] flex-shrink-0" />
      ) : (
        <CloseOutlined className="text-red-500 flex-shrink-0" />
      )}
      <span className="text-xs">{label}</span>
    </li>
  );
}

export default function UserPasswordUpdateForm({
  isPasswordUpdating,
  shouldShowSetPassword,
  handlePasswordFormSubmit,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  allRequirementsMet,
}: UserPasswordUpdateFormProps) {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const passwordLength = newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";

  return (
    <ProfileCard>
      <h3 className="flex text-sm px-6 pt-5 pb-4 font-semibold uppercase tracking-wide text-kitsa-navy dark:text-primary/60 items-center border-b border-border">
        {shouldShowSetPassword ? "Set Password" : "Change Password"}
      </h3>
      <div className="px-6 py-5">
        {shouldShowSetPassword && (
          <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <p className="text-sm text-kitsa-navy">
              <strong>Set up a password</strong> to enable email/password login
              in addition to your Google account.
            </p>
          </div>
        )}
        <form onSubmit={handlePasswordFormSubmit}>
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
            <div className="flex flex-col w-full gap-4">
              {!shouldShowSetPassword && (
                <div className="relative">
                  <TextField
                    label="Current Password"
                    type={showCurrentPassword ? "text" : "password"}
                    autoComplete="current-password"
                    fullWidth
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    showCounter={false}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none pt-7"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    tabIndex={-1}
                  >
                    {showCurrentPassword ? (
                      <EyeInvisibleOutlined className="text-lg" />
                    ) : (
                      <EyeOutlined className="text-lg" />
                    )}
                  </button>
                </div>
              )}
              <div className="relative">
                <TextField
                  label="New Password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  fullWidth
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  showCounter={false}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none pt-7"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  tabIndex={-1}
                >
                  {showNewPassword ? (
                    <EyeInvisibleOutlined className="text-lg" />
                  ) : (
                    <EyeOutlined className="text-lg" />
                  )}
                </button>
              </div>
              <div className="relative">
                <TextField
                  label="Confirm Password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  showCounter={false}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none pt-7"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeInvisibleOutlined className="text-lg" />
                  ) : (
                    <EyeOutlined className="text-lg" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-col w-full lg:max-w-sm">
              <div className="bg-background rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-muted-foreground w-full">
                <div className="font-medium mb-3 text-kitsa-navy dark:text-primary/60 text-sm">
                  Password Requirements
                </div>
                <ul className="space-y-3">
                  <Req met={passwordLength} label="At least 8 characters" />
                  <Req met={hasLowercase} label="One lowercase letter" />
                  <Req met={hasUppercase} label="One uppercase letter" />
                  <Req met={hasNumber} label="One number" />
                  <Req
                    met={hasSpecial}
                    label="One special character (e.g. ! @ # $ %)"
                  />
                  <Req met={passwordsMatch} label="Passwords match" />
                </ul>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-5 sm:mt-6">
            <Button
              title={shouldShowSetPassword ? "Set Password" : "Update Password"}
              variant="secondary"
              size="large"
              type="submit"
              disabled={!allRequirementsMet || isPasswordUpdating}
              className="w-full sm:w-auto"
              endIcon={
                isPasswordUpdating ? (
                  <Spin size="small" color="white" />
                ) : undefined
              }
            />
          </div>
        </form>
      </div>
    </ProfileCard>
  );
}
