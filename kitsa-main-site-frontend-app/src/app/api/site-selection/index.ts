import * as Yup from "yup";
import { apbApiClient } from "@/app/api/client";

// Schema definitions
const siteSelectionDetailSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
});

const siteSelectionEditSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  trial_id: Yup.string().nullable(),
  protocol_version_name: Yup.string().nullable(),
  status: Yup.string().nullable(),
  tags: Yup.array().of(Yup.string()).nullable(),
  notes: Yup.string().nullable(),
  trial_title: Yup.string().nullable(),
  conditions: Yup.array().of(Yup.string()).nullable(),
  trial_info: Yup.string().nullable(),
  primary_indication: Yup.string().nullable(),
  study_phase: Yup.string().nullable(),
  study_type: Yup.string().nullable(),
  intervention_model: Yup.string().nullable(),
  primary_purpose: Yup.string().nullable(),
  study_design: Yup.object().nullable(),
});

const siteSelectionTeamMemberSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  team_members: Yup.array()
    .of(
      Yup.object()
        .shape({
          user_id: Yup.number().required(),
          role: Yup.string().required(),
          can_edit: Yup.boolean().required(),
          can_manage_team: Yup.boolean().required(),
        })
        .required()
    )
    .required(),
  org_id: Yup.number().optional(),
  user_id: Yup.number().optional(),
});

const deleteSiteSelectionTeamMemberSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.number().required()),
});

const addSiteToSiteSelectionSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  site_ids: Yup.array().of(Yup.number().required()).required(),
  status: Yup.string().optional(),
});

const siteSelectionSitesListSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  country: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  facility_name: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const updateSiteSelectionSiteSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  site_selection_site_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
});

const deleteSiteSelectionSiteSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  site_selection_site_ids: Yup.array().of(Yup.number().required()).required(),
});

const addSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  activity_type: Yup.string().required(),
  activity_detail: Yup.string().optional(),
  activity_info: Yup.object().optional(),
  priority: Yup.string()
    .oneOf(["low", "medium", "high", "urgent"])
    .optional()
    .default("medium"),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  files: Yup.array().optional(),
  file_descriptions: Yup.array().of(Yup.string()).optional(),
});

const deleteSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
});

const getSiteSelectionActivitiesSchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  page: Yup.number().optional().default(0),
  page_size: Yup.number().optional().default(25),
  activity_type: Yup.array().of(Yup.string()).optional(),
  activity_detail: Yup.string().optional(),
  priority: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

// Feasibility form question bank definitions (global)
const listFeasibilityFormQuestionsSchema = Yup.object().shape({
  search: Yup.string().optional(),
  category: Yup.string().optional(),
  question_type: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  is_active: Yup.boolean().optional().default(true),
  page: Yup.number().min(0).optional().default(0),
  limit: Yup.number().min(1).max(1000).optional().default(1000),
  sort_by: Yup.string().optional().default("created_at"),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional().default("asc"),
});

const addFeasibilityFormQuestionSchema = Yup.object().shape({
  question_id: Yup.string()
    .required()
    .min(1)
    .max(100)
    .matches(/^[a-z0-9_]+$/, "question_id must match ^[a-z0-9_]+$")
    .trim(),
  question_text: Yup.string().required().min(1),
  question_type: Yup.string().required().min(1).max(50),
  helper_text: Yup.string().optional().nullable(),

  options: Yup.object().optional().nullable(),
  validation_rules: Yup.object().optional().nullable(),
  default_value: Yup.mixed<any>().optional().nullable(),

  category: Yup.string().optional().nullable(),
  tags: Yup.array().of(Yup.string()).optional().nullable(),
  is_active: Yup.boolean().optional().default(true),
});

// Feasibility form definitions (org-scoped)
const listFeasibilityFormOrgSchema = Yup.object().shape({
  site_selection_id: Yup.number().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  search: Yup.string().optional(),
  page: Yup.number().min(0).optional().default(0),
  limit: Yup.number().min(1).max(1000).optional().default(20),
  sort_by: Yup.string().optional().default("created_at"),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional().default("desc"),
});

// Feasibility form sent/received (org-scoped)
const listFeasibilityFormSentSchema = Yup.object().shape({
  form_uq_id: Yup.string().optional(),
  site_selection_id: Yup.number().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  search: Yup.string().optional(),
  page: Yup.number().min(0).optional().default(0),
  limit: Yup.number().min(1).max(1000).optional().default(20),
  sort_by: Yup.string().optional().default("created_at"),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional().default("desc"),
});

const addFeasibilityFormSentSchema = Yup.object()
  .shape({
    form_uq_id: Yup.string().required().min(1),
    site_selection_id: Yup.number().integer().min(1).nullable().optional(),
    response_org_ids: Yup.array()
      .of(Yup.number().integer().min(1).required())
      .required()
      .min(1),
    status: Yup.string().optional(),
    sent_at: Yup.date().optional(),
    tags: Yup.array().of(Yup.string()).optional(),
    notes: Yup.string().optional(),
  });

const updateFeasibilityFormSentSchema = Yup.object()
  .shape({
    status: Yup.string().optional(),
    sent_at: Yup.date().nullable().optional(),
    responded_at: Yup.date().nullable().optional(),
    score: Yup.number().nullable().optional(),
    tags: Yup.array().of(Yup.string()).nullable().optional(),
    notes: Yup.string().nullable().optional(),
  })
  .test(
    "has-updates",
    "No updates provided",
    (value) => {
      if (!value) return false;
      const keys = [
        "status",
        "sent_at",
        "responded_at",
        "score",
        "tags",
        "notes",
      ] as const;
      return keys.some((k) => Object.prototype.hasOwnProperty.call(value, k));
    }
  );

const editFeasibilityFormSentSchema = Yup.object()
  .shape({
    status: Yup.string().optional(),
    sent_at: Yup.date().nullable().optional(),
    responded_at: Yup.date().nullable().optional(),
    score: Yup.number().nullable().optional(),
    tags: Yup.array().of(Yup.string()).nullable().optional(),
    notes: Yup.string().nullable().optional(),
  })
  .test(
    "has-updates",
    "No updates provided",
    (value) => {
      if (!value) return false;
      const keys = [
        "status",
        "sent_at",
        "responded_at",
        "score",
        "tags",
        "notes",
      ] as const;
      return keys.some((k) => Object.prototype.hasOwnProperty.call(value, k));
    }
  );

const addFeasibilityFormOrgSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  title: Yup.string().required().min(1).max(255),
  description: Yup.string().nullable().optional(),
  status: Yup.string().nullable().optional(),
  form_structure: Yup.object().nullable().optional(),
  tags: Yup.array().of(Yup.string()).nullable().optional(),
  notes: Yup.string().nullable().optional(),
  additional_info: Yup.object().nullable().optional(),
});

