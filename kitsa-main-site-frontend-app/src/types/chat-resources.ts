/** A unified type representing a resource (Data Hub item or Knowledge Base item)
 *  that can be displayed in the chat sidebar and attached to a message. */
export interface ResourceItem {
  id: number;
  resourceType: "datahub" | "kb";
  title: string;
  /** category for datahub items, human-readable source_type label for KB items */
  subtype: string;
  date?: string;
}
