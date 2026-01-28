"use client";

import { useState } from "react";
import { Video, Image, FileText } from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card } from "@/components/ui/Card";
import CreatePostModal from "./CreatePostModal";
import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";

interface CreatePostBoxProps {
  onPostCreated?: () => void;
}

const CreatePostBox = ({ onPostCreated }: CreatePostBoxProps = {}) => {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const initials = user?.name
    ? user.name
      .split(" ")
      .map((n) => n[0])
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
            {user?.image ? (
              <ProfileImage
                src={user.image}
                alt={user.name || "User"}
                className="w-full h-full object-cover"
                fallbackSrc=""
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-semibold text-sm bg-gray-100 text-gray-600">
                {initials}
              </div>
            )}
          </div>

          <Button
            variant="tertiary"
            size="large"
            title="Start a post"
            className="flex-1 text-gray-500"
            onClick={handleOpenModal}
          />
        </div>

        <div className="flex items-center justify-around mt-3 pt-2">
          <Button
            variant="tertiary"
            size="small"
            title="Video"
            className="flex items-center gap-2"
            startIcon={<Video className="h-5 w-5 text-green-600" />}
            onClick={handleOpenModal}
          />

          <Button
            variant="tertiary"
            size="small"
            title="Photo"
            className="flex items-center gap-2"
            startIcon={<Image className="h-5 w-5 text-blue-500" />}
            onClick={handleOpenModal}
          />

          <Button
            variant="tertiary"
            size="small"
            title="Write article"
            className="flex items-center gap-2"
            startIcon={<FileText className="h-5 w-5 text-orange-500" />}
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

