"use client";

import { useState } from "react";
import {
  Building2,
  MapPin,
  CheckCircle2,
  ThumbsUp,
  MessageCircle,
  Repeat2,
  Bookmark,
  Users,
  Award,
  Stethoscope,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/Card";
import MoreButton from "../shared/MoreButton";

interface SitePostProps {
  organization: {
    name: string;
    logo?: string;
    verified: boolean;
    color: string;
    location: string;
  };
  site: {
    headline: string;
    description: string;
    capabilities: string[];
    therapeuticAreas: string[];
    metrics: {
      label: string;
      value: string;
    }[];
    callToAction: string;
  };
  engagement: {
    likes: number;
    comments: number;
    reposts: number;
    saves: number;
  };
  postedAt: string;
}

const SitePost = ({
  organization,
  site,
  engagement,
  postedAt,
}: SitePostProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isReposted, setIsReposted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const initials = organization.name.slice(0, 2).toUpperCase();

  const handleBookmarkButton = async () => {
    /**
     * Need to complete later
     */
    // setIsBookmarking(true);
    // await onBookmark?.(post.post_uq_id, post.user_bookmarked);
    // setIsBookmarking(false);
  };

  return (
    <Card className="bg-card border border-border shadow-sm overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-border flex-shrink-0">
              {organization.logo ? (
                <ProfileImage
                  src={organization.logo}
                  alt={organization.name}
                  className="w-full h-full object-cover"
                  fallbackSrc=""
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ backgroundColor: organization.color }}
                >
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">
                  {organization.name}
                </span>
                {organization.verified && (
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                )}
                <Chip
                  label="Research Site"
                  className="bg-green-100 text-green-700 border-0 !mr-0 rounded-md text-xs"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <MapPin className="h-3 w-3" />
                <span>{organization.location}</span>
                <span>•</span>
                <span>{postedAt}</span>
              </div>
            </div>
          </div>
          <MoreButton bookmarked={isSaved} onSave={handleBookmarkButton} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <h3 className="text-lg font-semibold mb-2 text-foreground">
          {site.headline}
        </h3>
        <p className="text-base mb-4 leading-relaxed text-foreground">
          {site.description}
        </p>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {site.metrics.map((metric, index) => (
            <div
              key={index}
              className="bg-background rounded-lg p-3 text-center border border-border"
            >
              <div className="text-xl font-bold text-primary">
                {metric.value}
              </div>
              <div className="text-xs text-muted-foreground">{metric.label}</div>
            </div>
          ))}
        </div>

        {/* Capabilities */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              Key Capabilities
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {site.capabilities.map((capability, index) => (
              <Chip
                key={index}
                label={capability}
                className="bg-muted text-foreground border-0 !mr-0 rounded-md text-xs"
              />
            ))}
          </div>
        </div>

        {/* Therapeutic Areas */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              Therapeutic Focus
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {site.therapeuticAreas.map((area, index) => (
              <Chip
                key={index}
                label={area}
                className="border-0 !mr-0 rounded-md text-xs"
              />
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-center">
          <p className="text-sm text-foreground mb-2">{site.callToAction}</p>
          <Button
            variant="secondary"
            title="Connect with Site"
            size="default"
            startIcon={<Users className="h-4 w-4" />}
            className="w-full"
          />
        </div>

        <div className="border-t border-border"></div>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-0 pb-3">
        {/* Engagement Stats */}
        <div className="flex flex-wrap sm:justify-center items-center text-sm text-muted-foreground w-full gap-1">
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <ThumbsUp className="h-4 w-4" />
            {engagement.likes} likes
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <MessageCircle className="h-4 w-4" />
            {engagement.comments} comments
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <Repeat2 className="h-4 w-4" />
            {engagement.reposts || 0} reposts
          </span>
          <span className="flex items-center gap-2 px-[10px] py-[3px]">
            <Bookmark className="h-4 w-4" />
            {engagement.saves || 0} shares
          </span>
        </div>

        <div className="border-t border-border w-full"></div>

        {/* Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap sm:justify-center w-full gap-1">
          <Button
            variant="tertiary"
            title="Like"
            size="small"
            className="border-none"
            startIcon={
              <ThumbsUp
                className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`}
              />
            }
            onClick={() => setIsLiked(!isLiked)}
          />
          <Button
            variant="tertiary"
            title="Comment"
            size="small"
            className="border-none"
            startIcon={<MessageCircle className="h-4 w-4" />}
          />
          <Button
            variant="tertiary"
            title="Repost"
            size="small"
            className="border-none"
            startIcon={
              <Repeat2
                className={`h-4 w-4 ${isReposted ? "fill-current" : ""}`}
              />
            }
            onClick={() => setIsReposted(!isReposted)}
          />
        </div>
      </CardFooter>
    </Card>
  );
};

export default SitePost;

// ── Sample data for component previews ───────────────────────────────────────
export const sampleSitePost = {
  organization: {
    name: "Meridian Clinical Research",
    logo: undefined,
    verified: true,
    color: "#EFF6FF",
    location: "Omaha, NE · 12 locations",
  },
  site: {
    headline: "Expanding Phase I–IV Capacity Across the Midwest",
    description:
      "Meridian Clinical Research is a multi-site CRO with over 20 years of experience conducting Phase I–IV trials. We specialize in rapid patient recruitment, with a database of 85,000+ pre-screened volunteers.",
    capabilities: ["Phase I–IV", "Biologics", "Rare Disease", "Pediatric"],
    therapeuticAreas: ["Oncology", "Immunology", "CNS", "Cardiovascular"],
    metrics: [
      { label: "Active Studies", value: "42" },
      { label: "Enrolled Patients", value: "8.4K" },
      { label: "Avg Screen Fail", value: "18%" },
    ],
    callToAction: "Looking to partner on upcoming trials in your portfolio?",
  },
  engagement: { likes: 31, comments: 7, reposts: 5, saves: 14 },
  postedAt: "3h ago",
};
