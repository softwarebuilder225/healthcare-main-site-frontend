export interface IESourceItem {
  trial_id: string;
  version_id: number;
  version_name: string;
  split_yn: boolean;
  query_mapped_yn: boolean;
  query_registered_yn: boolean;
  interim_yn: boolean;
  source: string;
  notes: string | null;
  tags: string[];
  trial_display_name: string;
  org_ids: {
    id: number;
    name: string;
  }[];
}
