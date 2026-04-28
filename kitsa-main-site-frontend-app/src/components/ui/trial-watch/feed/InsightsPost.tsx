"use client";

import { useState } from "react";
import {
  Bookmark,
  MessageCircle,
  Share2,
  MapPin,
  TrendingUp,
  Users,
  BarChart3,
  ThumbsUp,
  Repeat2,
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

interface RegionData {
  region: string;
  population: string;
  growthRate: string;
  sitesAvailable: number;
}

interface InsightsPostProps {
  source: {
    name: string;
    logo?: string;
    verified: boolean;
    color: string;
  };
  insight: {
    title: string;
    subtitle: string;
    description: string;
    category: string;
    regions: RegionData[];
    keyTakeaway: string;
  };
  engagement: {
    likes: number;
    comments: number;
    reposts?: number;
    saves?: number;
  };
  postedAt: string;
}

const InsightsPost = ({
  source,
  insight,
  engagement,
  postedAt,
}: InsightsPostProps) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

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
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden"
              style={{ backgroundColor: source.color }}
            >
              {source.logo ? (
                <ProfileImage
                  src={source.logo}
                  alt={source.name}
                  className="w-6 h-6 object-contain"
                  fallbackSrc=""
                />
              ) : (
                <BarChart3 className="w-5 h-5 text-primary" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">
                  {source.name}
                </span>
                {source.verified && (
                  <Chip
                    label="Insights"
                    className="bg-primary/10 text-primary border-0 !mr-0 rounded-md text-xs"
                  />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{postedAt}</p>
            </div>
          </div>
          <MoreButton bookmarked={isSaved} onSave={handleBookmarkButton} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <Chip
            label={insight.category}
            className="bg-card text-foreground border border-border !mr-0 rounded-md text-xs mb-2"
          />
          <h3 className="font-semibold text-lg leading-tight text-foreground">
            {insight.title}
          </h3>
          <p className="text-base mt-1 text-muted-foreground">{insight.subtitle}</p>
        </div>

        <p className="text-base text-foreground">{insight.description}</p>

        {/* Region Cards */}
        <div className="grid grid-cols-2 gap-3">
          {insight.regions.map((region, index) => (
            <div
              key={region.region}
              className={`p-3 rounded-lg border ${index === 0
                  ? "bg-primary/5 border-primary/20"
                  : "bg-background border-border"
                }`}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span className="font-medium text-sm text-foreground">
                  {region.region}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Users className="w-3 h-3" /> Population
                  </span>
                  <span className="font-medium text-foreground">
                    {region.population}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Growth
                  </span>
                  <span className="font-medium text-green-600">
                    {region.growthRate}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Sites</span>
                  <span className="font-medium text-foreground">
                    {region.sitesAvailable}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Key Takeaway */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
          <p className="text-xs font-medium text-primary mb-1">Key Takeaway</p>
          <p className="text-sm text-foreground">{insight.keyTakeaway}</p>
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
                className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
              />
            }
            onClick={() => setIsLiked(!isLiked)}
          />
          <Button
            variant="tertiary"
            title="Comment"
            size="small"
            className="border-none"
            startIcon={<MessageCircle className="w-4 h-4" />}
          />
          <Button
            variant="tertiary"
            title="Repost"
            size="small"
            className="border-none"
            startIcon={<Repeat2 className="w-4 h-4" />}
          />
          <Button
            variant="tertiary"
            title="Share"
            size="small"
            className="border-none"
            startIcon={<Share2 className="w-4 h-4" />}
          />
        </div>
      </CardFooter>
    </Card>
  );
};

export default InsightsPost;

// ── Sample data for component previews ───────────────────────────────────────
export const sampleInsightsPost = {
  source: {
    name: "Kitsa Insights",
    logo: undefined,
    verified: true,
    color: "#EFF6FF",
  },
  insight: {
    title: "Global Site Availability Q1 2026",
    subtitle: "Oncology trials face site shortage in APAC region",
    description:
      "Our latest analysis of 2,400 active clinical trial sites reveals significant regional disparities in site availability for oncology studies. North America maintains strong capacity while Asia-Pacific shows a 23% deficit.",
    category: "Site Intelligence",
    regions: [
      {
        region: "North America",
        population: "340M",
        growthRate: "+4.2%",
        sitesAvailable: 847,
      },
      {
        region: "Europe",
        population: "450M",
        growthRate: "+1.8%",
        sitesAvailable: 612,
      },
      {
        region: "Asia Pacific",
        population: "2.1B",
        growthRate: "-2.3%",
        sitesAvailable: 389,
      },
      {
        region: "Latin America",
        population: "650M",
        growthRate: "+6.1%",
        sitesAvailable: 201,
      },
    ],
    keyTakeaway:
      "Sponsors targeting APAC enrollment should plan for 30–45% longer startup timelines and consider site feasibility assessments 6+ months ahead of activation.",
  },
  engagement: { likes: 94, comments: 18, reposts: 41, saves: 55 },
  postedAt: "1d ago",
};