const updateFeasibilityFormOrgSchema = Yup.object()
  .shape({
    title: Yup.string().min(1).max(255).optional(),
    description: Yup.string().nullable().optional(),
    status: Yup.string().optional(),
    form_structure: Yup.object().nullable().optional(),
    tags: Yup.array().of(Yup.string()).nullable().optional(),
    notes: Yup.string().nullable().optional(),
    additional_info: Yup.object().nullable().optional(),
  })
  .test(
    "has-updates",
    "No updates provided",
    (value) => {
      if (!value) return false;
      const keys = [
        "title",
        "description",
        "status",
        "form_structure",
        "tags",
        "notes",
        "additional_info",
      ] as const;
      return keys.some((k) => Object.prototype.hasOwnProperty.call(value, k) && (value as any)[k] !== undefined);
    }
  );

const editFeasibilityFormOrgSchema = Yup.object()
  .shape({
    title: Yup.string().min(1).max(255).optional(),
    description: Yup.string().nullable().optional(),
    status: Yup.string().optional(),
    form_structure: Yup.object().nullable().optional(),
    tags: Yup.array().of(Yup.string()).nullable().optional(),
    notes: Yup.string().nullable().optional(),
    additional_info: Yup.object().nullable().optional(),
  })
  .test(
    "has-updates",
    "No updates provided",
    (value) => {
      if (!value) return false;
      const keys = [
        "title",
        "description",
        "status",
        "form_structure",
        "tags",
        "notes",
        "additional_info",
      ] as const;
      return keys.some(
        (k) =>
          Object.prototype.hasOwnProperty.call(value, k) &&
          (value as any)[k] !== undefined
      );
    }
  );

const deleteFeasibilityFormOrgSchema = Yup.object().shape({
  form_uq_id: Yup.string().required().min(1),
});

const getFeasibilityFormOrgSchema = Yup.object().shape({
  form_uq_id: Yup.string().required().min(1),
});

const publishFeasibilityFormOrgSchema = Yup.object().shape({
  form_uq_id: Yup.string().required().min(1),
});

const updateSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  priority: Yup.string().oneOf(["low", "medium", "high", "urgent"]).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const editSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  activity_detail: Yup.string().optional(),
  activity_info: Yup.object().optional(),
  priority: Yup.string().oneOf(["low", "medium", "high", "urgent"]).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  files: Yup.array().optional(),
  file_descriptions: Yup.array().of(Yup.string()).optional(),
  delete_document_ids: Yup.array().of(Yup.number()).optional(),
});

const addSiteSelectionSiteTeamMemberSchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  first_name: Yup.string().required(),
  last_name: Yup.string().required(),
  role: Yup.string().required(),
  middle_name: Yup.string().optional(),
  title: Yup.string().optional(),
  email: Yup.string().optional(),
  phone: Yup.string().optional(),
  mobile_phone: Yup.string().optional(),
  department: Yup.string().optional(),
  job_title: Yup.string().optional(),
  is_active: Yup.boolean().optional().default(true),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  external_references: Yup.object().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  association_tags: Yup.array().of(Yup.string()).optional(),
  association_notes: Yup.string().optional(),
});

const listSiteSelectionSiteTeamMembersSchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  search: Yup.string().optional(),
  role: Yup.string().optional(),
  department: Yup.string().optional(),
  is_active: Yup.boolean().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  page: Yup.number().min(0).optional().default(0),
  page_size: Yup.number().min(1).max(100).optional().default(25),
  sort_by: Yup.string().optional().default("last_name"),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional().default("asc"),
});

const getSiteSelectionSiteTeamMemberSchema = Yup.object().shape({
  team_member_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
});

const editSiteSelectionSiteTeamMemberSchema = Yup.object().shape({
  team_member_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  first_name: Yup.string().optional(),
  last_name: Yup.string().optional(),
  middle_name: Yup.string().nullable().optional(),
  title: Yup.string().nullable().optional(),
  email: Yup.string().nullable().optional(),
  phone: Yup.string().nullable().optional(),
  mobile_phone: Yup.string().nullable().optional(),
  department: Yup.string().nullable().optional(),
  role: Yup.string().optional(),
  job_title: Yup.string().nullable().optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  external_references: Yup.object().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().nullable().optional(),
  association_tags: Yup.array().of(Yup.string()).optional(),
  association_notes: Yup.string().nullable().optional(),
});

const deleteSiteSelectionSiteTeamMemberSchema = Yup.object().shape({
  team_member_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
});

// Sites search schema
const searchSitesSchema = Yup.object().shape({
  site_name: Yup.string().optional(),
  kitsa_id: Yup.string().optional(),
  profile_id: Yup.string().optional(),
  conditions: Yup.string().optional(),
  sponsors: Yup.string().optional(),
  nct_id: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  country: Yup.string().optional(),
  zip: Yup.string().optional(),
  is_verified: Yup.boolean().optional(),
  is_ehr_connected: Yup.boolean().optional(),
  is_parent: Yup.boolean().optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(1000).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional(),
});


// ==============================
// My Site Team Member Management
// ==============================

const AddMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  role: Yup.string().required("Role is required"),
});

const EditMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  team_member_id: Yup.number().required("Team Member ID is required"),
});

const UpdateMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  team_member_id: Yup.number().required("Team Member ID is required"),
  is_active: Yup.boolean().optional(),
  tags: Yup.array(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const ListMySiteTeamMembersSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  page: Yup.number().min(0).optional(),
  page_size: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional(),
  role: Yup.array(Yup.string()).optional(),
  department: Yup.array(Yup.string()).optional(),
  is_active: Yup.boolean().optional(),
  tags: Yup.array(Yup.string()).optional(),
  search_name: Yup.string().optional(),
  search_email: Yup.string().optional(),
  credentials: Yup.array(Yup.string()).optional(),
});

const siteSelectionDashboardTrialListSchema = Yup.object().shape({
  search: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional(),
});

// Interface definitions
interface SiteSelectionDashboardTrialListData {
  search?: string;
  status?: string[];
  tags?: string[];
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

interface SiteSelectionDetailData {
  site_selection_id: number;
}

interface SiteSelectionEditData {
  site_selection_id: number;
  trial_id?: string;
  protocol_version_name?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_title?: string;
  conditions?: string[];
  trial_info?: string;
  primary_indication?: string;
  study_phase?: string;
  study_type?: string;
  intervention_model?: string;
  primary_purpose?: string;
  study_design?: Record<string, any>;
}

interface SiteSelectionTeamMemberData {
  site_selection_id: number;
  team_members: {
    user_id: number;
    role: string;
    can_edit: boolean;
    can_manage_team: boolean;
  }[];
  org_id?: number;
  user_id?: number;
}

interface DeleteSiteSelectionTeamMemberData {
  site_selection_id: number;
  user_ids: number[];
}

interface AddSiteToSiteSelectionData {
  site_selection_id: number;
  trial_id: number;
  site_ids: number[];
  status?: string;
}

interface SiteSelectionSitesListData {
  site_selection_id: number;
  trial_id: number;
  status?: string[];
  tags?: string[];
  notes?: string;
  city?: string;
  state?: string;
  country?: string;
  conditions?: string[];
  sponsors?: string[];
  facility_name?: string;
  page: number;
  limit: number;
  sort_by?: string;
  sort_dir?: string;
}

interface UpdateSiteSelectionSiteData {
  site_selection_id: number;
  site_selection_site_id: number;
  trial_id: number;
  tags?: string[];
  status?: string;
  notes?: string;
}

interface DeleteSiteSelectionSiteData {
  site_selection_id: number;
  trial_id: number;
  site_selection_site_ids: number[];
}

interface AddSiteSelectionActivityData {
  site_selection_site_id: number;
  trial_id: number;
  module_id: number;
  activity_type: string;
  activity_detail?: string;
  activity_info?: Record<string, any>;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
  files?: File[];
  file_descriptions?: string[];
}

interface DeleteSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
  trial_id: number;
  module_id: number;
}

