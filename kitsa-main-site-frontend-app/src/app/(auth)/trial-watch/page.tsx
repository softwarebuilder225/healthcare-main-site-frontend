"use client";
import React from "react";

import CreatePostBox from "@/components/ui/trial-watch/compose/CreatePost";
import GeneralPost from "@/components/ui/trial-watch/feed/GeneralPost";
import NewPostsBanner from "@/components/ui/trial-watch/feed/NewPostsBanner";
import { useFeedPosts } from "@/hooks/useFeedPosts";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";

export default function TrialWatchPage() {
  const {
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
  } = useFeedPosts();

  return (
    <div className="px-2 py-1 max-w-7xl mx-auto md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={[{ title: "Trial Watch" }]} />
      <PageHeader label="Trial Watch" title="Trial Watch" />
      <div className="flex flex-row gap-4">
        <div className="hidden sm:block sm:w-[20%]"></div>
        <div
          className="w-full sm:w-[60%] flex flex-col gap-4"
          ref={feedContainerRef}
        >
          <CreatePostBox onPostCreated={() => fetchFeed(0, false, true)} />

          {/* Subtle refresh indicator */}
          {isRefreshing && (
            <div className="text-center py-1 text-xs text-muted-foreground animate-pulse">
              Refreshing…
            </div>
          )}

          <NewPostsBanner count={newPostsCount} onClick={handleShowNewPosts} />

          {/* Feed Posts */}
          {loading && (
            <div className="text-center py-8 text-muted-foreground">
              Loading posts...
            </div>
          )}
          {!loading && feedPosts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No posts yet. Please post something to get started!
            </div>
          )}
          {!loading &&
            feedPosts.map((post) => (
              <div
                key={post.post_uq_id}
                id={`post-${post.post_uq_id}`}
                className={`rounded-xl transition-shadow duration-700 ${
                  highlightPostId === post.post_uq_id
                    ? "ring-2 ring-ring shadow-lg shadow-blue-100"
                    : ""
                }`}
              >
                <GeneralPost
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
              </div>
            ))}

          {/* Infinite Scroll Loader */}
          {loadingMore && (
            <div className="text-center py-8 text-muted-foreground">
              Loading more posts...
            </div>
          )}

          {/* Intersection Observer Target */}
          <div ref={observerTarget} className="h-4" />
        </div>
        <div className="hidden sm:block sm:w-[20%]"></div>
      </div>
    </div>
  );
}

