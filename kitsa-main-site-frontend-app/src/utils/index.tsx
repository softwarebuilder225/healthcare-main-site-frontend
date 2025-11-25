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

export const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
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
