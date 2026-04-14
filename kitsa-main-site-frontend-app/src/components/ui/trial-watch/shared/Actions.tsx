"use client";

import { ThumbsUp, MessageCircle, Repeat2, Share2 } from "lucide-react";
import Button from "@/components/ui/Button";

interface ActionsProps {
  isLiked?: boolean;
  isReposted?: boolean;
  onLike?: () => void;
  onComment?: () => void;
  onRepost?: () => void;
  onShare?: () => void;
}

const Actions = ({
  isLiked = false,
  isReposted = false,
  onLike,
  onComment,
  onRepost,
  onShare,
}: ActionsProps) => {
  return (
    <div className="flex flex-wrap sm:flex-nowrap sm:justify-center w-full gap-1">
      <Button
        variant="tertiary"
        title="Like"
        size="small"
        className="border-none"
        startIcon={
          <ThumbsUp className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
        }
        onClick={onLike}
      />
      <Button
        variant="tertiary"
        title="Comment"
        size="small"
        className="border-none"
        startIcon={<MessageCircle className="h-4 w-4" />}
        onClick={onComment}
      />
      <Button
        variant="tertiary"
        title="Repost"
        size="small"
        className="border-none"
        startIcon={
          <Repeat2 className={`h-4 w-4 ${isReposted ? "fill-current" : ""}`} />
        }
        onClick={onRepost}
      />
      <Button
        variant="tertiary"
        title="Share"
        size="small"
        className="border-none"
        startIcon={<Share2 className="h-4 w-4" />}
        onClick={onShare}
      />
    </div>
  );
};

export default Actions;