interface GetSiteSelectionActivitiesData {
  site_selection_site_id: number;
  trial_id: number;
  module_id: number;
  page?: number;
  page_size?: number;
  activity_type?: string[];
  activity_detail?: string;
  priority?: string[];
  tags?: string[];
  notes?: string;
  sort_by?: string;
  sort_dir?: string;
}

interface UpdateSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
  trial_id: number;
  module_id: number;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
}

interface EditSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
  trial_id: number;
  module_id: number;
  activity_detail?: string;
  activity_info?: Record<string, any>;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
  files?: File[];
  file_descriptions?: string[];
  delete_document_ids?: number[];
}

interface AddSiteSelectionSiteTeamMemberData {
  site_selection_site_id: number;
  trial_id: number;
  module_id: number;
  first_name: string;
  last_name: string;
  role: string;
  middle_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile_phone?: string;
  department?: string;
  job_title?: string;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  external_references?: Record<string, any>;
  tags?: string[];
  notes?: string;
  association_tags?: string[];
  association_notes?: string;
}

export interface AddedSiteTeamMemberResponse {
  id: number;
  association_id: number;
  site_id: number;
  site_selection_site_id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  title?: string | null;
  full_name: string;
  display_name: string;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  role: string;
  job_title?: string | null;
  is_active: boolean;
  credentials: string[];
  qualifications: Record<string, any>;
  social_profiles: Record<string, any>;
  external_references: Record<string, any>;
  tags: string[];
  notes?: string | null;
  association_tags: string[];
  association_notes?: string | null;
  created_at: string;
  updated_at: string;
}

