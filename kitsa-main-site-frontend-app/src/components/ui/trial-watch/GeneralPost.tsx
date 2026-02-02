"use client";

import { useState } from "react";
import {
  Bookmark,
  MessageCircle,
  Share2,
  ThumbsUp,
  Repeat2,
  Pencil,
  Trash2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card";
import EditPostModal from "./EditPostModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { deletePost } from "@/app/api/social/posts/write";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { formatDate } from "@/utils/datetime";

interface GeneralPostProps {
  post: {
    post_uq_id: string;
    created_at: string;
    content: string;
    tags?: string[];
    media_count?: number;
    media?: {
      media_id: number;
      media_type: string;
      filename: string;
      original_url: string;
      thumbnail_url?: string | null;
      medium_url?: string | null;
      title?: string | null;
      alt_text?: string | null;
    }[];
    author: {
      name: string;
      profile_photo_url?: string;
    };
    like_count: number;
    comment_count: number;
    repost_count: number;
  };
  onPostUpdated?: () => void;
}

const GeneralPost = ({ post, onPostUpdated }: GeneralPostProps) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const postedAt = formatDate(post.created_at);

  const initials = post.author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const engagement = {
    likes: post.like_count,
    comments: post.comment_count,
    reposts: post.repost_count || 0,
    saves: 0, // Not available in feed response
  };

  const imageMedia =
    post.media?.filter((item) => item.media_type === "image") || [];
  const videoMedia =
    post.media?.filter((item) => item.media_type === "video") || [];
  const allMedia = post.media || [];

  const handleDeletePost = async () => {
    setIsDeleting(true);
    try {
      await deletePost({ post_uq_id: post.post_uq_id });
      showSuccessToast("Post deleted successfully");
      setShowDeleteModal(false);
      if (onPostUpdated) {
        onPostUpdated();
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to delete post");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="bg-white border border-gray-200 shadow-sm overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
              {post.author.profile_photo_url ? (
                <ProfileImage
                  src={post.author.profile_photo_url}
                  alt={post.author.name}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-semibold text-sm bg-gray-100 text-gray-600">
                  {initials}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900">
                  {post.author.name}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{postedAt}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsSaved(!isSaved)}
              className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${isSaved ? "text-yellow-500" : "text-gray-400"
                }`}
              aria-label="Save"
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
              aria-label="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-red-600"
              aria-label="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Content */}
        <div>
          <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </p>
        </div>

        {/* Media (images and videos) */}
        {allMedia.length > 0 && (
          <div className="space-y-2">
            {/* Videos */}
            {videoMedia.map((media) => (
              <div
                key={media.media_id}
                className="rounded-lg overflow-hidden border border-gray-200 bg-black"
              >
                <video
                  src={media.original_url}
                  controls
                  className="w-full h-auto max-h-[600px] object-contain"
                  title={media.alt_text || media.title || media.filename}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            ))}

            {/* Images */}
            {imageMedia.length > 0 && (
              <div className="rounded-lg overflow-hidden border border-gray-200">
                {imageMedia.length === 1 ? (
                  <img
                    src={
                      imageMedia[0].medium_url ||
                      imageMedia[0].thumbnail_url ||
                      imageMedia[0].original_url
                    }
                    alt={imageMedia[0].alt_text || imageMedia[0].title || imageMedia[0].filename}
                    className="w-full h-auto object-cover"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-1 bg-black">
                    {imageMedia.map((media) => {
                      const src =
                        media.medium_url ||
                        media.thumbnail_url ||
                        media.original_url;

                      if (!src) return null;

                      return (
                        <img
                          key={media.media_id}
                          src={src}
                          alt={media.alt_text || media.title || media.filename}
                          className="w-full h-full object-cover"
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Chip
                key={index}
                label={`#${tag}`}
                className="bg-blue-100 text-blue-700 border-0 !mr-0 rounded-md text-xs"
              />
            ))}
          </div>
        )}

        <div className="border-t border-gray-200"></div>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-0 pb-3">
        {/* Engagement Stats */}
        <div className="flex flex-wrap sm:justify-center items-center text-sm text-gray-500 w-full gap-1">
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <ThumbsUp className="h-4 w-4" />
            {engagement.likes} likes
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <MessageCircle className="h-4 w-4" />
            {engagement.comments} comments
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <Repeat2 className="h-4 w-4" />
            {engagement.reposts || 0} reposts
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <Bookmark className="h-4 w-4" />
            {engagement.saves || 0} saves
          </span>
        </div>

        <div className="border-t border-gray-200 w-full"></div>

        {/* Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap sm:justify-center w-full gap-1">
          <Button
            variant="tertiary"
            title="Like"
            size="small"
            className="border-none"
            startIcon={
              <ThumbsUp
                className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`}
              />
            }
            onClick={() => setIsLiked(!isLiked)}
          />
          <Button
            variant="tertiary"
            title="Comment"
            size="small"
            className="border-none"
            startIcon={<MessageCircle className="h-4 w-4" />}
          />
          <Button
            variant="tertiary"
            title="Repost"
            size="small"
            className="border-none"
            startIcon={<Repeat2 className="h-4 w-4" />}
          />
          <Button
            variant="tertiary"
            title="Share"
            size="small"
            className="border-none"
            startIcon={<Share2 className="h-4 w-4" />}
          />
        </div>
      </CardFooter>

      <EditPostModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        post={{
          post_uq_id: post.post_uq_id,
          content: post.content,
          tags: post.tags,
          media: post.media,
        }}
        onPostUpdated={() => {
          setIsEditModalOpen(false);
          if (onPostUpdated) {
            onPostUpdated();
          }
        }}
      />

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        title="Delete Post"
        description={
          <span>
            Are you sure you want to delete this post? This action cannot be undone.
          </span>
        }
        confirmText={isDeleting ? "Deleting..." : "Delete"}
        loading={isDeleting}
      />
    </Card>
  );
};

export default GeneralPost;

