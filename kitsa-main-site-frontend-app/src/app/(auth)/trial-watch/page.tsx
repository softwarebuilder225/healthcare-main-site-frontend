"use client";
import React, { useEffect, useState } from "react";

import MainCard from "@/components/ui/MainCard";
import CreatePostBox from "@/components/ui/trial-watch/CreatePost";
import TrialPost from "@/components/ui/trial-watch/TrialPost";
import SitePost from "@/components/ui/trial-watch/SitePost";
import ResearchPost from "@/components/ui/trial-watch/ResearchPost";
import InsightsPost from "@/components/ui/trial-watch/InsightsPost";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getFeed } from "@/app/api/social/posts/feed";
import { formatDate } from "@/utils/datetime";

const novartisPost = {
  sponsor: {
    name: "Novartis",
    verified: true,
    color: "#f8e8ec",
  },
  trial: {
    id: "NVS-2024-001",
    title: "STELLAR-3: A Phase III Study of Novel Targeted Therapy in Advanced Non-Small Cell Lung Cancer",
    phase: "Phase III",
    therapeuticArea: "Oncology",
    indication: "Advanced Non-Small Cell Lung Cancer (NSCLC) with EGFR mutations",
    description: "Novartis is launching STELLAR-3, a groundbreaking Phase III clinical trial investigating our novel targeted therapy for patients with advanced NSCLC harboring specific EGFR mutations. This multi-center, randomized, double-blind study aims to demonstrate superior progression-free survival compared to current standard of care. We are seeking experienced oncology sites with strong track records in lung cancer trials and access to molecular testing capabilities. This trial offers competitive per-patient compensation, extensive sponsor support, and the opportunity to contribute to potentially practice-changing research in thoracic oncology.",
    targetEnrollment: 650,
    sitesNeeded: 85,
    regions: ["North America", "Western Europe", "Asia Pacific", "Latin America"],
    startDate: "Q1 2025",
    duration: "36 months",
    compensation: "$12,500 per patient",
  },
  engagement: {
    likes: 127,
    comments: 34,
    reposts: 56,
    saves: 89,
  },
  postedAt: "2 hours ago",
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
  sponsor: {
    name: "Roche",
    verified: true,
    color: "#e3f2fd",
  },
  trial: {
    id: "ROC-2024-042",
    title: "BEACON-HER2: A Phase II Adaptive Study of Novel HER2-Targeted ADC in Metastatic Breast Cancer",
    phase: "Phase II",
    therapeuticArea: "Oncology",
    indication: "HER2-positive Metastatic Breast Cancer with prior treatment",
    description: "Roche is initiating BEACON-HER2, an innovative Phase II adaptive clinical trial evaluating our next-generation antibody-drug conjugate (ADC) targeting HER2 in patients with metastatic breast cancer. This study incorporates a novel adaptive design allowing real-time dose optimization based on emerging safety and efficacy data. We are seeking sites with strong breast cancer research programs, experienced oncology nursing staff, and capacity for frequent patient monitoring. Sites will benefit from comprehensive training, dedicated medical monitor support, and competitive compensation.",
    targetEnrollment: 280,
    sitesNeeded: 45,
    regions: ["North America", "Western Europe", "Australia"],
    startDate: "Q2 2025",
    duration: "24 months",
    compensation: "$15,000 per patient",
  },
  engagement: {
    likes: 89,
    comments: 21,
    reposts: 38,
    saves: 54,
  },
  postedAt: "5 hours ago",
};

export default function TrialWatchPage() {
  const [feedPosts, setFeedPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const response = await getFeed({ page: 0, limit: 20 });
      setFeedPosts(response.data || []);
    } catch (err: any) {
      showErrorToast(err.message || "Failed to load feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  // Convert FeedPost to component props format
  const renderFeedPost = (post: any) => {
    const postedAt = formatDate(post.created_at);
    const engagement = {
      likes: post.like_count,
      comments: post.comment_count,
      reposts: post.repost_count,
      saves: 0, // Not available in feed response
    };

    // For now, render as a simple text post
    // You can enhance this to detect post_type and render appropriate component
    return (
      <div key={post.post_uq_id} className="bg-white border border-gray-200 rounded-[16px] p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
            {post.author.profile_photo_url ? (
              <img
                src={post.author.profile_photo_url}
                alt={post.author.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-sm font-semibold text-gray-600">
                {post.author.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <div className="font-semibold text-gray-900">{post.author.name}</div>
            <div className="text-xs text-gray-500">{postedAt}</div>
          </div>
        </div>
        <div className="mb-3">
          <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
        </div>
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.map((tag: string, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-6 text-sm text-gray-500 pt-3 border-t border-gray-200">
          <span>{engagement.likes} likes</span>
          <span>{engagement.comments} comments</span>
          <span>{engagement.reposts} reposts</span>
        </div>
      </div>
    );
  };

  return (
    <div className="px-2 py-1 max-w-7xl mx-auto md:px-10 md:py-4 flex-1 font-roboto">
      <div className="flex flex-row gap-4">
        <div className="w-[20%]"></div>
        <div className="w-[60%] flex flex-col gap-4">
          <CreatePostBox onPostCreated={fetchFeed} />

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
            feedPosts.map((post) => renderFeedPost(post))}

          {/* Hardcoded posts - keep as requested */}
          <TrialPost {...novartisPost} />
          <SitePost {...meridianSitePost} />
          <ResearchPost {...researchPost} />
          <InsightsPost {...kitsaInsightPost} />
          <TrialPost {...rochePost} />
        </div>
        <div className="w-[20%]"></div>
      </div>
    </div>
  );
}
