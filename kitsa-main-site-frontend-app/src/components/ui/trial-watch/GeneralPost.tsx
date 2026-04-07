"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

import Link from "next/link";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import EditPostModal from "./EditPostModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import RepostModal from "./RepostModal";
import MoreButton from "./MoreButton";
import Engagement from "./Engagement";
import DocumentViewer from "@/components/ui/DocumentViewer";
import { deletePost, editPost } from "@/app/api/social/posts/write";
import {
  likePost,
  unlikePost,
  recordPostView,
  repostPost,
} from "@/app/api/social/posts/engagement";
import {
  createComment,
  listComments,
  deleteComment,
  type CommentItem,
} from "@/app/api/social/posts/comments";
import { createFollow, removeFollow } from "@/app/api/social/follow";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { formatRelativeTime } from "@/utils";

// ─────────────────────────────────────────────────────────────────────────────
// LinkedIn-style image carousel used when a post has ≥2 images
// ─────────────────────────────────────────────────────────────────────────────
interface CarouselImage {
  src: string;
  alt: string;
}

const ImageCarousel = ({ images }: { images: CarouselImage[] }) => {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdx((i) => (i - 1 + images.length) % images.length);
  };
  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdx((i) => (i + 1) % images.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) delta > 0 ? setIdx((i) => (i + 1) % images.length) : setIdx((i) => (i - 1 + images.length) % images.length);
    touchStartX.current = null;
  };

  // progress bar width per slide
  const progress = ((idx + 1) / images.length) * 100;

  return (
    <>
      {/* ── Carousel ── */}
      <div
        className="relative w-full overflow-hidden select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Slide strip — each slide is a 3:2 aspect-ratio box so all images
            occupy identical height and no black letterbox ever appears */}
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {images.map((img, i) => (
            <div key={i} className="w-full flex-shrink-0 relative" style={{ aspectRatio: "3/2" }}>
              <img
                src={img.src}
                alt={img.alt}
                className="absolute inset-0 w-full h-full object-cover block"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Prev / Next arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous image"
          className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next image"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Top-right: title bar with page count */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-black/40 to-transparent pointer-events-none">
          <span className="text-white text-xs font-semibold drop-shadow" />
          <span className="text-white text-xs font-semibold drop-shadow">
            {idx + 1} / {images.length}
          </span>
        </div>

        {/* Bottom bar: progress + fullscreen */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 px-3 py-2 bg-gradient-to-t from-black/50 to-transparent">
          <span className="text-white text-xs font-semibold shrink-0">
            {idx + 1} / {images.length}
          </span>
          {/* Progress track */}
          <div className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300 ease-in-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Fullscreen button */}
          <button
            type="button"
            aria-label="View fullscreen"
            onClick={(e) => { e.stopPropagation(); setLightbox(true); }}
            className="text-white/80 hover:text-white transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center"
          onClick={() => setLightbox(false)}
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white text-3xl leading-none z-10"
            aria-label="Close"
          >
            ×
          </button>
          {/* Image */}
          <img
            src={images[idx].src}
            alt={images[idx].alt}
            className="max-w-full max-h-[85vh] object-contain rounded"
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />
          {/* Prev / Next in lightbox */}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + images.length) % images.length); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % images.length); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          {/* Counter */}
          <p className="mt-3 text-white/60 text-sm">{idx + 1} / {images.length}</p>
        </div>
      )}
    </>
  );
};
import { useAuth } from "@/components/contexts/AuthContext";
import StructuredPostCard, {
  parseStructuredContent,
  type StructuredPost,
} from "./StructuredPostCard";
import {
  Send,
  CornerDownRight,
  X,
  UserPlus,
  UserCheck,
  Repeat2,
  ThumbsUp,
  MoreHorizontal,
} from "lucide-react";
import { SocialPost } from "@/types/social";

interface GeneralPostProps {
  post: SocialPost;
  onPostUpdated?: (updated?: { content: string; post_metadata?: Record<string, any> }) => void;
  onPostDeleted?: (post_uq_id: string) => void;
  onBookmark?: (post_uq_id: string, currentlySaved: boolean) => Promise<void>;
}

