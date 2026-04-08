import apiClient from "@/app/api/client";

export const getUserProfile = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/${userId}`);
  return response.data;
};

export const getUserQAData = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/qa/${userId}`);
  return response.data;
};

/** Updates profile + contact fields (name, dob, company, phone, address, etc.) */
export const updateUserProfile = async (
  userId: number,
  payload: any
  // {
  //   name?: string;
  //   date_of_birth?: string;
  //   company_name?: string;
  //   phone_primary?: string;
  //   address_line1?: string;
  //   address_line2?: string;
  //   city?: string;
  //   state?: string;
  //   postal_code?: string;
  //   country?: string;
  // }
) => {
  const response = await apiClient.put(`/user/${userId}/profile`, {
    user_id: userId,
    ...payload,
  });
  return response.data;
};

/** Updates Q&A answers — key: question_name, value: answer */
export const updateUserQA = async (
  userId: number,
  answers: Record<string, any>
) => {
  const response = await apiClient.put(`/user/${userId}/qa`, {
    user_id: userId,
    answers,
  });
  return response.data;
};

import { UserInfoProfile } from "@/types/user-profile";

export async function getUserInfoProfile(_params: {
  user_id: number | string;
}): Promise<UserInfoProfile> {
  // TODO: Replace with actual API call
  return Promise.resolve(mockUserInfoProfile);
}

export async function updateUserInfoSection(_params: {
  user_id: number | string;
  section: keyof UserInfoProfile;
  data: unknown;
}): Promise<void> {
  // TODO: Replace with actual API call
  return Promise.resolve();
}

export const mockUserInfoProfile: UserInfoProfile = {
  job_title: "Principal Investigator | Clinical Research Director",
  about:
    "Board-certified physician and clinical researcher with over 15 years of experience leading multi-site clinical trials in oncology and immunology. Currently serving as Principal Investigator at Johns Hopkins Clinical Center, where I oversee a portfolio of Phase II-IV trials across multiple therapeutic areas.",
  online_presence: {
    website: "hopkinsmedicine.org/profiles/sarah-chen",
    linkedin: "linkedin.com/in/sarahchen-research",
    twitter: "@sarahchen_md",
  },
  experience: [
    {
      id: "1",
      title: "Principal Investigator",
      organization: "Johns Hopkins Clinical Center",
      start_year: "2018",
      is_current: true,
      description:
        "Leading multi-site clinical trials in oncology and immunology. Managing a team of 12 research coordinators and sub-investigators.",
    },
    {
      id: "2",
      title: "Associate Investigator",
      organization: "NIH Clinical Center",
      start_year: "2012",
      end_year: "2018",
      description:
        "Conducted Phase II/III trials in immuno-oncology. Published 30+ peer-reviewed articles.",
    },
    {
      id: "3",
      title: "Clinical Research Fellow",
      organization: "Mayo Clinic",
      start_year: "2008",
      end_year: "2012",
      description:
        "Completed fellowship in clinical pharmacology with focus on early-phase oncology trials.",
    },
  ],
  education: [
    {
      id: "1",
      degree: "MD",
      institution: "Johns Hopkins School of Medicine",
      start_year: "2005",
    },
    {
      id: "2",
      degree: "PhD, Molecular Biology",
      institution: "MIT",
      start_year: "2002",
    },
    {
      id: "3",
      degree: "BS, Biochemistry",
      institution: "Stanford University",
      start_year: "1998",
    },
  ],
  specializations: [
    "Oncology",
    "Immunology",
    "Precision Medicine",
    "Rare Diseases",
  ],
  certifications: [
    "Board Certified - Internal Medicine",
    "GCP Certified",
    "CITI Program Certified",
  ],
  languages: ["English", "Mandarin Chinese"],
  skills: [
    "Clinical Trial Design",
    "Protocol Development",
    "Patient Recruitment",
    "Regulatory Submissions",
    "Data Analysis",
    "GCP Compliance",
    "Biostatistics",
    "Medical Writing",
    "Team Leadership",
    "Budget Management",
  ],
  research_impact: {
    publications: 47,
    trials_led: 23,
    patients_enrolled: 1850,
  },
  publications: [
    {
      id: "1",
      title:
        "Immune checkpoint inhibitor combinations in advanced NSCLC: A Phase III analysis",
      journal: "New England Journal of Medicine",
      year: "2024",
      citations: 128,
    },
    {
      id: "2",
      title: "Biomarker-driven patient selection in oncology clinical trials",
      journal: "The Lancet Oncology",
      year: "2023",
      citations: 94,
    },
    {
      id: "3",
      title: "Real-world outcomes of CAR-T therapy in relapsed lymphoma",
      journal: "Journal of Clinical Oncology",
      year: "2022",
      citations: 76,
    },
    {
      id: "4",
      title: "Adaptive trial designs for rare disease drug development",
      journal: "Clinical Pharmacology & Therapeutics",
      year: "2021",
      citations: 52,
    },
  ],
  associated_orgs: [
    {
      id: "1",
      name: "Johns Hopkins Clinical Center",
      role: "Principal Investigator",
      department: "Oncology Research",
      since_year: "2018",
      is_active: true,
    },
    {
      id: "2",
      name: "Mayo Clinic",
      role: "Consulting Investigator",
      department: "Clinical Pharmacology",
      since_year: "2020",
      is_active: true,
    },
    {
      id: "3",
      name: "NIH Clinical Center",
      role: "Associate Investigator",
      department: "Immuno-Oncology",
      since_year: "2012",
      is_active: false,
    },
  ],
};
