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

interface UserPasswordUpdateFormProps {
  isPasswordUpdating: boolean;
  shouldShowSetPassword: boolean;
  handlePasswordFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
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
}: UserPasswordUpdateFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const passwordLength = newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";
  const allRequirementsMet = shouldShowSetPassword
    ? passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch
    : passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch &&
      currentPassword !== "";

  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  return (
    <div className={`${cardBase}`}>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        {shouldShowSetPassword ? "Set Password" : "Change Password"}
      </h3>
      <div className="px-4 sm:px-8">
        {shouldShowSetPassword && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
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
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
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
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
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
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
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
              <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full">
                <div className="font-medium mb-3 text-[#133882] text-sm">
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
          <div className="flex justify-end mt-4 sm:mt-6">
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
    </div>
  );
}