interface ListSiteSelectionSiteTeamMembersData {
  site_selection_site_id: number;
  trial_id: number;
  module_id: number;
  search?: string;
  role?: string;
  department?: string;
  is_active?: boolean;
  tags?: string[];
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

export interface SiteTeamMemberListItem {
  id: number;
  association_id: number;
  site_id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  title?: string | null;
  full_name: string;
  display_name: string;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  role: string;
  job_title?: string | null;
  is_active: boolean;
  credentials: string[];
  tags: string[];
  notes?: string | null;
  association_tags: string[];
  association_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListSiteTeamMembersResponse {
  team_members: SiteTeamMemberListItem[];
  pagination: Record<string, any>;
}

interface GetSiteSelectionSiteTeamMemberData {
  team_member_id: number;
  trial_id: number;
  module_id: number;
}

export interface TeamMemberDetailResponse {
  id: number;
  association_id: number;
  site_id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  title?: string | null;
  full_name: string;
  display_name: string;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  role: string;
  job_title?: string | null;
  is_active: boolean;
  credentials: string[];
  qualifications: Record<string, any>;
  social_profiles: Record<string, any>;
  cv_url?: string | null;
  cv_filename?: string | null;
  cv_info: string[];
  external_references: Record<string, any>;
  tags: string[];
  notes?: string | null;
  association_tags: string[];
  association_notes?: string | null;
  created_at: string;
  updated_at: string;
}

interface EditSiteSelectionSiteTeamMemberData {
  team_member_id: number;
  trial_id: number;
  module_id: number;
  first_name?: string;
  last_name?: string;
  middle_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  role?: string;
  job_title?: string | null;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  external_references?: Record<string, any>;
  tags?: string[];
  notes?: string | null;
  association_tags?: string[];
  association_notes?: string | null;
}

interface DeleteSiteSelectionSiteTeamMemberData {
  team_member_id: number;
  trial_id: number;
  module_id: number;
}

export interface SearchSitesQuery {
  site_name?: string;
  kitsa_id?: string;
  profile_id?: string;
  conditions?: string;
  sponsors?: string;
  nct_id?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
  is_verified?: boolean;
  is_ehr_connected?: boolean;
  is_parent?: boolean;
  page?: number; // 0-based
  limit?: number; // default 100 on backend
  sort_by?:
  | "site_name"
  | "city"
  | "state"
  | "country"
  | "kitsa_id"
  | "profile_id";
  sort_dir?: "asc" | "desc";
}

export interface SiteSearchItem {
  site_id: number;
  kitsa_id: string;
  profile_id: string;
  site_name: string;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  is_verified: boolean;
  is_ehr_connected: boolean;
  is_parent: boolean;
  active_trials_count: number;
  total_trials_count: number;
}

export interface SiteSearchListResponse {
  sites: SiteSearchItem[];
  pagination: Record<string, any>;
}

export interface FeasibilityFormQuestionListItem {
  id: string;
  question_text: string;
  question_type: string;
  helper_text?: string | null;
  options: Record<string, any>;
  validation_rules: Record<string, any>;
  default_value: any;
  category?: string | null;
  tags: string[];
  is_active: boolean;
  usage_count: number;
  created_at: string; // ISO
  updated_at: string; // ISO
}

export interface FeasibilityFormQuestionListResponse {
  questions: FeasibilityFormQuestionListItem[];
  pagination: Record<string, any>;
}

export type AddFeasibilityFormQuestionResponse = {
  question: FeasibilityFormQuestionListItem;
};

export interface FeasibilityFormOrgListItem {
  form_uq_id: string;
  site_selection_id: number;
  title: string;
  description?: string | null;
  status: string;
  tags: string[];
  created_at: string; // ISO
  updated_at: string; // ISO
}

export interface FeasibilityFormOrgResponse {
  form_uq_id: string;
  org_id: number;
  site_selection_id: number;
  title: string;
  description?: string | null;
  status: string;
  form_structure: Record<string, any>;
  tags: string[];
  notes?: string | null;
  additional_info: Record<string, any>;
  created_at: string; // ISO
  updated_at: string; // ISO
}

export type UpdateFeasibilityFormOrgResponse = {
  updated_fields: string[];
  form_uq_id: string;
};

export type EditFeasibilityFormOrgResponse = {
  form_uq_id: string;
};

export type DeleteFeasibilityFormOrgResponse = {
  form_uq_id: string;
};

export type PublishFeasibilityFormOrgResponse = {
  form_uq_id: string;
  status: string;
};

export interface FeasibilityFormOrgListResponse {
  forms: FeasibilityFormOrgListItem[];
  pagination: Record<string, any>;
}

export interface FeasibilityFormSentListItem {
  id: number;
  form_uq_id: string;
  site_selection_id?: number | null;
  sender_org_info?: {
    org_id: number;
    org_uq_id: string;
    org_name: string;
    org_type?: string | null;
    profile_id?: string | null;
    profile_photo_original_url?: string | null;
    profile_photo_thumbnail_url?: string | null;
    profile_photo_medium_url?: string | null;
  } | null;
  response_org_id: number;
  status: string;
  sent_at?: string | null;
  responded_at?: string | null;
  score?: number | null;
  tags: string[];
  notes?: string | null;
  trial_id?: string | null;
  version_name?: string | null;
  trial_title?: string | null;
  conditions?: string[] | null;
  trial_info?: string | null;
  created_at: string; // ISO
  updated_at: string; // ISO
}

export interface FeasibilityFormSentListResponse {
  items: FeasibilityFormSentListItem[];
  pagination: Record<string, any>;
}

export type AddFeasibilityFormSentParams = {
  form_uq_id: string;
  site_selection_id?: number | null;
  response_org_ids: number[];
  status?: string;
  sent_at?: string | Date;
  tags?: string[];
  notes?: string;
};

export type AddFeasibilityFormSentResponse = {
  created: FeasibilityFormSentListItem[];
  skipped_response_org_ids: number[];
};

export type UpdateFeasibilityFormSentParams = {
  status?: string;
  sent_at?: string | Date | null;
  responded_at?: string | Date | null;
  score?: number | null;
  tags?: string[] | null;
  notes?: string | null;
};

export type UpdateFeasibilityFormSentResponse = {
  sent_id: number;
  updated_fields: string[];
};

export type EditFeasibilityFormSentParams = {
  status?: string;
  sent_at?: string | Date | null;
  responded_at?: string | Date | null;
  score?: number | null;
  tags?: string[] | null;
  notes?: string | null;
};

export type EditFeasibilityFormSentResponse = {
  sent_id: number;
};

type JSONValue = Record<string, any> | string[] | null | undefined;

// Statistics response for a Site Selection
export interface SiteSelectionStatistics {
  total_sites: number;
  inprogress_sites: number;
  qualified_sites: number;
  disqualified_sites: number;
  shortlisted_sites: number;
  archived_sites: number;
}

export interface AddMySiteTeamMemberRequest {
  site_id: number;
  first_name: string;
  last_name: string;
  role: string;
  middle_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  job_title?: string | null;
  is_active?: boolean | null;
  credentials?: string[] | null;
  qualifications?: Record<string, any> | null;
  social_profiles?: Record<string, any> | null;
  cv_info?: string[] | null;
  tags?: string[] | null;
  notes?: string | null;
  external_references?: Record<string, any> | null;
  cv_file?: File | null;
}

export interface EditMySiteTeamMemberRequest
  extends Partial<
    Omit<
      AddMySiteTeamMemberRequest,
      "site_id" | "first_name" | "last_name" | "role"
    >
  > {
  // all fields optional; use delete_cv to remove CV
  delete_cv?: boolean | null;
}

export interface UpdateMySiteTeamMemberRequest {
  is_active?: boolean;
  tags?: string[];
  notes?: string;
}

export interface ListMySiteTeamMembersQuery {
  site_id: number;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  role?: string[];
  department?: string[];
  is_active?: boolean;
  tags?: string[];
  search_name?: string;
  search_email?: string;
  credentials?: string[];
}

// Helper function to build FormData
const buildActivityFormData = (
  data: AddSiteSelectionActivityData
): FormData => {
  const formData = new FormData();

  // Required fields
  formData.append(
    "site_selection_site_id",
    data.site_selection_site_id.toString()
  );
  formData.append("trial_id", data.trial_id.toString());
  formData.append("module_id", data.module_id.toString());
  formData.append("activity_type", data.activity_type);

  // Activity detail - optional field
  formData.append("activity_detail", data.activity_detail || "");

  // Optional fields
  if (data.activity_info && Object.keys(data.activity_info).length > 0) {
    formData.append("activity_info", JSON.stringify(data.activity_info));
  }

  if (data.priority) {
    formData.append("priority", data.priority);
  }

  if (data.tags && data.tags.length > 0) {
    formData.append("tags", JSON.stringify(data.tags));
  }

  if (data.notes) {
    formData.append("notes", data.notes);
  }

  // Files and descriptions
  if (data.files && data.files.length > 0) {
    // Append all files
    data.files.forEach((file) => {
      formData.append("files", file);
    });

    // Create descriptions array - one per file
    // If file_descriptions is provided, use it; otherwise, create empty descriptions
    const descriptions: string[] = [];
    if (data.file_descriptions && data.file_descriptions.length > 0) {
      // Use provided descriptions, pad with empty strings if needed
      for (let i = 0; i < data.files.length; i++) {
        descriptions.push(data.file_descriptions[i] || "");
      }
    } else {
      // Create empty descriptions for all files
      descriptions.push(...new Array(data.files.length).fill(""));
    }

    // Send as JSON array string
    formData.append("file_descriptions", JSON.stringify(descriptions));
  }

  return formData;
};

// Helper function to build FormData for editing activity
const buildEditActivityFormData = (
  data: EditSiteSelectionActivityData
): FormData => {
  const formData = new FormData();

  // Required fields
  formData.append(
    "site_selection_site_id",
    data.site_selection_site_id.toString()
  );
  formData.append("activity_id", data.activity_id.toString());
  formData.append("trial_id", data.trial_id.toString());
  formData.append("module_id", data.module_id.toString());

  // Optional fields
  if (data.activity_detail !== undefined) {
    formData.append("activity_detail", data.activity_detail);
  }

  if (data.activity_info && Object.keys(data.activity_info).length > 0) {
    formData.append("activity_info", JSON.stringify(data.activity_info));
  }

  if (data.priority) {
    formData.append("priority", data.priority);
  }

  if (data.tags && data.tags.length > 0) {
    formData.append("tags", JSON.stringify(data.tags));
  }

  if (data.notes !== undefined) {
    formData.append("notes", data.notes);
  }

  // Files and descriptions
  if (data.files && data.files.length > 0) {
    // Append all files
    data.files.forEach((file) => {
      formData.append("files", file);
    });

    // Create descriptions array - one per file
    const descriptions: string[] = [];
    if (data.file_descriptions && data.file_descriptions.length > 0) {
      // Use provided descriptions, pad with empty strings if needed
      for (let i = 0; i < data.files.length; i++) {
        descriptions.push(data.file_descriptions[i] || "");
      }
    } else {
      // Create empty descriptions for all files
      descriptions.push(...new Array(data.files.length).fill(""));
    }

    // Send as JSON array string
    formData.append("file_descriptions", JSON.stringify(descriptions));
  }

  // Document deletion IDs
  if (data.delete_document_ids && data.delete_document_ids.length > 0) {
    formData.append(
      "delete_document_ids",
      JSON.stringify(data.delete_document_ids)
    );
  }

  return formData;
};

export const getSiteSelectionDashboardTrials = async (
  data: SiteSelectionDashboardTrialListData = {}
) => {
  try {
    await siteSelectionDashboardTrialListSchema.validate(data);
    const { status, tags, ...rest } = data;
    const response = await apbApiClient.get("/site-selection/dashboard/trials", {
      params: {
        ...rest,
        ...(status && status.length > 0 ? { "status[]": status } : {}),
        ...(tags && tags.length > 0 ? { "tags[]": tags } : {}),
        page: rest.page ?? 0,
        limit: rest.limit ?? 20,
        sort_by: rest.sort_by || "updated_at",
        sort_dir: rest.sort_dir || "desc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch Site Selection trials"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching Site Selection dashboard trials"
      );
    }
  }
};

// API functions
export const getSiteSelectionDetail = async (data: SiteSelectionDetailData) => {
  try {
    await siteSelectionDetailSchema.validate(data);
    const { site_selection_id } = data;
    const response = await apbApiClient.get(
      `/site-selection/detail/${site_selection_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection details"
      );
    }
  }
};

// Get statistics for a specific Site Selection (GET /site-selection/statistics/{site_selection_id})
export const getSiteSelectionStatistics = async (
  site_selection_id: number
): Promise<SiteSelectionStatistics> => {
  try {
    const response = await apbApiClient.get(
      `/site-selection/statistics/${site_selection_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site selection statistics"
      );
    }

    return responseData?.data as SiteSelectionStatistics;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection statistics"
      );
    }
  }
};

export const editSiteSelection = async (data: SiteSelectionEditData) => {
  try {
    await siteSelectionEditSchema.validate(data);
    const { site_selection_id, ...editData } = data;
    const response = await apbApiClient.put(
      `/site-selection/edit/${site_selection_id}`,
      editData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing site selection"
      );
    }
  }
};

