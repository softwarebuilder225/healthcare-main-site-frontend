"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";

import CreatePostBox from "@/components/ui/trial-watch/CreatePost";
import TrialPost from "@/components/ui/trial-watch/TrialPost";
import SitePost from "@/components/ui/trial-watch/SitePost";
import ResearchPost from "@/components/ui/trial-watch/ResearchPost";
import InsightsPost from "@/components/ui/trial-watch/InsightsPost";
import GeneralPost from "@/components/ui/trial-watch/GeneralPost";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getFeed } from "@/app/api/social/posts/feed";
import { useSocialFeed } from "@/hooks/socialSocketProvider";
import Button from "@/components/ui/Button";

const trialPost = {
  author: {
    entity_type: "ORG",
    entity_id: 1,
    name: "Novartis",
    username_or_slug: "novartis",
    profile_photo_url: null,
    verified: true,
  },
  post_id: 1,
  post_uq_id: "NVS-2024-001",
  post_type: "trial",
  created_at: "2025-01-29T15:00:00.000000+00:00",
  edited_at: null,
  title: "STELLAR-3: A Phase III Study of Novel Targeted Therapy in Advanced Non-Small Cell Lung Cancer",
  indication: "Advanced Non-Small Cell Lung Cancer (NSCLC) with EGFR mutations",
  content: "Novartis is launching STELLAR-3, a groundbreaking Phase III clinical trial investigating our novel targeted therapy for patients with advanced NSCLC harboring specific EGFR mutations. This multi-center, randomized, double-blind study aims to demonstrate superior progression-free survival compared to current standard of care. We are seeking experienced oncology sites with strong track records in lung cancer trials and access to molecular testing capabilities. This trial offers competitive per-patient compensation, extensive sponsor support, and the opportunity to contribute to potentially practice-changing research in thoracic oncology.",
  tags: ["Phase III", "Oncology", "85 Sites Needed"],
  visibility: "public",
  regions: ["North America", "Western Europe", "Asia Pacific", "Latin America"],
  statistics: {
    targetEnrollment: 650,
    startDate: "Q1 2025",
    studyDuration: "36 months",
    siteCompensation: "$12,500 per patient",
  },
  engagement: {
    likes: 127,
    comments: 34,
    reposts: 56,
    saves: 89,
  },
};

const meridianSitePost = {
  organization: {
    name: "Meridian Clinical Research",
    verified: true,
    color: "#f0fdf4",
    location: "Multi-site Network • 38 Locations Nationwide",
  },
  site: {
    headline: "Seeking Oncology & Immunology Trial Partnerships",
    description: "Meridian Clinical Research is actively expanding our oncology and immunology trial portfolio. With a dedicated network of experienced investigators and research coordinators, we're prepared to deliver exceptional enrollment performance and data quality for Phase II-IV studies. Our state-of-the-art facilities are equipped with infusion centers, on-site labs, and advanced imaging capabilities.",
    capabilities: [
      "24/7 Patient Monitoring",
      "On-site Infusion Center",
      "Central Lab Integration",
      "EDC Experienced",
      "Diverse Patient Population",
      "Rapid IRB Approval"
    ],
    therapeuticAreas: ["Oncology", "Immunology", "Hematology", "Rare Diseases"],
    metrics: [
      { label: "Avg. Enrollment Rate", value: "94%" },
      { label: "Patient Retention", value: "97%" },
      { label: "Trials Completed", value: "200+" },
    ],
    callToAction: "Ready to discuss your upcoming oncology or immunology trials. Let's connect!",
  },
  engagement: {
    likes: 156,
    comments: 42,
    reposts: 78,
    saves: 93,
  },
  postedAt: "4 hours ago",
};

const researchPost = {
  source: {
    name: "New England Journal of Medicine",
    type: "Peer-Reviewed",
    color: "#fef3c7",
  },
  article: {
    title: "Breakthrough in CAR-T Cell Therapy: Long-term Remission Rates in Refractory B-Cell Lymphoma",
    authors: ["Dr. Sarah Chen", "Dr. Michael Roberts", "Dr. Elena Vasquez"],
    journal: "NEJM • Vol. 391, No. 24",
    publishedDate: "Dec 2024",
    abstract: "This landmark study presents 5-year follow-up data from 420 patients treated with next-generation CAR-T cell therapy, demonstrating unprecedented 67% complete remission rates in previously refractory B-cell lymphoma cases. The findings suggest a paradigm shift in treatment approaches for hematological malignancies.",
    doi: "10.1056/NEJMoa2024567",
    tags: ["CAR-T Therapy", "Oncology", "Immunotherapy", "Hematology"],
  },
  engagement: {
    likes: 234,
    comments: 89,
    reposts: 156,
    saves: 112,
  },
  postedAt: "8 hours ago",
};

const kitsaInsightPost = {
  source: {
    name: "Kitsa",
    verified: true,
    color: "#e0f2fe",
  },
  insight: {
    title: "Top Regions for Alzheimer's Clinical Trials in 2025",
    subtitle: "Patient population analysis across the United States",
    description: "Our latest analysis identifies the most promising regions for Alzheimer's disease clinical trials based on patient population density, growth projections, and available research infrastructure.",
    category: "Market Intelligence",
    regions: [
      { region: "Florida", population: "580K+", growthRate: "+12%", sitesAvailable: 47 },
      { region: "California", population: "520K+", growthRate: "+8%", sitesAvailable: 62 },
      { region: "Texas", population: "410K+", growthRate: "+15%", sitesAvailable: 38 },
      { region: "Arizona", population: "180K+", growthRate: "+18%", sitesAvailable: 24 },
    ],
    keyTakeaway: "Florida and Arizona show the highest growth rates, making them ideal targets for upcoming Alzheimer's trials seeking diverse patient populations.",
  },
  engagement: {
    likes: 312,
    comments: 67,
    reposts: 189,
    saves: 145,
  },
  postedAt: "1 day ago",
};

