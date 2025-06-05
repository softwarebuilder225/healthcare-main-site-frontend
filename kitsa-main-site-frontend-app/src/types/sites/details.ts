export interface SiteCardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
}

export interface GetSiteDetailsData {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: 'name' | 'date' | 'status' | 'location';
  sort_dir?: 'asc' | 'desc';
}