// Search Sites (GET /site-selection/sites/search)
export const searchSites = async (
  query: SearchSitesQuery
): Promise<SiteSearchListResponse> => {
  try {
    await searchSitesSchema.validate(query);

    const {
      site_name,
      kitsa_id,
      profile_id,
      conditions,
      sponsors,
      nct_id,
      city,
      state,
      country,
      zip,
      is_verified,
      is_ehr_connected,
      is_parent,
      page = 0,
      limit = 100,
      sort_by = "site_name",
      sort_dir = "asc",
    } = query;

    const params: Record<string, any> = {
      page,
      limit,
      sort_by,
      sort_dir,
    };

    if (site_name) params.site_name = site_name;
    if (kitsa_id) params.kitsa_id = kitsa_id;
    if (profile_id) params.profile_id = profile_id;
    if (conditions) params.conditions = conditions;
    if (sponsors) params.sponsors = sponsors;
    if (nct_id) params.nct_id = nct_id;
    if (city) params.city = city;
    if (state) params.state = state;
    if (country) params.country = country;
    if (zip) params.zip = zip;
    if (typeof is_verified === "boolean") params.is_verified = is_verified;
    if (typeof is_ehr_connected === "boolean")
      params.is_ehr_connected = is_ehr_connected;
    if (typeof is_parent === "boolean") params.is_parent = is_parent;

    const response = await apbApiClient.get(
      "/site-selection/sites/search",
      { params }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to search sites");
    }

    return responseData?.data as SiteSearchListResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while searching sites");
    }
  }
};

