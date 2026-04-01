"use client";

import { LoadingOutlined } from "@ant-design/icons";
import {
  MessageCircle,
  Repeat2,
  Heart,
  BarChart3,
  Bookmark,
  Upload,
} from "lucide-react";

interface EngagementProps {
  comments: number;
  reposts?: number;
  likes: number;
  views?: number;
  isLiked?: boolean;
  isReposted?: boolean;
  bookmarked?: boolean;
  isBookmarking?: boolean;
  onComment?: () => void;
  onRepost?: () => void;
  onLike?: () => void;
  onSave?: () => void;
  onShare?: () => void;
}

const Engagement = ({
  comments = 0,
  reposts = 0,
  likes = 0,
  views = 0,
  isLiked = false,
  isReposted = false,
  bookmarked = false,
  isBookmarking = false,
  onComment,
  onRepost,
  onLike,
  onSave,
  onShare,
}: EngagementProps) => {
  const formatCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(0)}K`;
    }
    return count.toString();
  };

  return (
    <div className="flex items-center justify-between text-sm text-gray-500 w-full">
      {/* Section 1: Comment */}
      <button
        onClick={onComment}
        title="Comment"
        className="flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" />
        <span>{formatCount(comments)}</span>
      </button>

      {/* Section 2: Repost */}
      <button
        onClick={onRepost}
        title={isReposted ? "Already reposted" : "Repost"}
        disabled={isReposted}
        className={`flex items-center gap-1.5 px-[5px] py-[3px] transition-opacity ${
          isReposted
            ? "text-green-500 opacity-70 cursor-not-allowed"
            : "hover:opacity-70 cursor-pointer"
        }`}
      >
        <Repeat2
          className={`h-5 w-5 ${
            isReposted ? "fill-green-500 stroke-green-500" : ""
          }`}
        />
        <span>{formatCount(reposts)}</span>
      </button>

      {/* Section 3: Like (Heart) */}
      <button
        onClick={onLike}
        title={isLiked ? "Unlike" : "Like"}
        className={`flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer ${
          isLiked ? "text-rose-500" : ""
        }`}
      >
        <Heart
          className={`h-5 w-5 ${
            isLiked ? "fill-rose-500 stroke-rose-500" : ""
          }`}
        />
        <span>{formatCount(likes)}</span>
      </button>

      {/* Section 4: Views (BarChart3) */}
      <button
        title="Views"
        className="flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
      >
        <BarChart3 className="h-5 w-5" />
        <span>{formatCount(views)}</span>
      </button>

      {/* Section 5: Bookmark & Share */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSave}
          title={bookmarked ? "Unsave" : "Save"}
          className={`flex items-center gap-1 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer ${
            bookmarked ? "text-blue-500" : ""
          }`}
        >
          {isBookmarking ? (
            <LoadingOutlined
              className={`h-5 w-5 ${
                bookmarked ? "fill-blue-500 stroke-blue-500" : ""
              }`}
            />
          ) : (
            <Bookmark
              className={`h-5 w-5 ${
                bookmarked ? "fill-blue-500 stroke-blue-500" : ""
              }`}
            />
          )}
        </button>
        <button
          onClick={onShare}
          title="Share"
          className="flex items-center gap-1 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
        >
          <Upload className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default Engagement;
