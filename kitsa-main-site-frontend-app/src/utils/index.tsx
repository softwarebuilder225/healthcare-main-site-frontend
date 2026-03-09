// Country utilities
import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

// Initialize the countries library
countries.registerLocale(en);

export const getCountryOptions = () => {
  return countryList()
    .getData()
    .map((country) => ({
      value: countries.alpha2ToAlpha3(country.value), // Convert to 3-letter code
      label: country.label,
      alpha2: country.value,
    }));
};

export const getCountryName = (
  countryCode: string | null | undefined,
  countryOptions: ReturnType<typeof getCountryOptions>
): string => {
  if (!countryCode) return "";
  const country = countryOptions.find((option) => option.value === countryCode);
  return country ? country.label : countryCode;
};

export const convertSingleOptions = (data: string[]) => {
  return data.map((item) => ({
    label: item,
    value: item,
  }));
};

export const convertUserFilterOptions = (
  data: { id: number; name: string }[]
) => {
  return data.map((item: any) => ({
    label: item.name,
    value: item.id,
  }));
};

export const convertOrgFilterOptions = (
  data: { name: string; org_uq_id: string; id?: number }[],
  key: keyof { name: string; org_uq_id: string; id?: number } = "org_uq_id"
) => {
  return data.map((item) => ({
    label: item.name,
    value: item[key],
  }));
};

export const convertStatusFilterOptions = (
  data: { value: string; label: string }[]
) => {
  return data.map((item) => ({
    label: item.label,
    value: item.value,
  }));
};

export const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

export const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return date.toLocaleDateString("en-US", options);
};

export const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  // Show more granular time for recent comments
  if (diffInMinutes < 1) {
    return "Just now";
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  } else if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  } else {
    // For older comments, show the actual date in local timezone
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }
};


export const normalizeUrl = (url: string): string => {
  if (!url) return url;

  // Trim whitespace
  url = url.trim();

  // If URL already has a protocol (http://, https://, mailto:, tel:, etc.), return as-is
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url)) {
    return url;
  }

  // If it starts with //, it's a protocol-relative URL, add https:
  if (url.startsWith("//")) {
    return `https:${url}`;
  }

  // If it starts with /, it's a relative URL, return as-is (for internal links)
  if (url.startsWith("/")) {
    return url;
  }

  // Otherwise, assume it's a domain and add https://
  return `https://${url}`;
};

// Coordinate validation functions
export const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};

export const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};

export const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
};