// Team Management APIs
export const getSiteSelectionTeamMembers = async (siteSelectionId: number) => {
  try {
    const response = await apbApiClient.get(
      `/site-selection/team/${siteSelectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection team members");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection team members"
      );
    }
  }
};

export const addSiteSelectionTeamMembers = async (
  data: SiteSelectionTeamMemberData
) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, team_members } = data;
    const response = await apbApiClient.post(
      `/site-selection/team/${site_selection_id}/add`,
      {
        site_selection_id,
        team_members,
        // These will be overridden by backend from user_context
        org_id: 0,
        user_id: 0,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add team members to site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding team members to site selection"
      );
    }
  }
};

export const updateSiteSelectionTeamMembers = async (
  data: SiteSelectionTeamMemberData
) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, team_members } = data;
    const response = await apbApiClient.put(
      `/site-selection/team/${site_selection_id}/update`,
      {
        site_selection_id,
        team_members,
        // These will be overridden by backend from user_context
        org_id: 0,
        user_id: 0,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update team members for site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating team members for site selection"
      );
    }
  }
};

export const deleteSiteSelectionTeamMembers = async (
  data: DeleteSiteSelectionTeamMemberData
) => {
  try {
    await deleteSiteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, user_ids } = data;
    const response = await apbApiClient.put(
      `/site-selection/team/${site_selection_id}/delete`,
      {
        site_selection_id,
        user_ids,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete team members from site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting team members from site selection"
      );
    }
  }
};

export const deleteSingleSiteSelectionTeamMember = async (
  siteSelectionId: number,
  userIdToDelete: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/site-selection/team/${siteSelectionId}/members/${userIdToDelete}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete team member from site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting team member from site selection"
      );
    }
  }
};

// Site Management APIs
export const addSiteToSiteSelection = async (
  data: AddSiteToSiteSelectionData
) => {
  try {
    await addSiteToSiteSelectionSchema.validate(data);
    const { site_selection_id, trial_id, site_ids, status } = data;
    const response = await apbApiClient.post(
      `/site-selection/sites/add/${site_selection_id}`,
      {
        // Pydantic requires these fields in the body; backend overrides them from user_context / path / query
        user_id: 0,
        org_id: 0,
        trial_id,
        module_id: site_selection_id,
        site_ids,
        ...(status ? { status } : {}),
      },
      {
        params: { trial_id },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add site to site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding site to site selection"
      );
    }
  }
};

export const getSiteSelectionSites = async (
  data: SiteSelectionSitesListData
) => {
  try {
    await siteSelectionSitesListSchema.validate(data);
    const {
      site_selection_id,
      trial_id,
      status,
      tags,
      conditions,
      sponsors,
      ...rest
    } = data;
    const response = await apbApiClient.get(
      `/site-selection/sites/list/${site_selection_id}`,
      {
        params: {
          ...rest,
          trial_id,
          sort_by: rest.sort_by || "created_at",
          sort_dir: rest.sort_dir || "desc",
          ...(status && status.length > 0 ? { "status[]": status } : {}),
          ...(tags && tags.length > 0 ? { "tags[]": tags } : {}),
          ...(conditions && conditions.length > 0 ? { "conditions[]": conditions } : {}),
          ...(sponsors && sponsors.length > 0 ? { "sponsors[]": sponsors } : {}),
        },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection sites");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection sites"
      );
    }
  }
};

export const updateSiteSelectionSite = async (
  data: UpdateSiteSelectionSiteData
) => {
  try {
    await updateSiteSelectionSiteSchema.validate(data);
    const { site_selection_id, site_selection_site_id, trial_id, ...updateData } = data;
    const response = await apbApiClient.patch(
      `/site-selection/sites/update/${site_selection_id}/${site_selection_site_id}`,
      {
        // Pydantic requires these fields in the body; backend overrides them from user_context / path / query
        user_id: 0,
        org_id: 0,
        trial_id,
        module_id: site_selection_id,
        site_selection_site_id,
        ...updateData,
      },
      {
        params: { trial_id },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update site selection site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site selection site"
      );
    }
  }
};

export const deleteSiteFromSiteSelection = async (
  data: DeleteSiteSelectionSiteData
) => {
  try {
    await deleteSiteSelectionSiteSchema.validate(data);
    const { site_selection_id, trial_id, site_selection_site_ids } = data;

    const response = await apbApiClient.delete(
      `/site-selection/sites/delete/${site_selection_id}`,
      {
        data: {
          // Pydantic requires these fields in the body; backend overrides them from user_context / path / query
          user_id: 0,
          org_id: 0,
          trial_id,
          module_id: site_selection_id,
          site_selection_site_ids,
        },
        params: { trial_id },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site(s) from site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site(s) from site selection"
      );
    }
  }
};

// Site Feasibility Management APIs
export const addSiteSelectionActivity = async (
  data: AddSiteSelectionActivityData
) => {
  try {
    // Validate the data
    await addSiteSelectionActivitySchema.validate(data);

    // Build FormData
    const formData = buildActivityFormData(data);

    // Send request without manually setting Content-Type
    const response = await apbApiClient.post(
      "/site-selection/activity/add",
      formData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to add site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding site selection activity"
      );
    }
  }
};

export const deleteSiteSelectionActivity = async (
  data: DeleteSiteSelectionActivityData
) => {
  try {
    await deleteSiteSelectionActivitySchema.validate(data);
    const { site_selection_site_id, activity_id, trial_id, module_id } = data;
    const response = await apbApiClient.delete(
      `/site-selection/activity/delete/${site_selection_site_id}/${activity_id}`,
      { params: { trial_id, module_id } }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete site selection activity");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site selection activity"
      );
    }
  }
};

export const getSiteSelectionActivities = async (
  data: GetSiteSelectionActivitiesData
) => {
  try {
    await getSiteSelectionActivitiesSchema.validate(data);
    const {
      site_selection_site_id,
      trial_id,
      module_id,
      page = 0,
      page_size = 25,
      sort_by = "created_at",
      sort_dir = "desc",
      activity_type,
      activity_detail,
      priority,
      tags,
      notes,
    } = data;

    // Build params object — trial_id and module_id are required by the backend
    const params: Record<string, any> = {
      trial_id,
      module_id,
      page,
      page_size,
      sort_by,
      sort_dir,
    };

    if (activity_type && activity_type.length > 0) {
      params.activity_type = activity_type; // Axios serializes as repeated params
    }
    if (activity_detail) {
      params.activity_detail = activity_detail;
    }
    if (priority && priority.length > 0) {
      params.priority = priority;
    }
    if (tags && tags.length > 0) {
      params["tags[]"] = tags;
    }
    if (notes) {
      params.notes = notes;
    }

    const response = await apbApiClient.get(
      `/site-selection/activity/list/${site_selection_site_id}`,
      { params }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site selection activities"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection activities"
      );
    }
  }
};

export type ListFeasibilityFormQuestionsParams = {
  search?: string;
  category?: string;
  question_type?: string[];
  tags?: string[];
  is_active?: boolean;
  page?: number; // 0-based
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export const listFeasibilityFormQuestions = async (
  params: ListFeasibilityFormQuestionsParams = {}
): Promise<FeasibilityFormQuestionListResponse> => {
  try {
    const validated = await listFeasibilityFormQuestionsSchema.validate(params);

    const {
      search,
      category,
      question_type,
      tags,
      is_active = true,
      page = 0,
      limit = 1000,
      sort_by = "created_at",
      sort_dir = "asc",
    } = validated;

    const queryParams: Record<string, any> = {
      page,
      limit,
      sort_by,
      sort_dir,
    };

    if (search) queryParams.search = search;
    if (category) queryParams.category = category;
    if (typeof is_active === "boolean") queryParams.is_active = is_active;

    // FastAPI expects list params as repeated query params (e.g., question_type=a&question_type=b)
    if (question_type && question_type.length > 0) {
      queryParams.question_type = question_type;
    }

    // Backend uses alias tags[]
    if (tags && tags.length > 0) {
      queryParams["tags[]"] = tags;
    }

    const response = await apbApiClient.get(
      "/site-selection/feasibility/form/questions/list",
      { params: queryParams }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feasibility form questions"
      );
    }

    return responseData?.data as FeasibilityFormQuestionListResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while fetching feasibility form questions"
    );
  }
};

export type AddFeasibilityFormQuestionParams = {
  question_id: string;
  question_text: string;
  question_type: string;
  helper_text?: string | null;

  options?: Record<string, any> | null;
  validation_rules?: Record<string, any> | null;
  default_value?: any | null;

  category?: string | null;
  tags?: string[] | null;
  is_active?: boolean;
};

export const addFeasibilityFormQuestion = async (
  payload: AddFeasibilityFormQuestionParams
): Promise<FeasibilityFormQuestionListItem> => {
  try {
    const validated = await addFeasibilityFormQuestionSchema.validate(payload);

    const response = await apbApiClient.post(
      "/site-selection/feasibility/form/questions/add",
      validated
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create feasibility form question"
      );
    }

    return responseData?.data?.question as FeasibilityFormQuestionListItem;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while creating feasibility form question"
    );
  }
};


export type ListFeasibilityFormOrgParams = {
  site_selection_id?: number;
  status?: string[];
  tags?: string[];
  search?: string;
  page?: number; // 0-based
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export type ListFeasibilityFormSentParams = {
  form_uq_id?: string;
  site_selection_id?: number;
  status?: string[];
  tags?: string[];
  search?: string;
  page?: number; // 0-based
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export const listFeasibilityFormOrg = async (
  params: ListFeasibilityFormOrgParams = {}
): Promise<FeasibilityFormOrgListResponse> => {
  try {
    const validated = await listFeasibilityFormOrgSchema.validate(params);

    const {
      site_selection_id,
      status,
      tags,
      search,
      page = 0,
      limit = 20,
      sort_by = "created_at",
      sort_dir = "desc",
    } = validated;

    const queryParams: Record<string, any> = {
      page,
      limit,
      sort_by,
      sort_dir,
    };

    if (typeof site_selection_id === "number") {
      queryParams.site_selection_id = site_selection_id;
    }
    if (search) queryParams.search = search;
    if (status && status.length > 0) queryParams["status[]"] = status;
    if (tags && tags.length > 0) queryParams["tags[]"] = tags;

    const response = await apbApiClient.get(
      "/site-selection/feasibility/form/org/list",
      { params: queryParams }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feasibility forms"
      );
    }

    return responseData?.data as FeasibilityFormOrgListResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while fetching feasibility forms"
    );
  }
};

export const listFeasibilityFormSent = async (
  params: ListFeasibilityFormSentParams = {}
): Promise<FeasibilityFormSentListResponse> => {
  try {
    const validated = await listFeasibilityFormSentSchema.validate(params);

    const {
      form_uq_id,
      site_selection_id,
      status,
      tags,
      search,
      page = 0,
      limit = 20,
      sort_by = "created_at",
      sort_dir = "desc",
    } = validated;

    const queryParams: Record<string, any> = {
      page,
      limit,
      sort_by,
      sort_dir,
    };

    if (form_uq_id) queryParams.form_uq_id = form_uq_id;
    if (typeof site_selection_id === "number") {
      queryParams.site_selection_id = site_selection_id;
    }
    if (search) queryParams.search = search;
    if (status && status.length > 0) queryParams["status[]"] = status;
    if (tags && tags.length > 0) queryParams["tags[]"] = tags;

    const response = await apbApiClient.get(
      "/site-selection/feasibility/form/sent/list",
      { params: queryParams }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feasibility forms sent"
      );
    }

    return responseData?.data as FeasibilityFormSentListResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while fetching feasibility forms sent"
    );
  }
};

export const addFeasibilityFormSent = async (
  payload: AddFeasibilityFormSentParams
): Promise<AddFeasibilityFormSentResponse> => {
  try {
    const validated = await addFeasibilityFormSentSchema.validate(payload);

    const body: Record<string, any> = {
      form_uq_id: validated.form_uq_id,
    };

    body.response_org_ids = Array.from(
      new Set(
        (validated.response_org_ids || [])
          .map((n: any) => Number(n))
          .filter((n: number) => Number.isFinite(n) && n > 0)
      )
    );

    if (body.response_org_ids.length < 1) {
      throw new Error("response_org_ids must contain at least one organization id");
    }

    if (typeof (validated as any).site_selection_id === "number") {
      body.site_selection_id = (validated as any).site_selection_id;
    }
    if (validated.status) body.status = validated.status;
    if (validated.tags && validated.tags.length > 0) body.tags = validated.tags;
    if (validated.notes) body.notes = validated.notes;

    // Yup.date() coerces to Date; backend expects datetime (ISO string)
    if (validated.sent_at instanceof Date) {
      body.sent_at = validated.sent_at.toISOString();
    } else if (validated.sent_at) {
      body.sent_at = validated.sent_at;
    }

    const response = await apbApiClient.post(
      "/site-selection/feasibility/form/sent/add",
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to send feasibility form"
      );
    }

    return responseData?.data as AddFeasibilityFormSentResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while sending feasibility form"
    );
  }
};

export const updateFeasibilityFormSent = async (
  sent_id: number,
  updates: UpdateFeasibilityFormSentParams
): Promise<UpdateFeasibilityFormSentResponse> => {
  try {
    if (!Number.isFinite(sent_id) || sent_id <= 0) {
      throw new Error("sent_id must be a positive number");
    }

    const validated = await updateFeasibilityFormSentSchema.validate(updates);

    // PATCH semantics: only send keys that are present (undefined omitted; null allowed)
    const body: Record<string, any> = {};
    Object.entries(validated).forEach(([key, value]) => {
      if (value !== undefined) body[key] = value;
    });

    // Serialize datetime values if Yup coerced them to Date
    if (body.sent_at instanceof Date) body.sent_at = body.sent_at.toISOString();
    if (body.responded_at instanceof Date) body.responded_at = body.responded_at.toISOString();

    const response = await apbApiClient.patch(
      `/site-selection/feasibility/form/sent/update/${sent_id}`,
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update feasibility form sent"
      );
    }

    return responseData?.data as UpdateFeasibilityFormSentResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while updating feasibility form sent"
    );
  }
};

export const editFeasibilityFormSent = async (
  sent_id: number,
  payload: EditFeasibilityFormSentParams
): Promise<EditFeasibilityFormSentResponse> => {
  try {
    if (!Number.isFinite(sent_id) || sent_id <= 0) {
      throw new Error("sent_id must be a positive number");
    }

    const validated = await editFeasibilityFormSentSchema.validate(payload);

    // PUT semantics (this endpoint still behaves like a partial update):
    // only send keys that are present (undefined omitted; null allowed)
    const body: Record<string, any> = {};
    Object.entries(validated).forEach(([key, value]) => {
      if (value !== undefined) body[key] = value;
    });

    // Serialize datetime values if Yup coerced them to Date
    if (body.sent_at instanceof Date) body.sent_at = body.sent_at.toISOString();
    if (body.responded_at instanceof Date) body.responded_at = body.responded_at.toISOString();

    const response = await apbApiClient.put(
      `/site-selection/feasibility/form/sent/edit/${sent_id}`,
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit feasibility form sent"
      );
    }

    return responseData?.data as EditFeasibilityFormSentResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while editing feasibility form sent"
    );
  }
};

export const getFeasibilityFormOrg = async (
  form_uq_id: string
): Promise<FeasibilityFormOrgResponse> => {
  try {
    const validated = await getFeasibilityFormOrgSchema.validate({ form_uq_id });

    const response = await apbApiClient.get(
      `/site-selection/feasibility/form/org/get/${encodeURIComponent(validated.form_uq_id)}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feasibility form"
      );
    }

    return responseData?.data?.form as FeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while fetching feasibility form"
    );
  }
};

