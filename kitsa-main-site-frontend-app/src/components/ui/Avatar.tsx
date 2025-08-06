import Image from "next/image";

interface UserAvatarProps {
  isAuthenticated: boolean;
  user?: { name?: string; image?: string | null } | null;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  isAuthenticated,
  user,
}) => {
  if (isAuthenticated && user) {
    if (user.image) {
      return (
        <div className="h-full w-full overflow-hidden">
          <Image
            src={user.image}
            alt="User avatar"
            width={32}
            height={32}
            className="h-full w-full object-cover rounded-xl"
            priority
            unoptimized
          />
        </div>
      );
    }
    return <>{user?.name ? user.name.charAt(0).toUpperCase() : "U"}</>;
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
