"use client";

import { useState } from "react";
import Link from "next/link";
import { FlaskConical, Megaphone } from "lucide-react";

import ProfileImage from "@/components/ui/ProfileImage";
import { Card } from "@/components/ui/Card";
import CreatePostModal, { PostDisplayType } from "./CreatePostModal";
import Button from "@/components/ui/Button";

interface CreatePostBoxProps {
  onPostCreated?: () => void;
}

const POST_TYPE_ACTIONS: {
  type: PostDisplayType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
}[] = [
  { type: "trial_announcement", label: "Trial Announcement", Icon: FlaskConical, iconClass: "text-blue-500" },
  { type: "kitsa_announcement", label: "KITSA Announcement",  Icon: Megaphone,    iconClass: "text-orange-500" },
];

const CreatePostBox = ({ onPostCreated }: CreatePostBoxProps = {}) => {
  const [activeOrganization, setActiveOrganization] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("active-org");
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPostType, setModalPostType] = useState<PostDisplayType>("general");

  const initials = activeOrganization?.name
    ? activeOrganization.name
        .split(" ")
        .map((n: any) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "JD";

  const handleOpenModal = (type: PostDisplayType = "general") => {
    setModalPostType(type);
    setIsModalOpen(true);
  };

  const handlePostCreated = () => {
    setIsModalOpen(false);
    if (onPostCreated) {
      onPostCreated();
    }
  };

  return (
    <>
      <Card className="p-4 mb-4">
        {/* Top row — avatar + "Start a post" */}
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
            <Link
              href={`/o/${activeOrganization?.profile_id}`}
              className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0 block hover:opacity-90 transition-opacity"
            >
              {activeOrganization?.logo_url ? (
                <ProfileImage
                  src={activeOrganization.logo_url}
                  alt={activeOrganization.name || "Organization"}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-semibold text-sm bg-gray-100 text-gray-600">
                  {initials}
                </div>
              )}
            </Link>
          </div>

          <button
            onClick={() => handleOpenModal("general")}
            className="flex-1 text-left px-4 py-2.5 rounded-full border border-gray-300 text-gray-500 text-sm font-medium hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            Start a post
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 mt-3 mb-1" />

        {/* Post type action row — LinkedIn style */}
        <div className="flex items-center justify-around pt-1">
          {POST_TYPE_ACTIONS.map(({ type, label, Icon, iconClass }) => (
            <button
              key={type}
              type="button"
              onClick={() => handleOpenModal(type)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors group"
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${iconClass}`} />
              <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-800 hidden sm:block">
                {label}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        postType={modalPostType}
        onPostCreated={handlePostCreated}
      />
    </>
  );
};

export default CreatePostBox;