const rochePost = {
  author: {
    entity_type: "ORG",
    entity_id: 2,
    name: "Roche",
    username_or_slug: "roche",
    profile_photo_url: null,
    verified: true,
  },
  post_id: 2,
  post_uq_id: "ROC-2024-042",
  post_type: "trial",
  created_at: "2025-01-29T12:00:00.000000+00:00",
  edited_at: null,
  title: "BEACON-HER2: A Phase II Adaptive Study of Novel HER2-Targeted ADC in Metastatic Breast Cancer",
  indication: "HER2-positive Metastatic Breast Cancer with prior treatment",
  content: "Roche is initiating BEACON-HER2, an innovative Phase II adaptive clinical trial evaluating our next-generation antibody-drug conjugate (ADC) targeting HER2 in patients with metastatic breast cancer. This study incorporates a novel adaptive design allowing real-time dose optimization based on emerging safety and efficacy data. We are seeking sites with strong breast cancer research programs, experienced oncology nursing staff, and capacity for frequent patient monitoring. Sites will benefit from comprehensive training, dedicated medical monitor support, and competitive compensation.",
  tags: ["Phase II", "Oncology", "45 Sites Needed"],
  visibility: "public",
  regions: ["North America", "Western Europe", "Australia"],
  statistics: {
    targetEnrollment: 280,
    startDate: "Q2 2025",
    studyDuration: "24 months",
    siteCompensation: "$15,000 per patient",
  },
  engagement: {
    likes: 89,
    comments: 21,
    reposts: 38,
    saves: 54,
  },
};

export default function TrialWatchPage() {
  const [feedPosts, setFeedPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [newPosts, setNewPosts] = useState<any[]>([]);
  const [latestPostTimestamp, setLatestPostTimestamp] = useState<string | null>(null);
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
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        // Filter out posts that are already in the current feed
        // Use functional update to get current feed state
        setFeedPosts((currentFeed) => {
          const feedPostIds = new Set(currentFeed.map((p) => p.post_uq_id));
          const trulyNewPosts = sortedNewPosts.filter((p) => !feedPostIds.has(p.post_uq_id));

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
            const uniqueNew = trulyNewPosts.filter((p) => !existingIds.has(p.post_uq_id));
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
              trulyNewPostsCount: trulyNewPosts.length
            });
            return newCount;
          });

          return currentFeed;
        });
      } else {
        console.log("[TrialWatch] No new posts detected (all posts are older or equal to latest timestamp)");
      }
    },
    onError: (message: string) => {
      console.error("Social feed error:", message);
      showErrorToast(message);
    },
  });

  const fetchFeed = async (page: number = 0, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      // Use REST API for initial load and pagination
      const response = await getFeed({ page, limit: 20 });
      const posts = response.data || [];

      if (append) {
        // Append for infinite scroll
        setFeedPosts((prev) => [...prev, ...posts]);
        setHasMore(posts.length === 20);
        setLoadingMore(false);
      } else {
        // Initial load
        setFeedPosts(posts);
        if (posts.length > 0) {
          const firstPostTimestamp = posts[0].created_at;
          setLatestPostTimestamp(firstPostTimestamp);
          latestPostTimestampRef.current = firstPostTimestamp; // Update ref
        }
        setHasMore(posts.length === 20);
        setLoading(false);
        setCurrentPage(0);
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to load feed");
      if (append) {
        setLoadingMore(false);
      } else {
        setLoading(false);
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
      if (!latestPostTimestamp || new Date(newestTimestamp) > new Date(latestPostTimestamp)) {
        setLatestPostTimestamp(newestTimestamp);
        latestPostTimestampRef.current = newestTimestamp; // Update ref
      }
    }

    // Clear new posts
    setNewPosts([]);
    setNewPostsCount(0);

    // Scroll to top smoothly
    if (feedContainerRef.current) {
      feedContainerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="px-2 py-1 max-w-7xl mx-auto md:px-10 md:py-4 flex-1 font-roboto">
      <div className="flex flex-row gap-4">
        <div className="hidden sm:block sm:w-[20%]"></div>
        <div className="w-full sm:w-[60%] flex flex-col gap-4" ref={feedContainerRef}>
          <CreatePostBox onPostCreated={() => fetchFeed(0, false)} />

          {/* New Posts Button */}
          {newPostsCount > 0 && (
            <div className="sticky top-4 z-10 flex justify-center">
              <Button
                onClick={handleShowNewPosts}
                title={`${newPostsCount} new post${newPostsCount !== 1 ? "s" : ""}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-lg border-none"
              />
            </div>
          )}

          {/* Feed Posts */}
          {loading && (
            <div className="text-center py-8 text-gray-500">Loading posts...</div>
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
                onPostUpdated={() => fetchFeed(0, false)}
              />
            ))}

          {/* Infinite Scroll Loader */}
          {loadingMore && (
            <div className="text-center py-8 text-gray-500">Loading more posts...</div>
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
