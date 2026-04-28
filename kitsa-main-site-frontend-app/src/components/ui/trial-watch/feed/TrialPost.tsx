"use client";

import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  DollarSign,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import MoreButton from "../shared/MoreButton";
import Engagement from "../shared/Engagement";
import { formatRelativeTime } from "@/utils";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";

interface TrialPostProps {
  author: {
    entity_type: string;
    entity_id: number;
    name: string;
    username_or_slug: string;
    profile_photo_url?: string | null;
    verified: boolean;
  };
  post_id: number;
  post_uq_id: string;
  post_type: string;
  created_at: string;
  edited_at?: string | null;
  title: string;
  indication: string;
  content: string;
  tags: string[];
  visibility: string;
  regions: string[];
  statistics: {
    targetEnrollment: number;
    startDate: string;
    studyDuration: string;
    siteCompensation: string;
  };
  engagement: {
    likes: number;
    comments: number;
    reposts?: number;
    saves?: number;
  };
}

const TrialPost = ({
  author,
  post_uq_id,
  created_at,
  title,
  indication,
  content,
  tags,
  regions,
  statistics,
  engagement,
}: TrialPostProps) => {
  const [expanded, setExpanded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [needsTruncation, setNeedsTruncation] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const bgColor = "#f8e8ec";
  const initials = author.name.slice(0, 2).toUpperCase();
  const postedAt = formatRelativeTime(created_at);

  const handleBookmarkButton = async () => {
    /**
     * Need to complete later
     */
    // setIsBookmarking(true);
    // await onBookmark?.(post.post_uq_id, post.user_bookmarked);
    // setIsBookmarking(false);
  };

  // Helper function to extract plain text from HTML
  const getPlainText = (html: string): string => {
    if (typeof window === "undefined") return html;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  // Check if content needs truncation (3+ lines)
  useEffect(() => {
    if (contentRef.current && !expanded) {
      const lineHeight = parseFloat(
        getComputedStyle(contentRef.current).lineHeight
      );
      const maxHeight = lineHeight * 3;
      const actualHeight = contentRef.current.scrollHeight;
      setNeedsTruncation(actualHeight > maxHeight);
    } else if (expanded) {
      // Once expanded, we don't need to check anymore
      setNeedsTruncation(false);
    }
  }, [content, expanded]);

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Check if current user is the author
  const isAuthor = activeOrganization?.profile_id === author?.username_or_slug;

  const handleCopyLink = async () => {
    const postUrl = `${window.location.origin}/trial-watch?post=${post_uq_id}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      showSuccessToast("Link copied to clipboard");
    } catch (err) {
      showErrorToast("Failed to copy link");
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <Card className="bg-card border border-border shadow-sm overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="relative h-12 w-12 rounded-full overflow-hidden border border-border flex-shrink-0">
              {author.profile_photo_url ? (
                <ProfileImage
                  src={author.profile_photo_url}
                  alt={author.name}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center font-semibold text-sm"
                  style={{
                    backgroundColor: bgColor,
                    color: author.name === "Roche" ? "#1976d2" : "#c2185b",
                  }}
                >
                  {initials}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">
                  <a
                    href={`/o/${author.username_or_slug}`}
                    className="text-foreground hover:text-primary hover:underline"
                  >
                    {author.name}
                  </a>
                </span>
                {author.verified && (
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">{postedAt}</p>
            </div>
          </div>
          <MoreButton
            isAuthor={isAuthor}
            bookmarked={isSaved}
            postUqId={post_uq_id}
            onSave={handleBookmarkButton}
            onCopyLink={handleCopyLink}
            onHide={() => showSuccessToast("Post hidden from your feed")}
            onReport={() =>
              showSuccessToast("Post reported. Thank you for your feedback.")
            }
          />
        </div>
      </CardHeader>

      <CardContent className="pb-4 space-y-4">
        {/* Trial Header */}
        <div>
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  className="bg-muted text-foreground border-0 !mr-0 rounded-md"
                  status="tag"
                />
              ))}
            </div>
          )}
          <h2 className="font-semibold text-xl leading-tight mb-2 text-foreground">
            {title}
          </h2>
          <p className="text-foreground">
            <span className="font-medium">Indication:</span> {indication}
          </p>
        </div>

        {/* Description */}
        <div
          ref={contentRef}
          className={`text-foreground leading-relaxed ${!expanded && needsTruncation ? "line-clamp-3" : ""
            }`}
          dangerouslySetInnerHTML={{ __html: content }}
        />

        {/* Expanded Details */}
        {expanded && (
          <div className="space-y-4 animate-fade-in">
            <div className="border-t border-border"></div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Target Enrollment</p>
                  <p className="font-semibold text-foreground">
                    {statistics.targetEnrollment.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Expected Start</p>
                  <p className="font-semibold text-foreground">
                    {statistics.startDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Study Duration</p>
                  <p className="font-semibold text-foreground">
                    {statistics.studyDuration}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Site Compensation</p>
                  <p className="font-semibold text-green-600">
                    {statistics.siteCompensation}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-primary" />
                <p className="text-sm font-medium text-foreground">
                  Target Regions
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {regions.map((region) => (
                  <Chip
                    key={region}
                    label={region}
                    className="bg-card text-foreground border border-border !mr-0 rounded-md"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* More Button - LinkedIn style */}
        {needsTruncation && !expanded && (
          <button
            onClick={() => setExpanded(true)}
            className="text-muted-foreground hover:underline mt-1"
          >
            ... more
          </button>
        )}

        <Button
          variant="secondary"
          title="Easy Apply"
          size="large"
          className="w-full"
          onClick={() => {
            // Handle Easy Apply
          }}
        />

        {/* Engagement Stats */}
        <Engagement
          comments={engagement.comments}
          reposts={engagement.reposts}
          likes={engagement.likes}
          views={0}
          isLiked={isLiked}
          isReposted={false}
          bookmarked={isSaved}
          onComment={() => {
            // Handle comment
          }}
          onRepost={() => {
            // Handle repost
          }}
          onLike={() => setIsLiked(!isLiked)}
          onSave={handleBookmarkButton}
          onShare={() => {
            // Handle share
          }}
        />
      </CardContent>
    </Card>
  );
};

export default TrialPost;

// ── Sample data for component previews ───────────────────────────────────────
export const sampleTrialPost = {
  author: {
    entity_type: "ORG",
    entity_id: 1,
    name: "Roche",
    username_or_slug: "roche",
    profile_photo_url: null,
    verified: true,
  },
  post_id: 1,
  post_uq_id: "preview-trial-1",
  post_type: "TRIAL",
  created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  title: "Phase III Study of Novel JAK Inhibitor in Rheumatoid Arthritis",
  indication: "Rheumatoid Arthritis",
  content:
    "<p>Seeking qualified clinical research sites for a pivotal Phase III randomized, double-blind, placebo-controlled study evaluating the efficacy and safety of RO-7382 in patients with moderate-to-severe active rheumatoid arthritis who have had an inadequate response to methotrexate.</p>",
  tags: ["Phase III", "Oncology", "Randomized"],
  visibility: "PUBLIC",
  regions: ["North America", "Europe", "Asia Pacific"],
  statistics: {
    targetEnrollment: 1200,
    startDate: "Q3 2026",
    studyDuration: "24 months",
    siteCompensation: "$3,500 / patient",
  },
  engagement: { likes: 47, comments: 12, reposts: 8, saves: 23 },
};
