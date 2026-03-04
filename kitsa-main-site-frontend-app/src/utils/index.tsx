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
