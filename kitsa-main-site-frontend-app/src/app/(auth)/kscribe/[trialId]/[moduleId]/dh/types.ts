// Shared types and helpers for the Data Hub pages (module-level and deliverable-level).

export type DeliverableOption = {
  id: number;
  name: string;
  label: string;
  value: number;
};

export type HubRow = {
  id: number;
  date: string;
  title: string;
  category: string;
  source: string;
  notes: string;
  tags: string[];
  file_name?: string;
  s3_url?: string;
  file_size_bytes?: number;
  is_searchable?: boolean;
  associatedDeliverables?: Array<{
    id: number;
    name: string;
    label?: string;
    value?: any;
  }>;
};

/** Convert a raw API item into a `HubRow`. */
export const toHubRow = (
  item: any,
  deliverableOptions: DeliverableOption[],
): HubRow => {
  const pick = (id: number) => {
    const opt = deliverableOptions.find((o) => o.id === id);
    return opt ? { ...opt, label: opt.name, value: opt.id } : undefined;
  };
  return {
    id: Number(item.id),
    date: (
      item.updated_at ||
      item.created_at ||
      new Date().toISOString()
    ).slice(0, 10),
    title: item.title || item.file_name || `Item #${item.id}`,
    category: item.category || "",
    source: item.source || "",
    notes: item.notes || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    file_name: item.file_name || undefined,
    s3_url: item.s3_url || undefined,
    file_size_bytes: item.file_size_bytes ?? undefined,
    is_searchable: item.is_searchable ?? false,
    associatedDeliverables: Array.isArray(item.associated_deliverables)
      ? (item.associated_deliverables
          .map((dId: number) => pick(Number(dId)))
          .filter(Boolean) as any[])
      : [],
  };
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
