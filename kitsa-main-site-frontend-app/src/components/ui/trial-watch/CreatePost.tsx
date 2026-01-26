"use client";

import { Video, Image, FileText } from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card } from "@/components/ui/Card";

interface CreatePostBoxProps {
  user?: {
    name?: string;
    image?: string;
  };
}

const CreatePostBox = ({ user }: CreatePostBoxProps = {}) => {
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "JD";

  return (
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

        <button className="flex-1 text-left px-4 py-3 rounded-full border border-gray-300 hover:bg-gray-50 transition-colors text-gray-500">
          Start a post
        </button>
      </div>

      <div className="flex items-center justify-around mt-3 pt-2">
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
          <Video className="h-5 w-5 text-green-600" />
          <span className="text-sm font-medium text-gray-500">Video</span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
          <Image className="h-5 w-5 text-blue-500" />
          <span className="text-sm font-medium text-gray-500">Photo</span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
          <FileText className="h-5 w-5 text-orange-500" />
          <span className="text-sm font-medium text-gray-500">Write article</span>
        </button>
      </div>
    </Card>
  );
};

export default CreatePostBox;

