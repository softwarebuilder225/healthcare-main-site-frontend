"use client";

import { useState } from "react";
import {
  MapPin,
  Calendar,
  Users,
  MessageCircle,
  Share2,
  Bookmark,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  DollarSign,
  ThumbsUp,
  Repeat2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import ProfileImage from "@/components/ui/ProfileImage";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card";
import { formatDate } from "@/utils/datetime";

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

  const bgColor = "#f8e8ec";
  const initials = author.name.slice(0, 2).toUpperCase();
  const postedAt = formatDate(created_at);

  return (
    <Card className="bg-white border border-gray-200 shadow-sm overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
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
                <h3 className="font-semibold text-gray-900">{author.name}</h3>
                {author.verified && (
                  <CheckCircle2 className="h-4 w-4 text-blue-500" />
                )}
              </div>
              <p className="text-sm text-gray-500">{postedAt}</p>
            </div>
          </div>
          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${isSaved ? "text-yellow-500" : "text-gray-400"
              }`}
            aria-label="Save"
          >
            <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Trial Header */}
        <div>
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  className="bg-gray-100 text-gray-700 border-0 !mr-0 rounded-md"
                  status="tag"
                />
              ))}
            </div>
          )}
          <h2 className="font-semibold text-xl leading-tight mb-2 text-gray-900">
            {title}
          </h2>
          <p className="text-gray-900">
            <span className="font-medium">Indication:</span> {indication}
          </p>
        </div>

        {/* Description */}
        <p
          className={`text-gray-900 leading-relaxed ${expanded ? "" : "line-clamp-3"
            }`}
        >
          {content}
        </p>

        {/* Expanded Details */}
        {expanded && (
          <div className="space-y-4 animate-fade-in">
            <div className="border-t border-gray-200"></div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Target Enrollment</p>
                  <p className="font-semibold text-gray-900">
                    {statistics.targetEnrollment.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Expected Start</p>
                  <p className="font-semibold text-gray-900">
                    {statistics.startDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Study Duration</p>
                  <p className="font-semibold text-gray-900">
                    {statistics.studyDuration}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Site Compensation</p>
                  <p className="font-semibold text-green-600">
                    {statistics.siteCompensation}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-blue-600" />
                <p className="text-sm font-medium text-gray-900">
                  Target Regions
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {regions.map((region) => (
                  <Chip
                    key={region}
                    label={region}
                    className="bg-white text-gray-700 border border-gray-300 !mr-0 rounded-md"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Expand Button */}
        <button
          className="w-full text-center text-gray-600 hover:text-blue-600 transition-colors py-2 flex items-center justify-center gap-1"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              Show Less <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Show More Details <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="border-t border-gray-200"></div>


      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-0 pb-3">
        {/* Engagement Stats */}
        <div className="flex flex-wrap sm:justify-center items-center text-sm text-gray-500 w-full gap-1">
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
            {engagement.saves || 0} saves
          </span>
        </div>

        <div className="border-t border-gray-200 w-full"></div>

        {/* Easy Apply Button - Gradient */}
        <Button
          variant="secondary"
          title="Easy Apply"
          size="large"
          className="w-full"
          onClick={() => {
            // Handle Easy Apply
          }}
        />

        <div className="border-t border-gray-200 w-full"></div>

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
}

export default TrialPost;