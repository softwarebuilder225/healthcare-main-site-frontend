"use client";

import { useState, useRef, useEffect, useCallback } from "react";

import Link from "next/link";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import EditPostModal from "./EditPostModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import MoreButton from "./MoreButton";
import Engagement from "./Engagement";
import { deletePost } from "@/app/api/social/posts/write";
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
import { useAuth } from "@/components/contexts/AuthContext";
import StructuredPostCard, { parseStructuredContent, type StructuredPost } from "./StructuredPostCard";
import {
  Send,
  Trash2,
  CornerDownRight,
  X,
  UserPlus,
  UserCheck,
  Repeat2,
} from "lucide-react";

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
      username_or_slug: string;
      author_id?: number;
      author_type?: "USER" | "ORG";
    };
    like_count: number;
    comment_count: number;
    repost_count: number;
    view_count?: number;
    is_liked?: boolean;
    is_reposted?: boolean;
    user_bookmarked: boolean;
    is_following_author?: boolean;
    post_metadata?: Record<string, any>;
    post_type?: "POST" | "REPOST" | "QUOTE_REPOST" | string;
    type?: string;
    is_repost?: boolean;
    original_post_uq_id?: string;
    repost_quote?: string;
    original_post?: {
      post_uq_id: string;
      content: string;
      created_at: string;
      author: {
        name: string;
        profile_photo_url?: string;
        username_or_slug: string;
      };
    };
  };
  onPostUpdated?: () => void;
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
}

