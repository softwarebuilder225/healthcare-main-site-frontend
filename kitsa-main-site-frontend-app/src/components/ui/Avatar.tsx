import React from "react";
import ProfileImage from "@/components/ui/ProfileImage";
import { getInitials } from "@/utils/index";

interface UserAvatarProps {
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  size?: "sm" | "md" | "lg";
  colorClass?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  isAuthenticated,
  user,
  size = "md",
  colorClass = "bg-primary/10 text-primary",
}) => {
  const dim =
    size === "sm"
      ? "h-8 w-8 text-xs"
      : size === "lg"
        ? "h-11 w-11 text-sm"
        : "h-10 w-10 text-sm";

  const resolvedImage = user?.image || "";

  if (isAuthenticated && user) {
    if (user.image) {
      return (
        <ProfileImage
          src={resolvedImage}
          fallbackSrc="/images/profile.png"
          alt={user.name || "Profile"}
          className={`${dim} rounded-full object-cover flex-shrink-0 transition-all duration-200`}
        />
      );
    }
    return (
      <div
        className={`${dim} flex items-center justify-center rounded-full font-semibold flex-shrink-0 ${colorClass}`}
      >
        {getInitials(user.name || "")}
      </div>
    );
  }

  return (
    <div className="h-8 w-8 overflow-hidden rounded-md bg-gray-400">
      <svg
        className="h-full w-full text-gray-200"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    </div>
  );
};
