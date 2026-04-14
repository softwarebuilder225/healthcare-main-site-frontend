"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";

import CreatePostBox from "@/components/ui/trial-watch/compose/CreatePost";
// import TrialPost from "@/components/ui/trial-watch/feed/TrialPost";
// import SitePost from "@/components/ui/trial-watch/feed/SitePost";
// import ResearchPost from "@/components/ui/trial-watch/feed/ResearchPost";
// import InsightsPost from "@/components/ui/trial-watch/feed/InsightsPost";
// import { sampleTrialPost } from "@/components/ui/trial-watch/feed/TrialPost";
// import { sampleSitePost } from "@/components/ui/trial-watch/feed/SitePost";
// import { sampleResearchPost } from "@/components/ui/trial-watch/feed/ResearchPost";
// import { sampleInsightsPost } from "@/components/ui/trial-watch/feed/InsightsPost";
import GeneralPost from "@/components/ui/trial-watch/feed/GeneralPost";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getFeed } from "@/app/api/social/posts/feed";
import { getEngagementStatus } from "@/app/api/social/posts/engagement";
import {
  createBookmark,
  deleteBookmark,
} from "@/app/api/social/posts/bookmarks";
import { useSocialFeed } from "@/hooks/socialSocketProvider";
import Button from "@/components/ui/Button";
import { SocialPost } from "@/types/social";

const PREVIEW_TABS = [
  { key: "trial", label: "Trial Announcement" },
  { key: "site", label: "Site Post" },
  { key: "research", label: "Research Post" },
  { key: "insights", label: "KITSA_ANNOUNCEMENT" },
] as const;
type PreviewTab = (typeof PREVIEW_TABS)[number]["key"];

