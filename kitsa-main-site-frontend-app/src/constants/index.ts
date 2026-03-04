export const ORGANIZATION_TYPES = [
  { value: "sponsor", label: "Sponsor" },
  { value: "site", label: "Site" },
  { value: "cro", label: "CRO" },
  { value: "smo", label: "SMO" },
  { value: "provider", label: "Provider" },
  { value: "kitsa", label: "Kitsa" },
];

export const USER_ROLE_TYPES = [
  { label: "Admin", value: "admin" },
  { label: "Member", value: "member" },
  { label: "Viewer", value: "viewer" },
  { label: "Superadmin", value: "superadmin" },
];

export const weightOptions = [
  {
    id: "highest",
    label: "Highest",
    percentage: "100",
    backgroundColor: "#f5222d",
    color: "#fff",
    borderRadius: "26px",
  },
  {
    id: "high",
    label: "High",
    percentage: "75",
    backgroundColor: "#ff4d4f",
    color: "#fff",
    borderRadius: "26px",
  },
  {
    id: "medium",
    label: "Medium",
    percentage: "50",
    backgroundColor: "#ff7875",
    color: "#fff",
    borderRadius: "26px",
  },
  {
    id: "low",
    label: "Low",
    percentage: "25",
    backgroundColor: "#ffa39e",
    color: "#fff",
    borderRadius: "26px",
  },
  {
    id: "lowest",
    label: "Not Evaluated",
    percentage: "0",
    backgroundColor: "#fff1f0",
    color: "#262626",
    borderRadius: "26px",
  },
];
