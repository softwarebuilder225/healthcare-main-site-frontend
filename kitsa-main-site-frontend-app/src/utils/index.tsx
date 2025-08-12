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

export const convertOrgFilterOptions = (
  data: { org_id: string; org_name: string }[]
) => {
  return data.map((item) => ({
    label: item.org_name,
    value: item.org_id,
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
