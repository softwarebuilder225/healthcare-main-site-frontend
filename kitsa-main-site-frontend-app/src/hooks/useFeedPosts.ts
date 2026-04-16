import { useState, useEffect, useRef, useCallback } from "react";
import type { Dispatch, SetStateAction, RefObject } from "react";
import { useSearchParams } from "next/navigation";
import { getFeed } from "@/app/api/social/posts/feed";
import { getPost } from "@/app/api/social/posts/feed";
import { getEngagementStatus } from "@/app/api/social/posts/engagement";
import { createBookmark, deleteBookmark } from "@/app/api/social/posts/bookmarks";
import { useSocialFeed } from "./socialSocketProvider";
import { showErrorToast } from "@/components/ui/Toast";
import { SocialPost } from "@/types/social";

interface UseFeedPostsReturn {
  feedPosts: SocialPost[];
  setFeedPosts: Dispatch<SetStateAction<SocialPost[]>>;
  loading: boolean;
  isRefreshing: boolean;
  loadingMore: boolean;
  newPostsCount: number;
  highlightPostId: string | null;
  observerTarget: RefObject<HTMLDivElement>;
  feedContainerRef: RefObject<HTMLDivElement>;
  fetchFeed: (page?: number, append?: boolean, silent?: boolean) => Promise<void>;
  handleBookmark: (post_uq_id: string, currentlySaved: boolean) => Promise<void>;
  handleShowNewPosts: () => void;
}