// ── Comment Row ──────────────────────────────────────────────────────────────

interface CommentRowProps {
  comment: CommentItem;
  currentUserId?: string;
  onDelete: (comment_id: number) => void;
  onReply: (comment_id: number, author_name: string) => void;
  isNested?: boolean;
  /** ID of the top-level comment — used so nested replies flatten under the same parent */
  rootCommentId?: number;
}

const CommentRow = ({
  comment,
  currentUserId,
  onDelete,
  onReply,
  isNested = false,
  rootCommentId,
}: CommentRowProps) => {
  // Replies start collapsed — user reveals them with "See previous replies"
  const [showReplies, setShowReplies] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [needsTruncation, setNeedsTruncation] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const initials = comment.author_name
    ? comment.author_name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "?";

  const isOwner =
    currentUserId !== undefined &&
    String(currentUserId) === String(comment.user_id);

  // Detect whether this comment needs a "…more" truncation toggle
  useEffect(() => {
    if (textRef.current) {
      const lh = parseFloat(getComputedStyle(textRef.current).lineHeight) || 20;
      setNeedsTruncation(textRef.current.scrollHeight > lh * 3 + 4);
    }
  }, [comment.content]);

  // Close ··· menu when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  const hasReplies = !isNested && !!comment.replies && comment.replies.length > 0;
  const repliesVisible = hasReplies && showReplies;

  // When replying from a nested comment, target the root parent so all
  // replies stay flat under the same top-level comment (LinkedIn behaviour)
  const replyTargetId = isNested
    ? (rootCommentId ?? comment.comment_id)
    : comment.comment_id;

  return (
    <div className={`flex gap-2.5 ${isNested ? "ml-9" : ""}`}>
      {/* Left column: avatar + vertical thread line */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 28 }}>
        <div className="h-7 w-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden flex-shrink-0">
          {comment.author_photo_url ? (
            <img
              src={comment.author_photo_url}
              alt={comment.author_name || ""}
              className="w-full h-full object-cover"
            />
          ) : (
            initials
          )}
        </div>
        {/* Vertical connector line — only while replies are open */}
        {repliesVisible && (
          <div className="w-0.5 flex-1 bg-gray-200 mt-1 rounded-full" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        {/* Name row */}
        <div className="flex items-start justify-between gap-1">
          <span className="text-sm font-semibold text-gray-900 leading-tight">
            {comment.author_name || "Unknown"}
          </span>
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2 mt-0.5">
            {comment.is_edited && (
              <span className="text-xs text-gray-400">(edited)</span>
            )}
            <span className="text-xs text-gray-400 whitespace-nowrap">
              {comment.created_at ? formatRelativeTime(comment.created_at) : ""}
            </span>
            {/* ··· menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu((v) => !v)}
                className="text-gray-400 hover:text-gray-600 p-0.5 rounded transition-colors"
                title="More options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-6 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[110px] py-1">
                  {isOwner ? (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onDelete(comment.comment_id);
                      }}
                      className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowMenu(false)}
                      className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Report
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comment text — truncated to 3 lines with "…more" */}
        <p
          ref={textRef}
          className={`text-sm text-gray-800 break-words mt-0.5 leading-snug${!expanded && needsTruncation ? " line-clamp-3" : ""
            }`}
        >
          {comment.content}
        </p>
        {needsTruncation && !expanded && (
          <button
            onClick={() => setExpanded(true)}
            className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
          >
            …more
          </button>
        )}

        {/* Actions: Like · Reply */}
        <div className="flex items-center gap-0.5 mt-1.5">
          <button className="text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors px-1 py-0.5 flex items-center gap-1">
            <ThumbsUp className="h-3 w-3" />
            {comment.like_count > 0 && <span>{comment.like_count}</span>}
            Like
          </button>
          <span className="text-gray-300 text-xs select-none mx-0.5">·</span>
          <button
            onClick={() => onReply(replyTargetId, comment.author_name || "user")}
            className="text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors px-1 py-0.5"
          >
            Reply{!isNested && comment.reply_count > 0 ? ` ${comment.reply_count}` : ""}
          </button>
        </div>

        {/* "See previous replies" / "Hide replies" toggle */}
        {hasReplies && (
          <button
            onClick={() => setShowReplies((v) => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 mt-1.5 transition-colors"
          >
            <CornerDownRight className="h-3 w-3" />
            {showReplies
              ? "Hide replies"
              : `See previous ${comment.replies!.length === 1
                ? "reply"
                : `${comment.replies!.length} replies`
              }`}
          </button>
        )}

        {/* Nested replies */}
        {repliesVisible && (
          <div className="mt-2 space-y-3">
            {comment.replies!.map((reply) => (
              <CommentRow
                key={reply.comment_id}
                comment={reply}
                currentUserId={currentUserId}
                onDelete={onDelete}
                onReply={onReply}
                isNested
                rootCommentId={comment.comment_id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ── GeneralPost ──────────────────────────────────────────────────────────────

const GeneralPost = ({
  post,
  onPostUpdated,
  onPostDeleted,
  onBookmark,
}: GeneralPostProps) => {
  const { user } = useAuth();

  // ── Post engagement state ──────────────────────────────────────────────────
  const [isLiked, setIsLiked] = useState(post.user_liked ?? false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isReposted, setIsReposted] = useState(post.user_reposted ?? false);
  const [repostCount, setRepostCount] = useState(post.repost_count ?? 0);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [viewCount, setViewCount] = useState(post.view_count ?? 0);
  const [isFollowing, setIsFollowing] = useState(
    post.is_following_author ?? false
  );
  const [isBookmarking, setIsBookmarking] = useState(false);

  // ── UI state ───────────────────────────────────────────────────────────────
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditRepostModalOpen, setIsEditRepostModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [needsTruncation, setNeedsTruncation] = useState(false);

  // ── Repost modal state ────────────────────────────────────────────────────
  const [showRepostModal, setShowRepostModal] = useState(false);

  // ── Comment section state ──────────────────────────────────────────────────
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentPage, setCommentPage] = useState(0);
  const [hasMoreComments, setHasMoreComments] = useState(false);
  const [replyTo, setReplyTo] = useState<{
    comment_id: number;
    author_name: string;
  } | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);
  const postRef = useRef<HTMLDivElement>(null);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);
  const viewRecordedRef = useRef(false);

  const postedAt = formatRelativeTime(post.created_at);

  // ── View recording via IntersectionObserver (fires once) ──────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting && !viewRecordedRef.current) {
          viewRecordedRef.current = true;
          try {
            const result = await recordPostView({
              post_uq_id: post.post_uq_id,
            });
            if (result?.view_count !== undefined) {
              setViewCount(result.view_count);
            }
          } catch {
            // Silent fail – views are best-effort
          }
        }
      },
      { threshold: 0.5 }
    );

    const el = postRef.current;
    if (el) observer.observe(el);
    return () => {
      if (el) observer.unobserve(el);
    };
  }, [post.post_uq_id]);

  // ── Truncation check ──────────────────────────────────────────────────────
  useEffect(() => {
    if (contentRef.current && !isExpanded) {
      const lineHeight = parseFloat(
        getComputedStyle(contentRef.current).lineHeight
      );
      setNeedsTruncation(contentRef.current.scrollHeight > lineHeight * 3);
    } else if (isExpanded) {
      setNeedsTruncation(false);
    }
  }, [post.content, isExpanded]);

  const activeOrganization =
    typeof window !== "undefined" && localStorage.getItem("active-org")
      ? JSON.parse(localStorage.getItem("active-org") || "{}")
      : null;

  console.log('Post data:', post);
  console.log("activeOrganization:", activeOrganization);

  const isAuthor =
    // Posting as org: active org's profile_id matches the post author slug
    (activeOrganization?.profile_id != null &&
      activeOrganization.profile_id === post.author?.username_or_slug) ||
    // Posting as user: logged-in user's id matches the post author entity_id
    (post.author?.entity_type === "USER" &&
      user?.id != null &&
      String(user.id) === String(post.author?.entity_id));

  const initials = post.author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const currentUserInitials =
    activeOrganization?.name || user?.name
      ? (activeOrganization?.name || user?.name || "")
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
      : "Me";

  // ── Like / Unlike ─────────────────────────────────────────────────────────
  const handleLike = async () => {
    const wasLiked = isLiked;
    const prevCount = likeCount;

    // Optimistic update
    setIsLiked(!wasLiked);
    setLikeCount(wasLiked ? prevCount - 1 : prevCount + 1);

    try {
      if (wasLiked) {
        const result = await unlikePost({ post_uq_id: post.post_uq_id });
        if (result?.like_count !== undefined) setLikeCount(result.like_count);
      } else {
        const result = await likePost({ post_uq_id: post.post_uq_id });
        if (result?.like_count !== undefined) setLikeCount(result.like_count);
      }
    } catch (err: any) {
      // Rollback on failure
      setIsLiked(wasLiked);
      setLikeCount(prevCount);
      showErrorToast(err.message || "Failed to update like");
    }
  };

  // ── Repost ────────────────────────────────────────────────────────────────
  // Called by RepostModal — should throw on failure so the modal stays open
  const handleRepost = async (content: string) => {
    const result = await repostPost({
      post_uq_id: post.post_uq_id,
      ...(content && { content }),
    });
    setRepostCount(result?.repost_count ?? repostCount + 1);
    setIsReposted(true);
    setShowRepostModal(false);
    showSuccessToast("Post reposted successfully");
    onPostUpdated?.();
  };

  // ── Edit Repost ───────────────────────────────────────────────────────────
  // Called by RepostModal in edit mode — should throw on failure so the modal stays open
  const handleEditRepost = async (content: string) => {
    await editPost({
      post_uq_id: post.post_uq_id,
      ...(content ? { content } : {}),
    });
    setIsEditRepostModalOpen(false);
    showSuccessToast("Repost updated successfully");
    onPostUpdated?.(content ? { content } : undefined);
  };

  // ── Follow / Unfollow ─────────────────────────────────────────────────────
  const handleFollowToggle = async () => {
    if (!post.author.entity_id) return;
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    try {
      if (wasFollowing) {
        await removeFollow({
          following_type: post.author.entity_type ?? "ORG",
          following_id: post.author.entity_id,
        });
        showSuccessToast(`Unfollowed ${post.author.name}`);
      } else {
        await createFollow({
          following_type: post.author.entity_type ?? "ORG",
          following_id: post.author.entity_id,
        });
        showSuccessToast(`Now following ${post.author.name}`);
      }
    } catch (err: any) {
      setIsFollowing(wasFollowing);
      showErrorToast(err.message || "Failed to update follow");
    }
  };

  // ── Comments ──────────────────────────────────────────────────────────────
  const loadComments = useCallback(
    async (page: number = 0, append: boolean = false) => {
      setCommentsLoading(true);
      try {
        const result = await listComments({
          post_uq_id: post.post_uq_id,
          page,
          limit: 10,
          replies_limit: 3,
        });
        // handleApiResponse returns the full body: {status, message, data: {...}}
        const responseData = (result as any)?.data;
        const newComments: CommentItem[] = responseData?.comments ?? [];
        if (append) {
          setComments((prev) => [...prev, ...newComments]);
        } else {
          setComments(newComments);
        }
        setHasMoreComments(responseData?.pagination?.has_next ?? false);
      } catch (err: any) {
        showErrorToast(err.message || "Failed to load comments");
      } finally {
        setCommentsLoading(false);
      }
    },
    [post.post_uq_id]
  );

  const handleToggleComments = () => {
    const next = !showComments;
    setShowComments(next);
    if (next && comments.length === 0) {
      loadComments(0);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;
    setIsSubmittingComment(true);
    try {
      await createComment({
        post_uq_id: post.post_uq_id,
        content: commentText.trim(),
        parent_comment_id: replyTo?.comment_id ?? null,
      });
      setCommentCount((prev) => prev + 1);
      setCommentText("");
      setReplyTo(null);
      // Reload from page 0 to show the new comment
      setCommentPage(0);
      await loadComments(0);
    } catch (err: any) {
      showErrorToast(err.message || "Failed to post comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (comment_id: number) => {
    try {
      await deleteComment({ comment_id });
      setCommentCount((prev) => Math.max(0, prev - 1));
      setComments((prev) =>
        prev
          .filter((c) => c.comment_id !== comment_id)
          .map((c) => ({
            ...c,
            replies: (c.replies ?? []).filter((r) => r.comment_id !== comment_id),
          }))
      );
      showSuccessToast("Comment deleted");
    } catch (err: any) {
      showErrorToast(err.message || "Failed to delete comment");
    }
  };

  const handleBookmarkButton = async () => {
    setIsBookmarking(true);
    await onBookmark?.(post.post_uq_id, post.user_bookmarked);
    setIsBookmarking(false);
  };

  const handleLoadMoreComments = () => {
    const nextPage = commentPage + 1;
    setCommentPage(nextPage);
    loadComments(nextPage, true);
  };

  // ── Misc handlers ─────────────────────────────────────────────────────────
  const handleCopyLink = async () => {
    const postUrl = `${window.location.origin}/trial-watch?post=${post.post_uq_id}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      showSuccessToast("Link copied to clipboard");
    } catch {
      showErrorToast("Failed to copy link");
    }
  };

  const handleDeletePost = async () => {
    setIsDeleting(true);
    try {
      await deletePost({ post_uq_id: post.post_uq_id });
      showSuccessToast("Post deleted successfully");
      setShowDeleteModal(false);
      onPostDeleted?.(post.post_uq_id);
    } catch (err: any) {
      showErrorToast(err.message || "Failed to delete post");
    } finally {
      setIsDeleting(false);
    }
  };

  const imageMedia = post.media?.filter((m) => m.media_type === "image") || [];
  const videoMedia = post.media?.filter((m) => m.media_type === "video") || [];
  const docMedia = post.media?.filter((m) => m.media_type === "pdf" || m.media_type === "document") || [];
  const allMedia = post.media || [];

  // ── Repost detection ──────────────────────────────────────────────────────
  const isRepostType =
    post.post_type === "repost" ||
    !!post.original_post ||
    post.content?.startsWith("Repost of:");

  // The reposter's quote comment — stored in post.repost_quote or post.content for repost-type posts
  const quoteText: string | null =
    post.repost_quote ??
    (isRepostType && !post.content?.startsWith("Repost of:") ? post.content ?? null : null);

  // Original post data — either from the nested object or parsed from content
  const originalPostData =
    post.original_post ??
    (post.content?.startsWith("Repost of:")
      ? {
        post_uq_id: "",
        content: post.content.replace(/^Repost of:\s*/i, "").trim(),
        created_at: "",
        author: null as null,
      }
      : null);

  // ── Structured content detection ──────────────────────────────────────────
  // Never parse a repost's content as a structured post — it holds the reposter's quote text
  const structuredPost = isRepostType
    ? null
    : (post.post_metadata?.__kitsa_structured__ === true
      ? (post.post_metadata as StructuredPost)
      : null) ?? parseStructuredContent(post.content ?? "");

  // ── Content formatter: newline → paragraph + hashtag highlighting ─────────
  const formatContent = (html: string): string => {
    let processed = html ?? "";

    // If there are no block-level HTML tags, treat as plain text and
    // convert newlines into proper <p> / <br> structure.
    const hasBlockTags = /<(p|div|br|h[1-6]|ul|ol|li|blockquote)\b/i.test(
      processed
    );
    if (!hasBlockTags) {
      processed = processed
        .split(/\n{2,}/)
        .map((para) =>
          para.trim() === ""
            ? "<p><br></p>"
            : `<p>${para.replace(/\n/g, "<br>")}</p>`
        )
        .join("");
    } else {
      processed = processed.replace(/<p>(\s|&nbsp;)*<\/p>/g, "<p><br></p>");
    }

    // Wrap #hashtags (after whitespace or an opening tag) in styled anchor links.
    return processed.replace(
      /(^|[\s>])(#[a-zA-Z][a-zA-Z0-9_]*)/g,
      (_, before, tag) =>
        `${before}<a href="/trial-watch?tag=${encodeURIComponent(
          tag.slice(1)
        )}" class="post-hashtag">${tag}</a>`
    );
  };

  return (
    <div ref={postRef}>
      <Card
        className={`bg-white shadow-sm overflow-visible ${isRepostType ? "border-2 border-teal-400" : "border border-gray-200"
          }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <Link
                href={`/o/${post.author.username_or_slug}`}
                className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0 block hover:opacity-90 transition-opacity"
                aria-label={`View ${post.author.name}'s profile`}
              >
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
              </Link>

              <div className="min-w-0">
                {/* Name · @handle · time on one row */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <a
                    href={`/o/${post.author.username_or_slug}`}
                    className="font-semibold text-gray-900 hover:text-[#1677FF] hover:underline leading-tight"
                  >
                    {post.author.name}
                  </a>
                  <span className="text-xs text-gray-400">
                    @{post.author.username_or_slug}
                  </span>
                  <span className="text-gray-300 text-xs">·</span>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {postedAt}
                  </span>

                  {/* Follow / Unfollow – temporarily hidden */}
                </div>
              </div>
            </div>

            <MoreButton
              isAuthor={isAuthor}
              bookmarked={post.user_bookmarked}
              isBookmarking={isBookmarking}
              postUqId={post.post_uq_id}
              onEdit={() => {
                if (isRepostType) {
                  setIsEditRepostModalOpen(true);
                } else {
                  setIsEditModalOpen(true);
                }
              }}
              onDelete={() => setShowDeleteModal(true)}
              onSave={handleBookmarkButton}
              onCopyLink={handleCopyLink}
              onHide={() => showSuccessToast("Post hidden from your feed")}
              onReport={() =>
                showSuccessToast("Post reported. Thank you for your feedback.")
              }
            />
          </div>
        </CardHeader>

        <CardContent className="pb-0 space-y-0">
          {/* Content / Repost / Structured */}
          {structuredPost ? (
            <StructuredPostCard
              type={structuredPost.type}
              data={structuredPost.data}
            />
          ) : isRepostType ? (
            // LinkedIn-style repost: reposter's quote above, then bordered original card
            <div className="space-y-2">
              {/* Reposter's optional quote text */}
              {quoteText && (
                <div
                  className="post-content text-gray-900 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatContent(quoteText) }}
                />
              )}

              {/* Embedded post card — same layout as RepostModal preview */}
              {(() => {
                const origPost = post.original_post ?? post;
                const origAuthorInitials = origPost.author?.name
                  ? origPost.author.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
                  : "?";
                const origPostedAt = origPost.created_at ? formatRelativeTime(origPost.created_at) : "";
                // Only parse structured content from a genuine original post (not the repost fallback)
                const hasOriginal = !!post.original_post;
                const origStructuredPost = hasOriginal
                  ? ((origPost.post_metadata?.__kitsa_structured__ === true
                    ? (origPost.post_metadata as StructuredPost)
                    : null) ?? parseStructuredContent(origPost.content ?? ""))
                  : null;
                const origImages = (origPost.media ?? []).filter((m) => m.media_type === "image");
                const origVideos = (origPost.media ?? []).filter((m) => m.media_type === "video");
                return (
                  <div className="border border-gray-300 rounded-xl overflow-hidden">
                    {/* Author row */}
                    <div className="flex items-center gap-2.5 px-3 pt-3 pb-2">
                      <div className="h-9 w-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden flex-shrink-0">
                        {origPost.author?.profile_photo_url ? (
                          <img
                            src={origPost.author.profile_photo_url}
                            alt={origPost.author.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          origAuthorInitials
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {origPost.author?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          @{origPost.author?.username_or_slug}
                          {origPostedAt ? ` · ${origPostedAt}` : ""}
                        </p>
                      </div>
                    </div>

                    {/* Post content — structured card or plain HTML */}
                    {origStructuredPost ? (
                      <div className="px-3 pb-3">
                        <StructuredPostCard
                          type={origStructuredPost.type}
                          data={origStructuredPost.data}
                        />
                      </div>
                    ) : (
                      <div className="px-3 pb-3">
                        <div
                          className="post-content text-sm text-gray-800 leading-relaxed line-clamp-4"
                          dangerouslySetInnerHTML={{ __html: origPost.content ?? "" }}
                        />
                      </div>
                    )}

                    {/* Media — video first, then all images */}
                    {!origStructuredPost && origVideos.length > 0 && (
                      <video
                        src={origVideos[0].original_url}
                        controls
                        className="w-full max-h-48 object-cover"
                      />
                    )}
                    {!origStructuredPost && origImages.length === 1 && (
                      <img
                        src={origImages[0].medium_url || origImages[0].original_url}
                        alt={origImages[0].alt_text || ""}
                        className="w-full object-cover"
                      />
                    )}
                    {!origStructuredPost && origImages.length > 1 && (
                      <div className="grid grid-cols-2 gap-0.5 bg-black">
                        {origImages.map((m) => (
                          <img
                            key={m.media_id}
                            src={m.medium_url || m.original_url}
                            alt={m.alt_text || ""}
                            className="w-full h-40 object-cover"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            // Normal content render — strip "Repost of:" prefix if present
            <div>
              <div
                ref={contentRef}
                className={`post-content text-gray-900 leading-relaxed ${!isExpanded && needsTruncation ? "line-clamp-3" : ""
                  }`}
                dangerouslySetInnerHTML={{
                  __html: formatContent(
                    isRepostType
                      ? post.content.replace(/^Repost of:\s*/i, "")
                      : post.content
                  ),
                }}
              />
              {needsTruncation && !isExpanded && (
                <button
                  onClick={() => setIsExpanded(true)}
                  className="text-gray-500 hover:underline mt-1"
                >
                  ... more
                </button>
              )}
            </div>
          )}
        </CardContent>

        {/* Media — full-width, outside padded CardContent */}
        {allMedia.length > 0 && (
          <div className="mt-3 space-y-1">
            {videoMedia.map((media) => (
              <div key={media.media_id} className="bg-black">
                <video
                  src={media.original_url}
                  controls
                  className="w-full max-h-[600px] object-contain"
                  title={media.alt_text || media.filename}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            ))}

            {imageMedia.length > 0 && (
              <>
                {imageMedia.length === 1 ? (
                  <img
                    src={
                      imageMedia[0].medium_url ||
                      imageMedia[0].thumbnail_url ||
                      imageMedia[0].original_url
                    }
                    alt={imageMedia[0].alt_text || imageMedia[0].filename}
                    className="w-full block"
                  />
                ) : (
                  <ImageCarousel
                    images={imageMedia.map((m) => ({
                      src: m.medium_url || m.thumbnail_url || m.original_url,
                      alt: m.alt_text || m.filename || "",
                    }))}
                  />
                )}
              </>
            )}

            {docMedia.map((media) => (
              <div key={media.media_id} className="px-4 pb-2">
                <DocumentViewer
                  src={media.original_url}
                  fileName={media.filename || media.alt_text || "document"}
                  fileSizeBytes={media.file_size}
                  compact
                />
              </div>
            ))}
          </div>
        )}

        <CardContent className="pt-3 pb-4 space-y-4">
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

          {/* Engagement bar */}
          <Engagement
            comments={commentCount}
            reposts={repostCount}
            likes={likeCount}
            views={viewCount}
            isLiked={isLiked}
            isReposted={isReposted}
            bookmarked={post.user_bookmarked}
            isBookmarking={isBookmarking}
            onComment={handleToggleComments}
            onRepost={() => {
              if (isReposted) {
                showErrorToast("You have already reposted this post");
                return;
              }
              setShowRepostModal(true);
              setShowComments(false);
            }}

            onLike={handleLike}
            onSave={handleBookmarkButton}
            onShare={handleCopyLink}
          />

          {/* ── Inline comment section ── */}
          {showComments && (
            <div className="border-t border-gray-100 pt-3 space-y-3">
              {/* Comment input — LinkedIn pill style */}
              <div className="flex gap-2.5 items-start">
                {/* Current user avatar */}
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-semibold text-white overflow-hidden mt-0.5">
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
                    <span className="text-xs font-semibold">
                      {currentUserInitials}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Replying-to badge */}
                  {replyTo && (
                    <div className="flex items-center gap-1 text-xs text-blue-600 mb-1.5 ml-0.5">
                      <CornerDownRight className="h-3 w-3 flex-shrink-0" />
                      <span>
                        Replying to{" "}
                        <strong>{replyTo.author_name}</strong>
                      </span>
                      <button
                        onClick={() => setReplyTo(null)}
                        className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  {/* Pill input row */}
                  <div className="flex items-center gap-2 border border-gray-300 rounded-full px-4 py-2 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 transition-all bg-white">
                    <textarea
                      ref={commentInputRef}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment…"
                      rows={1}
                      className="flex-1 text-sm bg-transparent resize-none focus:outline-none placeholder-gray-400 leading-5"
                      style={{ minHeight: "20px", maxHeight: "80px" }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitComment();
                        }
                      }}
                    />
                    {commentText.trim() && (
                      <button
                        onClick={handleSubmitComment}
                        disabled={isSubmittingComment}
                        className="flex-shrink-0 text-blue-600 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                        title="Post comment"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Comments list */}
              {commentsLoading ? (
                <div className="text-center text-sm text-gray-500 py-2">
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center text-sm text-gray-400 py-2">
                  No comments yet. Be the first!
                </div>
              ) : (
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <CommentRow
                      key={comment.comment_id}
                      comment={comment}
                      currentUserId={user?.id}
                      onDelete={handleDeleteComment}
                      onReply={(id, name) => {
                        setReplyTo({ comment_id: id, author_name: name });
                        commentInputRef.current?.focus();
                      }}
                    />
                  ))}
                  {hasMoreComments && (
                    <button
                      onClick={handleLoadMoreComments}
                      className="text-sm font-semibold text-blue-600 hover:underline py-1"
                    >
                      Load more comments
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Repost Modal (create) ── */}
      <RepostModal
        isOpen={showRepostModal}
        onClose={() => setShowRepostModal(false)}
        post={post}
        onRepost={handleRepost}
      />

      {/* ── Repost Modal (edit) ── */}
      <RepostModal
        isOpen={isEditRepostModalOpen}
        onClose={() => setIsEditRepostModalOpen(false)}
        post={post.original_post ?? post}
        onRepost={handleEditRepost}
        isEditMode
        initialContent={quoteText ?? ""}
      />

      <EditPostModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        postUqId={post.post_uq_id}
        initialContent={post.content}
        initialPostType={post.post_type}
        initialPostMetadata={post.post_metadata}
        initialMedia={post.media?.map((m) => ({
          media_id: m.media_id,
          media_url: m.original_url || m.medium_url || m.thumbnail_url || "",
          media_type: m.media_type as "image" | "video" | "pdf" | "document",
          alt_text: m.alt_text,
          media_order: m.media_order,
        }))}
        onPostUpdated={(updated) => {
          setIsEditModalOpen(false);
          onPostUpdated?.(updated);
        }}
      />

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        title="Delete Post"
        description={
          <span>
            Are you sure you want to delete this post? This action cannot be
            undone.
          </span>
        }
        confirmText={isDeleting ? "Deleting..." : "Delete"}
        loading={isDeleting}
      />
    </div>
  );
};

export default GeneralPost;