// Social profile parsing functions
// Helper function to parse social profile string format: "{'standard': '...'}"
export const parseSocialProfileValue = (value: any): string => {
  if (!value) return "";
  if (typeof value === "string") {
    // Try to parse the string format: "{'standard': '...'}"
    try {
      // Replace single quotes with double quotes for JSON parsing
      const jsonString = value.replace(/'/g, '"');
      const parsed = JSON.parse(jsonString);
      if (parsed.standard) {
        return parsed.standard;
      }
    } catch (e) {
      // If parsing fails, return the value as-is (might be a plain URL)
      return value;
    }
  } else if (typeof value === "object" && value.standard) {
    return value.standard;
  }
  return value || "";
};

// Helper function to format social profile URL to string format: "{'standard': '...'}"
export const formatSocialProfileValue = (url: string): string => {
  if (!url || !url.trim()) return "";
  return JSON.stringify({ standard: url.trim() }).replace(/"/g, "'");
};

export const getInitials = (name: string): string => {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

// Put these helpers in the same file (below the component or in a utils section)
export const safeParseJSON = (input: unknown): any | null => {
  if (typeof input !== "string") return null;
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

export const extractErrorMessage = (err: unknown): string => {
  if (!err) return "";
  const raw = typeof err === "string" ? err : JSON.stringify(err);

  // Try JSON first
  const json = safeParseJSON(raw);
  if (json && typeof json === "object") {
    const msg =
      (typeof json.message === "string" && json.message) ||
      (typeof json.error === "string" && json.error) ||
      (json.error &&
        typeof json.error.message === "string" &&
        json.error.message);
    if (msg) return msg;
  }

  // Fallback: regex for "message: '...'" or "message": "..."
  const m = raw.match(/message['"]?\s*[:=]\s*['"]([^'"]+)['"]/i);
  if (m && m[1]) return m[1];

  return raw;
}

export const normalizeMetadata = (meta: unknown): any | undefined => {
  if (!meta) return undefined;

  let obj: any = meta;
  if (typeof meta === "string") {
    const parsed = safeParseJSON(meta);
    if (!parsed) return undefined;
    obj = parsed;
  }
  if (typeof obj !== "object") return undefined;

  // Accept common aliases from different backends
  const refs =
    obj.references_list ?? obj.references ?? obj.citations ?? obj.sources;

  const fus =
    obj.follow_up_questions ??
    obj.followups ??
    obj.followUps ??
    obj.suggested_questions ??
    obj.suggestedQuestions;

  const progress =
    obj.progress_updates ?? obj.progress ?? obj.steps ?? obj.logs;

  const toStringArray = (x: any) =>
    Array.isArray(x) ? x.map((v) => String(v)) : undefined;

  const normalized: any = { ...obj };

  const refsList = toStringArray(refs);
  const fuList = toStringArray(fus);
  const progList = toStringArray(progress);

  if (refsList) normalized.references_list = refsList;
  if (fuList) normalized.follow_up_questions = fuList;
  if (progList) normalized.progress_updates = progList;

  return normalized;
}

export const mergeMetadata = (a?: any, b?: any): any | undefined => {
  if (!a) return b;
  if (!b) return a;

  const dedupe = (arr: string[]) => Array.from(new Set(arr));

  const merged: any = { ...a, ...b };

  if (a.references_list || b.references_list) {
    merged.references_list = dedupe([
      ...(Array.isArray(a.references_list) ? a.references_list : []),
      ...(Array.isArray(b.references_list) ? b.references_list : []),
    ]);
  }

  if (a.follow_up_questions || b.follow_up_questions) {
    merged.follow_up_questions = dedupe([
      ...(Array.isArray(a.follow_up_questions) ? a.follow_up_questions : []),
      ...(Array.isArray(b.follow_up_questions) ? b.follow_up_questions : []),
    ]);
  }

  if (a.progress_updates || b.progress_updates) {
    merged.progress_updates = [
      ...(Array.isArray(a.progress_updates) ? a.progress_updates : []),
      ...(Array.isArray(b.progress_updates) ? b.progress_updates : []),
    ];
  }

  return merged;
}

// Helper: format various payloads into a single line for UI
export const buildProgressLine = (payload: any): string | null => {
  const type = payload?.type;

  // Ignore handshake messages (not user-facing)
  if (type === "handshake") {
    return null;
  }

  // Check if payload has content directly (new unified format)
  if (typeof payload?.content === "string" && payload.content.trim()) {
    return payload.content.trim();
  }

  // Check if payload has message directly
  if (typeof payload?.message === "string" && payload.message.trim()) {
    // Try parsing as JSON first (for backward compatibility)
    const parsed = safeParseJSON(payload.message);
    if (parsed && typeof parsed === "object") {
      const content = parsed.content || parsed.message || parsed.status;
      if (typeof content === "string" && content.trim()) {
        return content.trim();
      }
    }
    // If not JSON, use message directly
    return payload.message.trim();
  }

  // Legacy: try parsing message as JSON string
  const raw = payload?.message;
  if (typeof raw === "string") {
    const parsed = safeParseJSON(raw) || {};
    const meta = parsed.metadata ?? {};

    const primary =
      (typeof parsed.content === "string" && parsed.content.trim()) ||
      (typeof parsed.message === "string" && parsed.message.trim()) ||
      (typeof parsed.status === "string" && parsed.status.trim()) ||
      (typeof parsed.step === "string" && parsed.step.trim()) ||
      (typeof parsed.stage === "string" && parsed.stage.trim()) ||
      (typeof parsed.info === "string" && parsed.info.trim()) ||
      "";

    if (primary) return primary;

    // If we have an error in metadata, surface it
    const errText = extractErrorMessage(meta?.error ?? parsed?.error);
    if (type === "error" || errText) {
      return `Error: ${errText || "An unexpected error occurred."}`;
    }
  }

  // Handle AG-UI event types with specific field extraction
  if (type === "TOOL_CALL_START") {
    const toolName = payload?.toolCallName || payload?.metadata?.tool_name;
    if (toolName) {
      // Format tool name for display (e.g., "get_knowledge_context" -> "Searching knowledge base...")
      const friendlyNames: Record<string, string> = {
        get_knowledge_context: "Searching knowledge base...",
        display_follow_up_questions: "Preparing follow-up questions...",
        draft_formal_section: "Drafting formal section...",
      };
      return friendlyNames[toolName] || `Using tool: ${toolName}`;
    }
    return "Starting tool…";
  }

  if (type === "TOOL_CALL_ARGS") {
    return "Preparing tool arguments...";
  }

  if (type === "TOOL_CALL_RESULT") {
    return "Tool completed";
  }

  if (type === "TEXT_MESSAGE_START") {
    return "Generating response...";
  }

  if (type === "TEXT_MESSAGE_END") {
    return null; // Don't show anything for end events
  }

  if (type === "RUN_STARTED") {
    return "Starting analysis...";
  }

  if (type === "RUN_FINISHED") {
    return null; // Don't show anything for finished events
  }

  // Friendly fallbacks by type when content is empty
  switch (type) {
    case "tool_call_start":
      // Try to extract tool name from metadata or payload
      const toolName =
        payload?.toolCallName ||
        payload?.metadata?.tool_name ||
        payload?.tool_name;
      if (toolName) {
        const friendlyNames: Record<string, string> = {
          get_knowledge_context: "Searching knowledge base...",
          display_follow_up_questions: "Preparing follow-up questions...",
          draft_formal_section: "Drafting formal section...",
        };
        return friendlyNames[toolName] || `Using tool: ${toolName}`;
      }
      return "Starting tool…";
    case "tool_call":
      // Try to extract tool name from metadata
      if (payload?.metadata?.tool_name || payload?.toolCallName) {
        return `Using tool: ${payload.metadata?.tool_name || payload.toolCallName}`;
      }
      if (payload?.message) {
        return payload.message;
      }
      return "Running tool…";
    case "tool_result":
      return "Tool completed";
    case "output":
      return "Generating answer…";
    case "done":
      return null; // Don't show anything for done events (metadata is handled separately)
    case "status":
      const statusMsg = payload?.message || payload?.content;
      if (statusMsg === "processing") {
        return "Processing...";
      }
      if (statusMsg === "complete") {
        return null; // Don't show completion status
      }
      return statusMsg || "Processing…";
    default:
      // For unknown types, try to extract any meaningful message
      if (payload?.message) {
        return payload.message;
      }
      return null; // Return null for truly unknown types to avoid noise
  }
}