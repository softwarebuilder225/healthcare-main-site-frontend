"use client";

import { useState } from "react";
import {
  Bookmark,
  MessageCircle,
  Share2,
  ExternalLink,
  BookOpen,
  Calendar,
  User,
  ThumbsUp,
  Repeat2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/Card";
import MoreButton from "../shared/MoreButton";

interface ResearchPostProps {
  source: {
    name: string;
    type: string;
    color: string;
  };
  article: {
    title: string;
    authors: string[];
    journal: string;
    publishedDate: string;
    abstract: string;
    doi: string;
    tags: string[];
    imageUrl?: string;
  };
  engagement: {
    likes: number;
    comments: number;
    reposts?: number;
    saves?: number;
  };
  postedAt: string;
}

const ResearchPost = ({
  source,
  article,
  engagement,
  postedAt,
}: ResearchPostProps) => {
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
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: source.color }}
            >
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">
                  {source.name}
                </span>
                <Chip
                  label={source.type}
                  className="bg-muted text-foreground border border-border !mr-0 rounded-md text-xs"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{postedAt}</p>
            </div>
          </div>
          <MoreButton bookmarked={isSaved} onSave={handleBookmarkButton} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {article.imageUrl && (
          <div className="relative h-48 -mx-6 -mt-2 overflow-hidden">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        )}

        <div>
          <h3 className="font-semibold text-lg leading-tight mb-2 text-foreground">
            {article.title}
          </h3>

          <div className="flex items-center gap-4 text-sm mb-3 text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {article.authors.slice(0, 2).join(", ")}
              {article.authors.length > 2 && " et al."}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {article.publishedDate}
            </span>
          </div>

          <p className="text-base leading-relaxed line-clamp-3 text-foreground">
            {article.abstract}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              className="bg-muted text-foreground border-0 !mr-0 rounded-md text-xs"
            />
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 flex-wrap gap-2">
          <span className="text-xs text-muted-foreground font-medium">
            {article.journal}
          </span>
          <button className="text-primary hover:text-primary text-sm font-medium flex items-center gap-1">
            <ExternalLink className="w-3 h-3" />
            View Full Article
          </button>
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

export default ResearchPost;

// ── Sample data for component previews ───────────────────────────────────────
export const sampleResearchPost = {
  source: { name: "NEJM", type: "Journal", color: "#FEF3C7" },
  article: {
    title:
      "Efficacy of CAR-T Cell Therapy in Relapsed/Refractory B-Cell Lymphoma: 3-Year Follow-Up",
    authors: ["Smith J.", "Patel R.", "Chen W.", "Kumar A."],
    journal: "New England Journal of Medicine",
    publishedDate: "March 28, 2026",
    abstract:
      "In this 3-year follow-up of a multicenter Phase II trial, CD19-directed CAR-T cell therapy demonstrated durable responses in patients with relapsed or refractory large B-cell lymphoma. Overall survival at 36 months was 52.3%, with complete response maintained in 40% of patients.",
    doi: "10.1056/NEJMoa2026001",
    tags: ["CAR-T", "Lymphoma", "Immunotherapy", "Phase II"],
    imageUrl: undefined,
  },
  engagement: { likes: 128, comments: 34, reposts: 67, saves: 89 },
  postedAt: "5h ago",
};
