interface SiteProfilePhoto {
  id: number;
  photo_id: number;
  title: string;
  description?: string;
  url: string;
  thumbnail_url?: string;
  medium_url?: string;
  is_primary: boolean;
  source?: string;
  upload_date: string;
  file_metadata?: Record<string, any>;
}