const CommentRow = ({
  comment,
  currentUserId,
  onDelete,
  onReply,
  isNested = false,
}: CommentRowProps) => {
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

  return (
    <div className={`flex gap-2 ${isNested ? "ml-8" : ""}`}>
      <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden">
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

      <div className="flex-1 min-w-0">
        <div className="bg-gray-50 rounded-lg px-3 py-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold text-gray-900 truncate">
              {comment.author_name || "Unknown"}
            </span>
            <div className="flex items-center gap-1 flex-shrink-0">
              <span className="text-xs text-gray-400">
                {comment.created_at
                  ? formatRelativeTime(comment.created_at)
                  : ""}
              </span>
              {isOwner && (
                <button
                  onClick={() => onDelete(comment.comment_id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-0.5"
                  title="Delete comment"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-800 break-words">{comment.content}</p>
        </div>

        <button
          onClick={() =>
            onReply(comment.comment_id, comment.author_name || "user")
          }
          className="text-xs text-gray-500 hover:text-blue-600 mt-0.5 ml-1 transition-colors"
        >
          Reply
        </button>

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <CommentRow
                key={reply.comment_id}
                comment={reply}
                currentUserId={currentUserId}
                onDelete={onDelete}
                onReply={onReply}
                isNested
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ── GeneralPost ──────────────────────────────────────────────────────────────

const GeneralPost = ({ post, onPostUpdated, onPostDeleted, onBookmark }: GeneralPostProps) => {
  const { user } = useAuth();

  // ── Post engagement state ──────────────────────────────────────────────────
  const [isLiked, setIsLiked] = useState(post.is_liked ?? false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isReposted, setIsReposted] = useState(post.is_reposted ?? false);
  const [repostCount, setRepostCount] = useState(post.repost_count ?? 0);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [viewCount, setViewCount] = useState(post.view_count ?? 0);
  const [isFollowing, setIsFollowing] = useState(
    post.is_following_author ?? false
  );
  const [isBookmarking, setIsBookmarking] = useState(false);

  // ── UI state ───────────────────────────────────────────────────────────────
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [needsTruncation, setNeedsTruncation] = useState(false);

  // ── Repost inline form state ────────────────────────────────────────────────
  const [showRepostForm, setShowRepostForm] = useState(false);
  const [repostContent, setRepostContent] = useState("");
  const [isReposting, setIsReposting] = useState(false);
  const repostInputRef = useRef<HTMLTextAreaElement>(null);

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

  const isAuthor =
    activeOrganization?.profile_id === post.author?.username_or_slug;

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
  const handleRepost = async () => {
    if (isReposted) {
      showErrorToast("You have already reposted this post");
      return;
    }
    setIsReposting(true);
    try {
      const result = await repostPost({
        post_uq_id: post.post_uq_id,
        ...(repostContent.trim() && { content: repostContent.trim() }),
      });
      setRepostCount(result?.repost_count ?? repostCount + 1);
      setIsReposted(true);
      setShowRepostForm(false);
      setRepostContent("");
      showSuccessToast("Post reposted successfully");
      // Refresh feed so the new repost appears at the top
      onPostUpdated?.();
    } catch (err: any) {
      showErrorToast(err.message || "Failed to repost");
    } finally {
      setIsReposting(false);
    }
  };

  // ── Follow / Unfollow ─────────────────────────────────────────────────────
  const handleFollowToggle = async () => {
    if (!post.author.author_id) return;
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    try {
      if (wasFollowing) {
        await removeFollow({
          following_type: post.author.author_type ?? "ORG",
          following_id: post.author.author_id,
        });
        showSuccessToast(`Unfollowed ${post.author.name}`);
      } else {
        await createFollow({
          following_type: post.author.author_type ?? "ORG",
          following_id: post.author.author_id,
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
      setComments((prev) => prev.filter((c) => c.comment_id !== comment_id));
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
  const allMedia = post.media || [];

  // ── Repost detection ──────────────────────────────────────────────────────
  const isRepostType =
    post.post_type === "REPOST" ||
    post.post_type === "QUOTE_REPOST" ||
    post.type?.toLowerCase().includes("repost") ||
    post.is_repost === true ||
    !!post.original_post ||
    !!post.original_post_uq_id ||
    post.content?.startsWith("Repost of:");

  // The reposter's added quote text (may be empty)
  const quoteText = post.repost_quote ?? null;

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
  const structuredPost =
    (post.post_metadata?.__kitsa_structured__ === true
      ? (post.post_metadata as StructuredPost)
      : null) ?? parseStructuredContent(post.content ?? "");

  // ── Content formatter: newline → paragraph + hashtag highlighting ─────────
  const formatContent = (html: string): string => {
    let processed = html ?? "";

    // If there are no block-level HTML tags, treat as plain text and
    // convert newlines into proper <p> / <br> structure.
    const hasBlockTags = /<(p|div|br|h[1-6]|ul|ol|li|blockquote)\b/i.test(processed);
    if (!hasBlockTags) {
      processed = processed
        .split(/\n{2,}/)
        .map((para) =>
          para.trim() === ""
            ? "<p><br></p>"          // blank paragraph → visible blank line
            : `<p>${para.replace(/\n/g, "<br>")}</p>`
        )
        .join("");
    } else {
      // For HTML from Tiptap: empty <p></p> have zero height.
      // Replace them with <p><br></p> so the <br> gives them proper line-height.
      processed = processed.replace(/<p>(\s|&nbsp;)*<\/p>/g, "<p><br></p>");
    }

    // Wrap #hashtags (after whitespace or an opening tag) in styled spans.
    return processed.replace(
      /(^|[\s>])(#[a-zA-Z][a-zA-Z0-9_]*)/g,
      (_, before, tag) => `${before}<span class="post-hashtag">${tag}</span>`
    );
  };

  return (
    <div ref={postRef}>
      <Card
        className={`bg-white shadow-sm overflow-visible ${isRepostType ? "border-2 border-teal-400" : "border border-gray-200"
          }`}
      >
        {/* ── Repost attribution banner ── */}
        {isRepostType && (
          <div className="flex items-center gap-1.5 px-4 pt-3 pb-0">
            <Repeat2 className="h-3.5 w-3.5 text-teal-500 flex-shrink-0" />
            <span className="text-xs font-medium text-teal-600">
              {isAuthor ? "You reposted" : `${post.author.name} reposted`}
            </span>
            {isAuthor && (
              <span className="bg-green-100 text-green-700 text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none">
                New
              </span>
            )}
          </div>
        )}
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

                  {/* Follow / Unfollow – shown for non-authors when author_id is available */}
                  {!isAuthor && post.author.author_id && (
                    <button
                      onClick={handleFollowToggle}
                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors ${isFollowing
                        ? "border-gray-300 text-gray-600 hover:bg-gray-50"
                        : "border-blue-500 text-blue-600 hover:bg-blue-50"
                        }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="h-3 w-3" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3 w-3" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <MoreButton
              isAuthor={isAuthor}
              bookmarked={post.user_bookmarked}
              isBookmarking={isBookmarking}
              postUqId={post.post_uq_id}
              onEdit={() => setIsEditModalOpen(true)}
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
            <StructuredPostCard type={structuredPost.type} data={structuredPost.data} />
          ) : isRepostType && post.original_post ? (
            // Only use embedded card when we have full original post data from the backend
            <div className="space-y-2">
              {/* Reposter's optional quote text */}
              {quoteText && (
                <p className="text-gray-900 leading-relaxed">{quoteText}</p>
              )}

              {/* Embedded original post card */}
              <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                {/* Original author row */}
                {post.original_post.author && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-7 w-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden flex-shrink-0">
                      {post.original_post.author.profile_photo_url ? (
                        <img
                          src={post.original_post.author.profile_photo_url}
                          alt={post.original_post.author.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        post.original_post.author.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      )}
                    </div>
                    <a
                      href={`/o/${post.original_post.author.username_or_slug}`}
                      className="text-sm font-semibold text-gray-900 hover:underline leading-none"
                    >
                      {post.original_post.author.name}
                    </a>
                    <span className="text-xs text-gray-400">
                      @{post.original_post.author.username_or_slug}
                    </span>
                    {post.original_post.created_at && (
                      <>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(post.original_post.created_at)}
                        </span>
                      </>
                    )}
                  </div>
                )}
                <p className="text-sm text-gray-800 leading-relaxed line-clamp-4 break-words">
                  {post.original_post.content.replace(/<[^>]+>/g, "")}
                </p>
              </div>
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
              <div
                key={media.media_id}
                className="bg-black"
              >
                <video
                  src={media.original_url}
                  controls
                  className="w-full max-h-[600px] object-contain"
                  title={media.alt_text || media.title || media.filename}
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
                    alt={
                      imageMedia[0].alt_text ||
                      imageMedia[0].title ||
                      imageMedia[0].filename
                    }
                    className="w-full block"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-0.5 bg-black">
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
                          alt={
                            media.alt_text || media.title || media.filename
                          }
                          className="w-full h-full object-cover"
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}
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
              setShowRepostForm(true);
              setShowComments(false);
              setTimeout(() => repostInputRef.current?.focus(), 50);
            }}
            onLike={handleLike}
            onSave={handleBookmarkButton}
            onShare={handleCopyLink}
          />

          {/* ── Inline repost / quote form ── */}
          {showRepostForm && (
            <div className="border-t border-gray-100 pt-3">
              <div className="border border-blue-300 rounded-xl p-3 focus-within:ring-2 focus-within:ring-blue-400 transition-shadow bg-white">
                {/* Composer row */}
                <div className="flex gap-3">
                  <div className="flex-shrink-0 h-9 w-9 rounded-full bg-blue-500 flex items-center justify-center text-sm font-semibold text-white overflow-hidden">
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
                      <span>{currentUserInitials}</span>
                    )}
                  </div>
                  <textarea
                    ref={repostInputRef}
                    value={repostContent}
                    onChange={(e) =>
                      setRepostContent(e.target.value.slice(0, 280))
                    }
                    placeholder="Add a comment..."
                    rows={2}
                    className="flex-1 text-sm text-gray-900 placeholder-gray-400 resize-none focus:outline-none bg-transparent"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleRepost();
                      }
                      if (e.key === "Escape") {
                        setShowRepostForm(false);
                        setRepostContent("");
                      }
                    }}
                  />
                </div>

                {/* Original post preview */}
                <div className="mt-3 border border-gray-200 rounded-lg p-3 bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 overflow-hidden flex-shrink-0">
                      {post.author.profile_photo_url ? (
                        <img
                          src={post.author.profile_photo_url}
                          alt={post.author.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 truncate">
                      {post.author.name}
                    </span>
                    <span className="text-xs text-gray-400 truncate">
                      @{post.author.username_or_slug}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-3 break-words">
                    {post.content.replace(/<[^>]+>/g, "")}
                  </p>
                </div>
              </div>

              {/* Footer: actions only */}
              <div className="flex items-center justify-end gap-2 mt-2 px-1">
                <button
                  onClick={() => {
                    setShowRepostForm(false);
                    setRepostContent("");
                  }}
                  className="px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRepost}
                  disabled={isReposting}
                  className="px-5 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 transition-colors"
                >
                  {isReposting ? "Posting…" : "Post"}
                </button>
              </div>
            </div>
          )}

          {/* ── Inline comment section ── */}
          {showComments && (
            <div className="border-t border-gray-100 pt-3 space-y-3">
              {/* Comment input */}
              <div className="flex gap-2">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600">
                  {currentUserInitials}
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  {replyTo && (
                    <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      <CornerDownRight className="h-3 w-3" />
                      <span>Replying to {replyTo.author_name}</span>
                      <button
                        onClick={() => setReplyTo(null)}
                        className="ml-auto text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <textarea
                      ref={commentInputRef}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={
                        replyTo
                          ? `Reply to ${replyTo.author_name}...`
                          : "Write a comment..."
                      }
                      rows={1}
                      className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitComment();
                        }
                      }}
                    />
                    <button
                      onClick={handleSubmitComment}
                      disabled={isSubmittingComment || !commentText.trim()}
                      className="flex-shrink-0 p-2 text-blue-600 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                    >
                      <Send className="h-4 w-4" />
                    </button>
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
                      className="text-sm text-blue-600 hover:underline w-full text-center py-1"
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
          onPostUpdated?.();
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
