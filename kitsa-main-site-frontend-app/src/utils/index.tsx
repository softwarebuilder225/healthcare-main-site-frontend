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
