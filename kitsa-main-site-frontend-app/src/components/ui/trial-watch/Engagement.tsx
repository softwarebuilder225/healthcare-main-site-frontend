"use client";

import { LoadingOutlined } from "@ant-design/icons";
import {
  ThumbsUp,
  MessageCircle,
  Repeat2,
  Bookmark,
  Share2,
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
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };

  return (
    <div className="flex items-center border-t border-gray-100 pt-1 -mx-1">
      {/* Like */}
      <button
        onClick={onLike}
        title={isLiked ? "Unlike" : "Like"}
        className={`flex items-center justify-center gap-2 flex-1 py-2 rounded-full text-sm font-medium transition-colors hover:bg-gray-100 ${
          isLiked ? "text-blue-600" : "text-gray-500"
        }`}
      >
        <ThumbsUp
          className={`h-5 w-5 ${isLiked ? "fill-blue-600 stroke-blue-600" : ""}`}
        />
        <span>{likes > 0 ? `${formatCount(likes)} ` : ""}Like</span>
      </button>

      {/* Comment */}
      <button
        onClick={onComment}
        title="Comment"
        className="flex items-center justify-center gap-2 flex-1 py-2 rounded-full text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100"
      >
        <MessageCircle className="h-5 w-5" />
        <span>{comments > 0 ? `${formatCount(comments)} ` : ""}Comment</span>
      </button>

      {/* Repost */}
      <button
        onClick={onRepost}
        title={isReposted ? "Already reposted" : "Repost"}
        disabled={isReposted}
        className={`flex items-center justify-center gap-2 flex-1 py-2 rounded-full text-sm font-medium transition-colors ${
          isReposted
            ? "text-green-500 cursor-not-allowed"
            : "text-gray-500 hover:bg-gray-100 cursor-pointer"
        }`}
      >
        <Repeat2
          className={`h-5 w-5 ${isReposted ? "fill-green-500 stroke-green-500" : ""}`}
        />
        <span>{reposts > 0 ? `${formatCount(reposts)} ` : ""}Repost</span>
      </button>

      {/* Bookmark */}
      <button
        onClick={onSave}
        title={bookmarked ? "Unsave" : "Save"}
        className={`flex items-center justify-center gap-2 flex-1 py-2 rounded-full text-sm font-medium transition-colors hover:bg-gray-100 ${
          bookmarked ? "text-blue-600" : "text-gray-500"
        }`}
      >
        {isBookmarking ? (
          <LoadingOutlined className="h-5 w-5" />
        ) : (
          <Bookmark
            className={`h-5 w-5 ${bookmarked ? "fill-blue-600 stroke-blue-600" : ""}`}
          />
        )}
        <span>Save</span>
      </button>

      {/* Share */}
      <button
        onClick={onShare}
        title="Share"
        className="flex items-center justify-center gap-2 flex-1 py-2 rounded-full text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100"
      >
        <Share2 className="h-5 w-5" />
        <span>Share</span>
      </button>
    </div>
  );
};

export default Engagement;
