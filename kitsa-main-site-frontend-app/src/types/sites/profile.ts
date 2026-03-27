export interface SiteProfilePhoto {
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

export interface PrivateContact {
  id: number;
  display_name: string;
  full_name: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  title: string;
  email: string | null;
  phone: string | null;
  mobile_phone: string | null;
  department: string | null;
  role: string;
  job_title: string | null;
  is_active: boolean;
  credentials?: string[];
  qualifications: Record<string, any>;
  social_profiles: Record<string, any>;
  cv_url: string | null;
  cv_filename: string | null;
  cv_info: Array<any>;
  tags: Array<string>;
  notes: string | null;
  external_references: Record<string, any>;
}
