"use client";

import { useState } from "react";
import Link from "next/link";

import ProfileImage from "@/components/ui/ProfileImage";
import { Card } from "@/components/ui/Card";
import CreatePostModal from "./CreatePostModal";
import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";

interface CreatePostBoxProps {
  onPostCreated?: () => void;
}

const CreatePostBox = ({ onPostCreated }: CreatePostBoxProps = {}) => {
  const [activeOrganization, setActiveOrganization] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("active-org");
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  const initials = activeOrganization?.name
    ? activeOrganization.name
      .split(" ")
      .map((n: any) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "JD";

  const handleOpenModal = () => {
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
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
            <Link
              href={`/o/${activeOrganization?.profile_id}`}
              className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0 block hover:opacity-90 transition-opacity">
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

          <Button
            variant="tertiary"
            size="large"
            title="Start a post"
            className="flex-1 text-gray-500"
            onClick={handleOpenModal}
          />
        </div>
      </Card>

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPostCreated={handlePostCreated}
      />
    </>
  );
};

export default CreatePostBox;