export function useFeedPosts(): UseFeedPostsReturn {
  const searchParams = useSearchParams();
  const targetPostId = searchParams.get("post");

  const [feedPosts, setFeedPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [newPosts, setNewPosts] = useState<SocialPost[]>([]);
  const [latestPostTimestamp, setLatestPostTimestamp] = useState<string | null>(null);
  const [highlightPostId, setHighlightPostId] = useState<string | null>(null);

  const latestPostTimestampRef = useRef<string | null>(null);
  const observerTarget = useRef<HTMLDivElement>(null);
  const feedContainerRef = useRef<HTMLDivElement>(null);

  // ── WebSocket real-time feed updates ────────────────────────────────────────
  useSocialFeed({
    onFeedDataReceived: (data: any[], pagination?: any, requestId?: string) => {
      if (!data || data.length === 0) return;

      const currentLatestTimestamp = latestPostTimestampRef.current;

      console.log("[TrialWatch] WebSocket feed data received:", {
        dataLength: data.length,
        requestId,
        latestPostTimestamp: currentLatestTimestamp,
        hasRequestId: !!requestId,
      });

      const newPostsData = data.filter((post) => {
        if (!currentLatestTimestamp) return false;
        const isNewer = new Date(post.created_at) > new Date(currentLatestTimestamp);
        console.log("[TrialWatch] Checking post:", {
          post_uq_id: post.post_uq_id,
          created_at: post.created_at,
          latestPostTimestamp: currentLatestTimestamp,
          isNewer,
        });
        return isNewer;
      });

      console.log("[TrialWatch] New posts detected:", { newPostsCount: newPostsData.length });

      if (newPostsData.length === 0) {
        console.log("[TrialWatch] No new posts detected (all posts are older or equal to latest timestamp)");
        return;
      }

      const sortedNewPosts = [...newPostsData].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setFeedPosts((currentFeed) => {
        const feedPostIds = new Set(currentFeed.map((p) => p.post_uq_id));
        const trulyNewPosts = sortedNewPosts.filter((p) => !feedPostIds.has(p.post_uq_id));

        if (trulyNewPosts.length === 0) {
          console.log("[TrialWatch] All detected posts are already in feed");
          return currentFeed;
        }

        const newestTimestamp = trulyNewPosts[0].created_at;
        setLatestPostTimestamp((prev) => {
          if (!prev || new Date(newestTimestamp) > new Date(prev)) {
            latestPostTimestampRef.current = newestTimestamp;
            return newestTimestamp;
          }
          return prev;
        });

        setNewPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.post_uq_id));
          const uniqueNew = trulyNewPosts.filter((p) => !existingIds.has(p.post_uq_id));
          const merged = [...uniqueNew, ...prev];
          console.log("[TrialWatch] Updated new posts queue:", {
            previousCount: prev.length,
            newCount: uniqueNew.length,
            totalCount: merged.length,
          });
          return merged;
        });

        setNewPostsCount((prev) => {
          const newCount = prev + trulyNewPosts.length;
          console.log("[TrialWatch] Updated new posts count:", {
            prev,
            newCount,
            trulyNewPostsCount: trulyNewPosts.length,
          });
          return newCount;
        });

        return currentFeed;
      });
    },
    onError: (message: string) => {
      console.error("Social feed error:", message);
      showErrorToast(message);
    },
  });

  // ── REST feed fetch ──────────────────────────────────────────────────────────
  const fetchFeed = async (
    page: number = 0,
    append: boolean = false,
    silent: boolean = false
  ) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else if (silent) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getFeed({ page, limit: 20 });
      const posts = response.data || [];

      let postsWithStatus = posts;
      if (posts.length > 0) {
        try {
          const statusMap = await getEngagementStatus({
            post_uq_ids: posts.map((p: any) => p.post_uq_id),
          });
          postsWithStatus = posts.map((p: any) => ({
            ...p,
            user_liked: statusMap[p.post_uq_id]?.user_liked ?? p.user_liked ?? false,
            user_reposted: statusMap[p.post_uq_id]?.user_reposted ?? false,
          }));
        } catch {
          // Non-fatal – render posts without engagement status
        }
      }

      if (append) {
        setFeedPosts((prev) => [...prev, ...postsWithStatus]);
        setHasMore(posts.length === 20);
        setLoadingMore(false);
      } else {
        setFeedPosts(postsWithStatus);
        if (postsWithStatus.length > 0) {
          const firstPostTimestamp = postsWithStatus[0].created_at;
          setLatestPostTimestamp(firstPostTimestamp);
          latestPostTimestampRef.current = firstPostTimestamp;
        }
        setHasMore(posts.length === 20);
        setLoading(false);
        setIsRefreshing(false);
        setCurrentPage(0);
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to load feed");
      if (append) {
        setLoadingMore(false);
      } else {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  };

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    await fetchFeed(nextPage, true);
  }, [currentPage, loadingMore, hasMore]);

  const handleBookmark = useCallback(
    async (post_uq_id: string, currentlySaved: boolean) => {
      try {
        if (currentlySaved) {
          await deleteBookmark(post_uq_id);
        } else {
          await createBookmark({ post_uq_id, collection: null });
        }
        setFeedPosts((prev) =>
          prev.map((p) =>
            p.post_uq_id === post_uq_id
              ? { ...p, user_bookmarked: !currentlySaved }
              : p
          )
        );
      } catch (err: any) {
        showErrorToast(err.message || "Failed to toggle bookmark");
      }
    },
    []
  );

  // ── Intersection Observer for infinite scroll ────────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          loadMorePosts();
        }
      },
      { threshold: 0.1 }
    );
    const currentTarget = observerTarget.current;
    if (currentTarget) observer.observe(currentTarget);
    return () => {
      if (currentTarget) observer.unobserve(currentTarget);
    };
  }, [hasMore, loadingMore, loading, loadMorePosts]);

  // Initial load
  useEffect(() => {
    fetchFeed(0, false);
  }, []);

  // After initial load: if ?post= param given, ensure it's in the feed then scroll to it
  useEffect(() => {
    if (loading || !targetPostId) return;

    const scrollToPost = (id: string) => {
      // Give the DOM a tick to render the new element before scrolling
      requestAnimationFrame(() => {
        const el = document.getElementById(`post-${id}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          setHighlightPostId(id);
          // Clear the highlight after the animation finishes
          setTimeout(() => setHighlightPostId(null), 2500);
        }
      });
    };

    const alreadyInFeed = feedPosts.some((p) => p.post_uq_id === targetPostId);
    if (alreadyInFeed) {
      scrollToPost(targetPostId);
      return;
    }

    // Post not in first page — fetch it directly and prepend
    getPost(targetPostId).then((post) => {
      if (!post) return;
      setFeedPosts((prev) => {
        if (prev.some((p) => p.post_uq_id === post.post_uq_id)) return prev;
        return [post, ...prev];
      });
      scrollToPost(targetPostId);
    });
  }, [loading, targetPostId]);

  // Keep ref in sync with state (avoids stale closure in WebSocket callback)
  useEffect(() => {
    latestPostTimestampRef.current = latestPostTimestamp;
  }, [latestPostTimestamp]);

  // ── Show new posts ───────────────────────────────────────────────────────────
  const handleShowNewPosts = () => {
    if (newPosts.length === 0) return;

    setFeedPosts((prev) => {
      const existingIds = new Set(prev.map((p) => p.post_uq_id));
      const uniqueNew = newPosts.filter((p) => !existingIds.has(p.post_uq_id));
      return [...uniqueNew, ...prev];
    });

    if (newPosts.length > 0) {
      const newestTimestamp = newPosts[0].created_at;
      if (
        !latestPostTimestamp ||
        new Date(newestTimestamp) > new Date(latestPostTimestamp)
      ) {
        setLatestPostTimestamp(newestTimestamp);
        latestPostTimestampRef.current = newestTimestamp;
      }
    }

    setNewPosts([]);
    setNewPostsCount(0);

    if (feedContainerRef.current) {
      feedContainerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return {
    feedPosts,
    setFeedPosts,
    loading,
    isRefreshing,
    loadingMore,
    newPostsCount,
    highlightPostId,
    observerTarget,
    feedContainerRef,
    fetchFeed,
    handleBookmark,
    handleShowNewPosts,
  };
}
