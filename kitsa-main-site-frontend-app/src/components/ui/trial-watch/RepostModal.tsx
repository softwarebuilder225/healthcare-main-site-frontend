"use client";

import { useState, useEffect } from "react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RichTextEditor from "@/components/ui/RichTextEditor";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import { formatRelativeTime } from "@/utils";
import { useAuth } from "@/components/contexts/AuthContext";
import StructuredPostCard, {
  parseStructuredContent,
  type StructuredPost,
} from "./StructuredPostCard";
import { SocialPost } from "@/types/social";

interface RepostModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** The post being reposted — used for the embedded preview */
  post: SocialPost;
  /** Called with the reposter's optional comment; should throw on failure */
  onRepost: (content: string) => Promise<void>;
  /** When true the modal edits an existing repost instead of creating a new one */
  isEditMode?: boolean;
  /** Pre-fill the textarea when isEditMode is true */
  initialContent?: string;
}

const RepostModal = ({ isOpen, onClose, post, onRepost, isEditMode = false, initialContent = "" }: RepostModalProps) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset textarea whenever the modal is opened, pre-filling in edit mode
  useEffect(() => {
    if (isOpen) {
      setContent(isEditMode ? initialContent : "");
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeOrganization =
    typeof window !== "undefined" && localStorage.getItem("active-org")
      ? JSON.parse(localStorage.getItem("active-org") || "{}")
      : null;

  const currentUserInitials =
    (activeOrganization?.name || user?.name || "")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "Me";

  const postInitials = post.author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const postedAt = formatRelativeTime(post.created_at);

  // Detect structured post so the preview renders the same as the feed card
  const structuredPost =
    (post.post_metadata?.__kitsa_structured__ === true
      ? (post.post_metadata as StructuredPost)
      : null) ?? parseStructuredContent(post.content ?? "");

  const imageMedia = post.media?.filter((m) => m.media_type === "image") ?? [];

  const handleClose = () => {
    if (isSubmitting) return;
    setContent("");
    onClose();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Tiptap emits "<p></p>" for an empty editor — treat that as no comment
    const isEmpty = !content || content.replace(/<[^>]*>/g, "").trim() === "";
    try {
      await onRepost(isEmpty ? "" : content);
      setContent("");
      onClose();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to repost");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? "Edit Repost" : "Repost"}
      size="lg"
      disableBackdropClose={isSubmitting}
      disableEscapeClose={isSubmitting}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="tertiary"
            title="Cancel"
            size="default"
            className="!border-none !rounded-full px-5 text-gray-600 hover:bg-gray-100"
            onClick={handleClose}
            disabled={isSubmitting}
          />
          <Button
            variant="secondary"
            title={isEditMode ? "Save" : "Post"}
            size="default"
            className="!rounded-full px-6"
            onClick={handleSubmit}
            disabled={isSubmitting}
            endIcon={
              isSubmitting ? <Spin size="small" color="white" /> : undefined
            }
          />
        </div>
      }
    >
      <div className="p-4 space-y-4">
        {/* Current user identity row */}
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-sm font-semibold text-white overflow-hidden">
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "You"}
                className="w-full h-full object-cover"
              />
            ) : activeOrganization?.logo_url ? (
              <img
                src={activeOrganization.logo_url}
                alt={activeOrganization.name || "You"}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold">{currentUserInitials}</span>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {activeOrganization?.name || user?.name || "You"}
            </p>
            <p className="text-xs text-gray-500">Post to Anyone</p>
          </div>
        </div>

        {/* Reposter's comment — rich text editor */}
        <RichTextEditor
          value={content}
          onChange={setContent}
          placeholder="What do you want to talk about?"
          disabled={isSubmitting}
          maxLength={3000}
        />

        {/* Embedded original post preview */}
        <div className="border border-gray-300 rounded-xl overflow-hidden">
          {/* Author row */}
          <div className="flex items-center gap-2.5 px-3 pt-3 pb-2">
            <div className="h-9 w-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden flex-shrink-0">
              {post.author.profile_photo_url ? (
                <img
                  src={post.author.profile_photo_url}
                  alt={post.author.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                postInitials
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {post.author.name}
              </p>
              <p className="text-xs text-gray-500 truncate">
                @{post.author.username_or_slug} · {postedAt}
              </p>
            </div>
          </div>

          {/* Post content — structured card or plain HTML */}
          {structuredPost ? (
            <div className="px-3 pb-3">
              <StructuredPostCard
                type={structuredPost.type}
                data={structuredPost.data}
              />
            </div>
          ) : (
            <div className="px-3 pb-3">
              <div
                className="post-content text-sm text-gray-800 leading-relaxed line-clamp-4"
                dangerouslySetInnerHTML={{ __html: post.content ?? "" }}
              />
            </div>
          )}

          {/* Media thumbnail */}
          {!structuredPost && imageMedia.length > 0 && (
            <img
              src={imageMedia[0].medium_url || imageMedia[0].original_url}
              alt={imageMedia[0].alt_text || ""}
              className="w-full max-h-48 object-cover"
            />
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RepostModal;