export type AddFeasibilityFormOrgParams = {
  site_selection_id: number;
  title: string;
  description?: string | null;
  status?: string | null;
  form_structure?: Record<string, any> | null;
  tags?: string[] | null;
  notes?: string | null;
  additional_info?: Record<string, any> | null;
};


export const addFeasibilityFormOrg = async (
  payload: AddFeasibilityFormOrgParams
): Promise<FeasibilityFormOrgResponse> => {
  try {
    const validated = await addFeasibilityFormOrgSchema.validate(payload);

    const response = await apbApiClient.post(
      "/site-selection/feasibility/form/org/add",
      validated
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create feasibility form"
      );
    }

    return responseData?.data?.form as FeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while creating feasibility form"
    );
  }
};

export type UpdateFeasibilityFormOrgParams = {
  title?: string;
  description?: string | null;
  status?: string;
  form_structure?: Record<string, any> | null;
  tags?: string[] | null;
  notes?: string | null;
  additional_info?: Record<string, any> | null;
};

export type EditFeasibilityFormOrgParams = {
  title?: string;
  description?: string | null;
  status?: string;
  form_structure?: Record<string, any> | null;
  tags?: string[] | null;
  notes?: string | null;
  additional_info?: Record<string, any> | null;
};


export const updateFeasibilityFormOrg = async (
  form_uq_id: string,
  updates: UpdateFeasibilityFormOrgParams
): Promise<UpdateFeasibilityFormOrgResponse> => {
  try {
    const validated = await updateFeasibilityFormOrgSchema.validate(updates);

    // PATCH semantics: only send keys that are present (undefined omitted; null allowed)
    const body: Record<string, any> = {};
    Object.entries(validated).forEach(([key, value]) => {
      if (value !== undefined) body[key] = value;
    });

    const response = await apbApiClient.patch(
      `/site-selection/feasibility/form/org/update/${encodeURIComponent(form_uq_id)}`,
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update feasibility form"
      );
    }

    return responseData?.data as UpdateFeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while updating feasibility form"
    );
  }
};


export const editFeasibilityFormOrg = async (
  form_uq_id: string,
  edits: EditFeasibilityFormOrgParams
): Promise<EditFeasibilityFormOrgResponse> => {
  try {
    const validated = await editFeasibilityFormOrgSchema.validate(edits);

    // Backend uses exclude_unset=True; mimic by omitting undefined keys (null allowed)
    const body: Record<string, any> = {};
    Object.entries(validated).forEach(([key, value]) => {
      if (value !== undefined) body[key] = value;
    });

    const response = await apbApiClient.put(
      `/site-selection/feasibility/form/org/edit/${encodeURIComponent(form_uq_id)}`,
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit feasibility form"
      );
    }

    return responseData?.data as EditFeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while editing feasibility form"
    );
  }
};


