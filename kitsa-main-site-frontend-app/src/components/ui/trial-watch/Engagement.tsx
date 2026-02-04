"use client";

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
  isSaved?: boolean;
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
  isSaved = false,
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
        className="flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" />
        <span>{formatCount(comments)}</span>
      </button>

      {/* Section 2: Repost */}
      <button
        onClick={onRepost}
        className={`flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer ${isReposted ? "text-primary" : ""
          }`}
      >
        <Repeat2 className={`h-5 w-5 ${isReposted ? "fill-current" : ""}`} />
        <span>{formatCount(reposts)}</span>
      </button>

      {/* Section 3: Like (Heart) */}
      <button
        onClick={onLike}
        className={`flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer ${isLiked ? "text-primary" : ""
          }`}
      >
        <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
        <span>{formatCount(likes)}</span>
      </button>

      {/* Section 4: Views (BarChart3) - Highlighted in blue/cyan */}
      <button
        className="flex items-center gap-1.5 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
      >
        <BarChart3 className="h-5 w-5" />
        <span>{formatCount(views)}</span>
      </button>

      {/* Section 5: Bookmark & Share */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSave}
          className={`flex items-center gap-1 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer ${isSaved ? "text-primary" : ""
            }`}
        >
          <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
        </button>
        <button
          onClick={onShare}
          className="flex items-center gap-1 px-[5px] py-[3px] hover:opacity-70 transition-opacity cursor-pointer"
        >
          <Upload className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default Engagement;
