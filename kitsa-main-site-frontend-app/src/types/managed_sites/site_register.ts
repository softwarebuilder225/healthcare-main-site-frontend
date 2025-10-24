export type RegisterSiteRequest = {
  id: number;
  site_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string | null;
  role?: string | null;
  status: string;
  site_address: string;
  site_city: string;
  site_state: string;
  site_zip_code: string;
  site_country: string;
  site_latitude: number;
  site_longitude: number;
  tags: string[];
  comment?: string | null;
  notes?: string | null;
  created_at: string;
  site_id?: number | null;
};

export type RegisterSiteRequestForm = {
  site_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string | null;
  role?: string | null;
  comment?: string | null;
  site_address: string;
  site_city: string;
  site_state: string;
  site_zip_code: string;
  site_country: string;
  site_latitude: number;
  site_longitude: number;
};

export type CreateSiteForm = {
  site_name: string;
  site_address: string;
  site_address_line2?: string;
  site_city: string;
  site_state: string;
  site_zip_code: string;
  site_country: string;
  site_latitude: number;
  site_longitude: number;
};
