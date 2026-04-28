import React, { memo } from "react";
import type { UserMessage } from "@/components/ui/protocols/chat/StreamTypes";
import type { ResourceItem } from "@/types/chat-resources";

interface Props {
  message: UserMessage;
  user?: { name?: string; image?: string | null } | null;
  datahubItems?: ResourceItem[];
  kbItems?: ResourceItem[];
}

/**
 * User message bubble — right-aligned, blue background.
 */
function StreamUserBubble({
  message,
  user,
  datahubItems = [],
  kbItems = [],
}: Props) {
  const initial = user?.name?.[0]?.toUpperCase() ?? "U";
  const dataHubIdsRaw = message.metadata?.data_hub_ids;
  const kbIdsRaw = message.metadata?.kb_ids;
  const dataHubIds = Array.isArray(dataHubIdsRaw)
    ? dataHubIdsRaw.filter((id: unknown) => Number.isFinite(Number(id)))
    : [];
  const kbIds = Array.isArray(kbIdsRaw)
    ? kbIdsRaw.filter((id: unknown) => Number.isFinite(Number(id)))
    : [];
  const hasAttachments = dataHubIds.length > 0 || kbIds.length > 0;
  const attachmentCount = dataHubIds.length + kbIds.length;

  const datahubMap = new Map<number, ResourceItem>(
    datahubItems.map((item) => [item.id, item]),
  );
  const kbMap = new Map<number, ResourceItem>(kbItems.map((item) => [item.id, item]));

  const handleDatahubDownload = async (item: ResourceItem, fallbackId: number) => {
    const sourceUrl = item.s3_url;
    if (!sourceUrl) return;
    try {
      const fetchUrl = `/api/proxy/document-proxy?url=${encodeURIComponent(sourceUrl)}`;
      const response = await fetch(fetchUrl, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch attached file");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const fileNameFromUrl = sourceUrl.split("/").pop();
      const safeTitle = item.title?.trim();
      const fileName = safeTitle || fileNameFromUrl || `datahub-${fallbackId}`;
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("[StreamUserBubble] Data Hub attachment download failed:", error);
    }
  };

  return (
    <div className="flex items-end gap-2 mb-3 justify-end">
      <div className="flex flex-col items-end min-w-0 max-w-[85%]">
        <div className="bg-[#1279F8] text-white rounded-2xl rounded-br-md px-4 py-3 text-[14px] leading-relaxed break-words">
          {message.content}
        </div>
        {hasAttachments && (
          <div className="flex items-center justify-end gap-1.5 mt-1.5 w-full min-w-0 overflow-x-auto whitespace-nowrap">
            <p className="text-xs font-semibold text-muted-foreground flex-shrink-0">
              {attachmentCount === 1 ? "Attachment:" : "Attachments:"}
            </p>
            <div className="flex items-center gap-1.5">
              {dataHubIds.map((id: number | string) => {
                const numericId = Number(id);
                const item = datahubMap.get(numericId);
                const label =
                  item?.title?.trim() || `Attachment ${id}`;
                return (
                  <button
                    key={`dh-${id}`}
                    type="button"
                    onClick={() => {
                      if (item) void handleDatahubDownload(item, numericId);
                    }}
                    disabled={!item?.s3_url}
                    className="inline-flex max-w-[260px] px-2 py-0.5 rounded-md bg-primary/5 border border-primary/20 text-[11px] text-primary hover:bg-primary/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-left"
                    title={item?.s3_url ? `Download ${label}` : `Attachment ${id}`}
                  >
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
              {kbIds.map((id: number | string) => {
                const numericId = Number(id);
                const item = kbMap.get(numericId);
                const label =
                  item?.title?.trim() || `Attachment ${id}`;
                const href =
                  item?.url ||
                  (item?.nct_id ? `https://clinicaltrials.gov/study/${item.nct_id}` : null);
                return (
                  <button
                    key={`kb-${id}`}
                    type="button"
                    onClick={() => {
                      if (href) window.open(href, "_blank", "noopener,noreferrer");
                    }}
                    disabled={!href}
                    className="inline-flex max-w-[260px] px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200 text-[11px] text-purple-700 hover:bg-purple-100 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-left"
                    title={href ? `Open ${label}` : `Attachment ${id}`}
                  >
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {message.createdAt && (
          <div className="text-xs text-muted-foreground mt-1">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
      </div>

      {/* Avatar */}
      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
        {user?.image ? (
          <img src={user.image} alt={user.name ?? "User"} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>
    </div>
  );
}

export default memo(StreamUserBubble);
