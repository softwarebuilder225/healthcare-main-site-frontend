"use client";
import React, { useEffect, useState } from "react";

import CreatePostBox from "@/components/ui/trial-watch/CreatePost";
import TrialPost from "@/components/ui/trial-watch/TrialPost";
import SitePost from "@/components/ui/trial-watch/SitePost";
import ResearchPost from "@/components/ui/trial-watch/ResearchPost";
import InsightsPost from "@/components/ui/trial-watch/InsightsPost";
import GeneralPost from "@/components/ui/trial-watch/GeneralPost";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getFeed } from "@/app/api/social/posts/feed";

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

  return (
    <div className="px-2 py-1 max-w-7xl mx-auto md:px-10 md:py-4 flex-1 font-roboto">
      <div className="flex flex-row gap-4">
        <div className="hidden sm:block sm:w-[20%]"></div>
        <div className="w-full sm:w-[60%] flex flex-col gap-4">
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
            feedPosts.map((post) => (
              <GeneralPost
                key={post.post_uq_id}
                post={post}
                onPostUpdated={fetchFeed}
              />
            ))}

          {/* Hardcoded posts - keep as requested */}
          <TrialPost {...trialPost} />
          {/* <SitePost {...meridianSitePost} />
          <ResearchPost {...researchPost} />
          <InsightsPost {...kitsaInsightPost} /> */}
          <TrialPost {...rochePost} />
        </div>
        <div className="hidden sm:block sm:w-[20%]"></div>
      </div>
    </div>
  );
}