export default function TrialWatchPage() {
  const [feedPosts, setFeedPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [newPosts, setNewPosts] = useState<SocialPost[]>([]);
  const [latestPostTimestamp, setLatestPostTimestamp] = useState<string | null>(
    null
  );
  // const [showPreview, setShowPreview] = useState(false);
  // const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>("trial");
  const latestPostTimestampRef = useRef<string | null>(null); // Ref to avoid stale closure
  const observerTarget = useRef<HTMLDivElement>(null);
  const feedContainerRef = useRef<HTMLDivElement>(null);

  // WebSocket hook for real-time feed updates
  const socialFeed = useSocialFeed({
    onFeedDataReceived: (data: any[], pagination?: any, requestId?: string) => {
      if (!data || data.length === 0) return;

      // Use ref to get current timestamp (avoids stale closure)
      const currentLatestTimestamp = latestPostTimestampRef.current;

      console.log("[TrialWatch] WebSocket feed data received:", {
        dataLength: data.length,
        requestId,
        latestPostTimestamp: currentLatestTimestamp,
        hasRequestId: !!requestId,
      });

      // Check if posts are newer than what we have
      // Backend automatically pushes new posts, so we don't need to check request_id
      const newPostsData = data.filter((post) => {
        if (!currentLatestTimestamp) {
          // If no timestamp set yet, don't treat as new (initial load should use REST API)
          return false;
        }
        const postDate = new Date(post.created_at);
        const latestDate = new Date(currentLatestTimestamp);
        const isNewer = postDate > latestDate;

        console.log("[TrialWatch] Checking post:", {
          post_uq_id: post.post_uq_id,
          created_at: post.created_at,
          latestPostTimestamp: currentLatestTimestamp,
          isNewer,
        });

        return isNewer;
      });

      console.log("[TrialWatch] New posts detected:", {
        newPostsCount: newPostsData.length,
      });

      if (newPostsData.length > 0) {
        // Sort new posts by created_at descending (newest first)
        const sortedNewPosts = [...newPostsData].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        // Filter out posts that are already in the current feed
        // Use functional update to get current feed state
        setFeedPosts((currentFeed) => {
          const feedPostIds = new Set(currentFeed.map((p) => p.post_uq_id));
          const trulyNewPosts = sortedNewPosts.filter(
            (p) => !feedPostIds.has(p.post_uq_id)
          );

          if (trulyNewPosts.length === 0) {
            console.log("[TrialWatch] All detected posts are already in feed");
            return currentFeed;
          }

          // Update latest timestamp to the newest post
          const newestTimestamp = trulyNewPosts[0].created_at;
          setLatestPostTimestamp((prev) => {
            if (!prev || new Date(newestTimestamp) > new Date(prev)) {
              latestPostTimestampRef.current = newestTimestamp; // Update ref
              return newestTimestamp;
            }
            return prev;
          });

          // Add to new posts queue
          setNewPosts((prev) => {
            // Merge and deduplicate by post_uq_id
            const existingIds = new Set(prev.map((p) => p.post_uq_id));
            const uniqueNew = trulyNewPosts.filter(
              (p) => !existingIds.has(p.post_uq_id)
            );
            const merged = [...uniqueNew, ...prev];

            console.log("[TrialWatch] Updated new posts queue:", {
              previousCount: prev.length,
              newCount: uniqueNew.length,
              totalCount: merged.length,
            });

            return merged;
          });

          // Update count based on truly new posts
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
      } else {
        console.log(
          "[TrialWatch] No new posts detected (all posts are older or equal to latest timestamp)"
        );
      }
    },
    onError: (message: string) => {
      console.error("Social feed error:", message);
      showErrorToast(message);
    },
  });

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

      // Use REST API for initial load and pagination
      const response = await getFeed({ page, limit: 20 });
      const posts = response.data || [];

      // Batch-fetch engagement status for all loaded posts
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
        // Append for infinite scroll
        setFeedPosts((prev) => [...prev, ...postsWithStatus]);
        setHasMore(posts.length === 20);
        setLoadingMore(false);
      } else {
        // Initial load
        setFeedPosts(postsWithStatus);
        if (postsWithStatus.length > 0) {
          const firstPostTimestamp = postsWithStatus[0].created_at;
          setLatestPostTimestamp(firstPostTimestamp);
          latestPostTimestampRef.current = firstPostTimestamp; // Update ref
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

  // Load more posts (infinite scroll)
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

  // Intersection Observer for infinite scroll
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
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loadingMore, loading, loadMorePosts]);

  // Initial feed load
  useEffect(() => {
    fetchFeed(0, false);
  }, []);

  // Sync ref with state whenever latestPostTimestamp changes
  useEffect(() => {
    latestPostTimestampRef.current = latestPostTimestamp;
  }, [latestPostTimestamp]);

  // Handle showing new posts
  const handleShowNewPosts = () => {
    if (newPosts.length === 0) return;

    // Prepend new posts to feed
    setFeedPosts((prev) => {
      // Merge and deduplicate
      const existingIds = new Set(prev.map((p) => p.post_uq_id));
      const uniqueNew = newPosts.filter((p) => !existingIds.has(p.post_uq_id));
      return [...uniqueNew, ...prev];
    });

    // Update latest timestamp
    if (newPosts.length > 0) {
      const newestTimestamp = newPosts[0].created_at;
      if (
        !latestPostTimestamp ||
        new Date(newestTimestamp) > new Date(latestPostTimestamp)
      ) {
        setLatestPostTimestamp(newestTimestamp);
        latestPostTimestampRef.current = newestTimestamp; // Update ref
      }
    }

    // Clear new posts
    setNewPosts([]);
    setNewPostsCount(0);

    // Scroll to top smoothly
    if (feedContainerRef.current) {
      feedContainerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <div className="px-2 py-1 max-w-7xl mx-auto md:px-10 md:py-4 flex-1 font-roboto">
      <div className="flex flex-row gap-4">
        <div className="hidden sm:block sm:w-[20%]"></div>
        <div
          className="w-full sm:w-[60%] flex flex-col gap-4"
          ref={feedContainerRef}
        >
          <CreatePostBox onPostCreated={() => fetchFeed(0, false, true)} />

          {/* ── Component Preview Panel ── */}
          {/* <div className="bg-white border border-dashed border-blue-300 rounded-xl overflow-hidden">
            <button
              onClick={() => setShowPreview((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <span>🧩 Post Component Previews</span>
              <span className="text-xs text-gray-400">
                {showPreview ? "▲ Hide" : "▼ Show"}
              </span>
            </button>

            {showPreview && (
              <div className="border-t border-blue-100">
                <div className="flex border-b border-gray-100 bg-gray-50">
                  {PREVIEW_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActivePreviewTab(tab.key)}
                      className={`flex-1 py-2 text-xs font-medium transition-colors ${activePreviewTab === tab.key
                          ? "border-b-2 border-blue-500 text-blue-600 bg-white"
                          : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-4">
                  {activePreviewTab === "trial" && (
                    <TrialPost {...sampleTrialPost} />
                  )}
                  {activePreviewTab === "site" && (
                    <SitePost {...sampleSitePost} />
                  )}
                  {activePreviewTab === "research" && (
                    <ResearchPost {...sampleResearchPost} />
                  )}
                  {activePreviewTab === "insights" && (
                    <InsightsPost {...sampleInsightsPost} />
                  )}
                </div>
              </div>
            )}
          </div> */}

          {/* Subtle refresh indicator */}
          {isRefreshing && (
            <div className="text-center py-1 text-xs text-gray-400 animate-pulse">
              Refreshing…
            </div>
          )}

          {/* New Posts Button */}
          {newPostsCount > 0 && (
            <div className="sticky top-4 z-10 flex justify-center">
              <Button
                onClick={handleShowNewPosts}
                title={`${newPostsCount} new post${newPostsCount !== 1 ? "s" : ""
                  }`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-lg border-none"
              />
            </div>
          )}

          {/* Feed Posts */}
          {loading && (
            <div className="text-center py-8 text-gray-500">
              Loading posts...
            </div>
          )}
          {!loading && feedPosts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No posts yet. Please post something to get started!
            </div>
          )}
          {!loading &&
            feedPosts.map((post) => (
              <GeneralPost
                key={post.post_uq_id}
                post={post}
                onBookmark={handleBookmark}
                onPostUpdated={(updated) => {
                  if (updated) {
                    setFeedPosts((prev) =>
                      prev.map((p) =>
                        p.post_uq_id === post.post_uq_id
                          ? {
                            ...p,
                            content: updated.content,
                            post_metadata: updated.post_metadata,
                          }
                          : p
                      )
                    );
                  }
                  fetchFeed(0, false, true);
                }}
                onPostDeleted={(id) =>
                  setFeedPosts((prev) =>
                    prev.filter((p) => p.post_uq_id !== id)
                  )
                }
              />
            ))}

          {/* Infinite Scroll Loader */}
          {loadingMore && (
            <div className="text-center py-8 text-gray-500">
              Loading more posts...
            </div>
          )}

          {/* Intersection Observer Target */}
          <div ref={observerTarget} className="h-4" />

          {/* Hardcoded posts - keep as requested */}
          {/* <TrialPost {...trialPost} /> */}
          {/* <SitePost {...meridianSitePost} />
          <ResearchPost {...researchPost} />
          <InsightsPost {...kitsaInsightPost} /> */}
          {/* <TrialPost {...rochePost} /> */}
        </div>
        <div className="hidden sm:block sm:w-[20%]"></div>
      </div>
    </div>
  );
}