export const deleteFeasibilityFormOrg = async (
  form_uq_id: string
): Promise<DeleteFeasibilityFormOrgResponse> => {
  try {
    const validated = await deleteFeasibilityFormOrgSchema.validate({
      form_uq_id,
    });

    const response = await apbApiClient.delete(
      `/site-selection/feasibility/form/org/delete/${encodeURIComponent(validated.form_uq_id)}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete feasibility form"
      );
    }

    return responseData?.data as DeleteFeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while deleting feasibility form"
    );
  }
};


export const publishFeasibilityFormOrg = async (
  form_uq_id: string
): Promise<PublishFeasibilityFormOrgResponse> => {
  try {
    const validated = await publishFeasibilityFormOrgSchema.validate({
      form_uq_id,
    });

    const response = await apbApiClient.post(
      `/site-selection/feasibility/form/org/publish/${encodeURIComponent(validated.form_uq_id)}`,
      {}
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to publish feasibility form"
      );
    }

    return responseData?.data as PublishFeasibilityFormOrgResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while publishing feasibility form"
    );
  }
};

export const updateSiteSelectionActivity = async (
  data: UpdateSiteSelectionActivityData
) => {
  try {
    await updateSiteSelectionActivitySchema.validate(data);
    const { site_selection_site_id, activity_id, trial_id, module_id, ...updateData } = data;
    const response = await apbApiClient.patch(
      `/site-selection/activity/update/${site_selection_site_id}/${activity_id}`,
      updateData,
      {
        params: { trial_id, module_id },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site selection activity"
      );
    }
  }
};

export const editSiteSelectionActivity = async (
  data: EditSiteSelectionActivityData
) => {
  try {
    // Validate the data
    await editSiteSelectionActivitySchema.validate(data);

    const { site_selection_site_id, activity_id } = data;

    // Build FormData
    const formData = buildEditActivityFormData(data);

    // Send request without manually setting Content-Type
    const response = await apbApiClient.put(
      `/site-selection/activity/edit/${site_selection_site_id}/${activity_id}`,
      formData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing site selection activity"
      );
    }
  }
};

export const addSiteSelectionSiteTeamMember = async (
  data: AddSiteSelectionSiteTeamMemberData
): Promise<AddedSiteTeamMemberResponse> => {
  try {
    await addSiteSelectionSiteTeamMemberSchema.validate(data);

    const {
      site_selection_site_id,
      trial_id,
      module_id,
      first_name,
      last_name,
      role,
      middle_name,
      title,
      email,
      phone,
      mobile_phone,
      department,
      job_title,
      is_active,
      credentials,
      qualifications,
      social_profiles,
      external_references,
      tags,
      notes,
      association_tags,
      association_notes,
    } = data;

    const body: Record<string, any> = {
      site_selection_site_id,
      trial_id,
      module_id,
      first_name,
      last_name,
      role,
    };

    if (middle_name !== undefined) body.middle_name = middle_name;
    if (title !== undefined) body.title = title;
    if (email !== undefined) body.email = email;
    if (phone !== undefined) body.phone = phone;
    if (mobile_phone !== undefined) body.mobile_phone = mobile_phone;
    if (department !== undefined) body.department = department;
    if (job_title !== undefined) body.job_title = job_title;
    if (is_active !== undefined) body.is_active = is_active;
    if (credentials !== undefined) body.credentials = credentials;
    if (qualifications !== undefined) body.qualifications = qualifications;
    if (social_profiles !== undefined) body.social_profiles = social_profiles;
    if (external_references !== undefined) body.external_references = external_references;
    if (tags !== undefined) body.tags = tags;
    if (notes !== undefined) body.notes = notes;
    if (association_tags !== undefined) body.association_tags = association_tags;
    if (association_notes !== undefined) body.association_notes = association_notes;

    const response = await apbApiClient.post(
      "/site-selection/team-member/add",
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to add site team member"
      );
    }

    return responseData?.data as AddedSiteTeamMemberResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding site team member"
      );
    }
  }
};

export const listSiteSelectionSiteTeamMembers = async (
  data: ListSiteSelectionSiteTeamMembersData
): Promise<ListSiteTeamMembersResponse> => {
  try {
    await listSiteSelectionSiteTeamMembersSchema.validate(data);

    const {
      site_selection_site_id,
      trial_id,
      module_id,
      search,
      role,
      department,
      is_active,
      tags,
      page = 0,
      page_size = 25,
      sort_by = "last_name",
      sort_dir = "asc",
    } = data;

    const params: Record<string, any> = {
      trial_id,
      module_id,
      page,
      page_size,
      sort_by,
      sort_dir,
    };

    if (search) params.search = search;
    if (role) params.role = role;
    if (department) params.department = department;
    if (typeof is_active === "boolean") params.is_active = is_active;
    if (tags && tags.length > 0) params["tags[]"] = tags;

    const response = await apbApiClient.get(
      `/site-selection/team-member/list/${site_selection_site_id}`,
      { params }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to list site team members"
      );
    }

    return responseData?.data as ListSiteTeamMembersResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while listing site team members"
      );
    }
  }
};

export const getSiteSelectionSiteTeamMember = async (
  data: GetSiteSelectionSiteTeamMemberData
): Promise<TeamMemberDetailResponse> => {
  try {
    await getSiteSelectionSiteTeamMemberSchema.validate(data);

    const { team_member_id, trial_id, module_id } = data;

    const response = await apbApiClient.get(
      `/site-selection/team-member/${team_member_id}`,
      { params: { trial_id, module_id } }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to get site team member"
      );
    }

    return responseData?.data as TeamMemberDetailResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting site team member"
      );
    }
  }
};

export const editSiteSelectionSiteTeamMember = async (
  data: EditSiteSelectionSiteTeamMemberData
): Promise<TeamMemberDetailResponse> => {
  try {
    await editSiteSelectionSiteTeamMemberSchema.validate(data);

    const { team_member_id, trial_id, module_id, ...editFields } = data;

    // Only send keys that are explicitly provided (undefined omitted; null allowed)
    const body: Record<string, any> = {};
    Object.entries(editFields).forEach(([key, value]) => {
      if (value !== undefined) body[key] = value;
    });

    const response = await apbApiClient.put(
      `/site-selection/team-member/edit/${team_member_id}`,
      body,
      { params: { trial_id, module_id } }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit site team member"
      );
    }

    return responseData?.data as TeamMemberDetailResponse;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing site team member"
      );
    }
  }
};

export const deleteSiteSelectionSiteTeamMember = async (
  data: DeleteSiteSelectionSiteTeamMemberData
): Promise<void> => {
  try {
    await deleteSiteSelectionSiteTeamMemberSchema.validate(data);

    const { team_member_id, trial_id, module_id } = data;

    const response = await apbApiClient.delete(
      `/site-selection/team-member/delete/${team_member_id}`,
      { params: { trial_id, module_id } }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site team member"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site team member"
      );
    }
  }
};
