/** A unified type representing a resource (Data Hub item or Knowledge Base item)
 *  that can be displayed in the chat sidebar and attached to a message. */
export interface ResourceItem {
  id: number;
  resourceType: "datahub" | "kb";
  title: string;
  /** category for datahub items, human-readable source_type label for KB items */
  subtype: string;
  date?: string;
  /** Data Hub: authenticated CloudFront URL for document preview/download */
  s3_url?: string;
  /** Knowledge Base: direct URL for the source document/article */
  url?: string;
  /** Knowledge Base: NCT ID for ClinicalTrials.gov entries */
  nct_id?: string;
  // Extended filter fields
  /** Data Hub: upload source (e.g. "Internal", "PubMed") */
  source?: string;
  /** Data Hub: file extension/type (e.g. "PDF", "DOCX") */
  file_type?: string;
  /** Both: user-assigned tags */
  tags?: string[];
  /** Knowledge Base: notes text */
  notes?: string;
}
