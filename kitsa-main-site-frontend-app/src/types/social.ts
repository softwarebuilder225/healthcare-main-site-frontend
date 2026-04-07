export interface PostAuthor {
  entity_type: "USER" | "ORG";
  entity_id: number;
  name: string;
  username_or_slug: string;
  profile_photo_url?: string;
}

/**
class PostMediaInfo(BaseModel):
    """Media information for a post"""
    media_id: int
    media_type: str
    filename: Optional[str]
    original_url: str
    thumbnail_url: Optional[str]
    medium_url: Optional[str]
    alt_text: Optional[str]
    media_order: int
    file_size: Optional[int]
    mime_type: Optional[str]
    width: Optional[int]
    height: Optional[int]
    duration: Optional[int]  # For videos
 */
export interface PostMetadata {
  media_id: number;
  media_type: "image" | "video" | "pdf" | "document";
  url: string;
  filename?: string;
  original_url: string;
  thumbnail_url?: string;
  medium_url?: string;
  alt_text?: string;
  media_order: number;
  file_size?: number;
  mime_type?: string;
  width?: number;
  height?: number;
  duration?: number; // For videos
}

export interface SocialPost {
  post_uq_id: string;
  post_id: number;
  author: PostAuthor;
  content: string;
  post_metadata?: Record<string, any>;
  post_type: "general" | "kitsa_announcement" | "trial_announcement" | "repost";
  // | "kitsa_post"
  // | "trial_update"
  // | "update"
  // | "achievement"
  // | "question"
  // | "poll
  // | "advertisement"
  // | "highlight"
  // | "publication"
  // | "event"
  // | "job_posting"
  // | "other";
  visibility: "public" | "private";
  tags: string[];
  like_count: number;
  comment_count: number;
  repost_count: number;
  view_count: number;
  is_edited: boolean;
  edited_at: string | null;
  created_at: string;
  media_count: number;
  media: PostMetadata[];
  user_liked: boolean;
  user_reposted?: boolean; // Whether the requesting user has reposted this post
  user_bookmarked: boolean;
  is_following_author: boolean;
  repost_quote?: any;
  original_post?: SocialPost; // For reposts, include the original post data
}
