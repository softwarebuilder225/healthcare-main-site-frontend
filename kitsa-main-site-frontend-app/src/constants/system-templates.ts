import type { PostTemplate } from "@/types/post-template";

// System templates serve as defaults until the backend provides templates via API.

export const TRIAL_ANNOUNCEMENT_TEMPLATE: PostTemplate = {
  template_uq_id: "sys_trial_announcement",
  name: "Trial Announcement",
  slug: "trial_announcement",
  description: "Announce a clinical trial with key study details",
  icon: "FlaskConical",
  activeClass: "bg-blue-600 text-white border-blue-600",
  inactiveClass:
    "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600",
  is_system: true,
  is_active: true,
  blocks: [
    {
      id: "ta_tags",
      type: "tag_chips",
      label: "Tags",
      required: false,
      order: 1,
      config: {
        type: "tag_chips",
        placeholder: "Select or type a tag...",
        allowCreate: true,
        colorScheme: "gray",
      },
    },
    {
      id: "ta_title",
      type: "heading",
      label: "Study Title",
      required: true,
      order: 2,
      config: {
        type: "heading",
        placeholder:
          "e.g. Phase III Study of Novel JAK Inhibitor in Rheumatoid Arthritis",
      },
    },
    {
      id: "ta_indication",
      type: "labeled_text",
      label: "Indication",
      required: true,
      order: 3,
      config: {
        type: "labeled_text",
        fieldLabel: "Indication",
        placeholder: "e.g. Rheumatoid Arthritis",
      },
    },
    {
      id: "ta_description",
      type: "rich_text",
      label: "Description",
      required: true,
      order: 4,
      config: {
        type: "rich_text",
        placeholder:
          "Describe the trial, what you're seeking, eligibility criteria...",
      },
    },
    {
      id: "ta_stats",
      type: "stat_grid",
      label: "Trial Details",
      required: false,
      order: 5,
      config: {
        type: "stat_grid",
        columns: 2,
        stats: [
          {
            key: "targetEnrollment",
            label: "Target Enrollment",
            icon: "Users",
            iconColor: "text-blue-500",
            placeholder: "e.g. 650",
          },
          {
            key: "startDate",
            label: "Expected Start",
            icon: "Calendar",
            iconColor: "text-blue-500",
            placeholder: "e.g. Q1 2025",
          },
          {
            key: "studyDuration",
            label: "Study Duration",
            icon: "Clock",
            iconColor: "text-blue-500",
            placeholder: "e.g. 36 months",
          },
          {
            key: "siteCompensation",
            label: "Site Compensation",
            icon: "DollarSign",
            iconColor: "text-green-500",
            valueColor: "text-green-600",
            placeholder: "e.g. $12,500 per patient",
          },
        ],
      },
    },
    {
      id: "ta_regions",
      type: "chip_group",
      label: "Target Regions",
      required: false,
      order: 6,
      config: {
        type: "chip_group",
        groupLabel: "Target Regions",
        icon: "MapPin",
        presetOptions: [
          "North America",
          "Western Europe",
          "Asia Pacific",
          "Latin America",
          "Middle East & Africa",
        ],
        allowCreate: true,
      },
    },
    {
      id: "ta_cta",
      type: "cta_button",
      label: "Call to Action",
      required: false,
      order: 7,
      config: {
        type: "cta_button",
        buttonLabel: "Easy Apply",
        variant: "primary",
        actionType: "callback",
      },
    },
  ],
};

export const KITSA_ANNOUNCEMENT_TEMPLATE: PostTemplate = {
  template_uq_id: "sys_kitsa_announcement",
  name: "KITSA Insights",
  slug: "kitsa_announcement",
  description: "Share market intelligence and data-driven insights",
  icon: "Megaphone",
  activeClass: "bg-orange-500 text-white border-orange-500",
  inactiveClass:
    "bg-white text-gray-600 border-gray-300 hover:border-orange-400 hover:text-orange-600",
  is_system: true,
  is_active: true,
  blocks: [
    {
      id: "ka_category",
      type: "tag_chips",
      label: "Category",
      required: false,
      order: 1,
      config: {
        type: "tag_chips",
        placeholder: "Select or type a category...",
        allowCreate: true,
        maxTags: 1,
        colorScheme: "gray",
      },
    },
    {
      id: "ka_title",
      type: "heading",
      label: "Title",
      required: true,
      order: 2,
      config: {
        type: "heading",
        placeholder: "e.g. Top Regions for Alzheimer's Clinical Trials in 2025",
      },
    },
    {
      id: "ka_subtitle",
      type: "subheading",
      label: "Subtitle",
      required: false,
      order: 3,
      config: {
        type: "subheading",
        placeholder:
          "e.g. Patient population analysis across the United States",
      },
    },
    {
      id: "ka_description",
      type: "rich_text",
      label: "Description",
      required: true,
      order: 4,
      config: {
        type: "rich_text",
        placeholder: "Summarize the key insight or announcement...",
      },
    },
    {
      id: "ka_boxes",
      type: "data_boxes",
      label: "Data Boxes",
      required: false,
      order: 5,
      config: {
        type: "data_boxes",
        columns: 2,
        maxBoxes: 8,
        defaultFieldCount: 3,
        defaultFieldLabels: ["Population", "Growth", "Sites"],
      },
    },
    {
      id: "ka_takeaway",
      type: "callout",
      label: "Key Takeaway",
      required: false,
      order: 6,
      config: {
        type: "callout",
        calloutLabel: "Key Takeaway",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-100",
        labelColor: "text-blue-600",
        placeholder:
          "What should readers take away from this insight?",
      },
    },
  ],
};

export const SITE_PROFILE_TEMPLATE: PostTemplate = {
  template_uq_id: "sys_site_profile",
  name: "Site Profile",
  slug: "site_profile",
  description: "Showcase a research site's capabilities and track record",
  icon: "Building2",
  activeClass: "bg-teal-600 text-white border-teal-600",
  inactiveClass:
    "bg-white text-gray-600 border-gray-300 hover:border-teal-400 hover:text-teal-600",
  is_system: true,
  is_active: true,
  blocks: [
    {
      id: "sp_title",
      type: "heading",
      label: "Site Name / Headline",
      required: true,
      order: 1,
      config: {
        type: "heading",
        placeholder:
          "e.g. Seeking Oncology & Immunology Trial Partnerships",
      },
    },
    {
      id: "sp_description",
      type: "rich_text",
      label: "Description",
      required: true,
      order: 2,
      config: {
        type: "rich_text",
        placeholder:
          "Describe the site's experience, facilities, and what you're looking for...",
      },
    },
    {
      id: "sp_metrics",
      type: "metric_row",
      label: "Key Metrics",
      required: false,
      order: 3,
      config: {
        type: "metric_row",
        metrics: [
          {
            key: "enrollmentRate",
            label: "Avg. Enrollment Rate",
            placeholder: "e.g. 94%",
            valueColor: "text-blue-600",
          },
          {
            key: "patientRetention",
            label: "Patient Retention",
            placeholder: "e.g. 97%",
            valueColor: "text-blue-600",
          },
          {
            key: "trialsCompleted",
            label: "Trials Completed",
            placeholder: "e.g. 200+",
            valueColor: "text-blue-600",
          },
        ],
      },
    },
    {
      id: "sp_capabilities",
      type: "chip_group",
      label: "Key Capabilities",
      required: false,
      order: 4,
      config: {
        type: "chip_group",
        groupLabel: "Key Capabilities",
        icon: "Award",
        presetOptions: [
          "24/7 Patient Monitoring",
          "On-site Infusion Center",
          "Central Lab Integration",
          "EDC Experienced",
          "Diverse Patient Population",
          "Rapid IRB Approval",
        ],
        allowCreate: true,
      },
    },
    {
      id: "sp_therapeutic",
      type: "chip_group",
      label: "Therapeutic Focus",
      required: false,
      order: 5,
      config: {
        type: "chip_group",
        groupLabel: "Therapeutic Focus",
        icon: "Target",
        presetOptions: [
          "Oncology",
          "Immunology",
          "Hematology",
          "Rare Diseases",
          "Neurology",
          "Cardiology",
        ],
        allowCreate: true,
      },
    },
    {
      id: "sp_cta",
      type: "cta_button",
      label: "Call to Action",
      required: false,
      order: 6,
      config: {
        type: "cta_button",
        buttonLabel: "Connect with Site",
        variant: "primary",
        icon: "Users",
        actionType: "callback",
      },
    },
  ],
};

export const RESEARCH_PAPER_TEMPLATE: PostTemplate = {
  template_uq_id: "sys_research_paper",
  name: "Research Paper",
  slug: "research_paper",
  description: "Share a peer-reviewed publication or journal article",
  icon: "BookOpen",
  activeClass: "bg-gray-800 text-white border-gray-800",
  inactiveClass:
    "bg-white text-gray-600 border-gray-300 hover:border-gray-500 hover:text-gray-800",
  is_system: true,
  is_active: true,
  blocks: [
    {
      id: "rp_title",
      type: "heading",
      label: "Paper Title",
      required: true,
      order: 1,
      config: {
        type: "heading",
        placeholder:
          "e.g. Breakthrough in CAR-T Cell Therapy: Long-term Remission Rates",
      },
    },
    {
      id: "rp_authors",
      type: "author_line",
      label: "Authors & Date",
      required: false,
      order: 2,
      config: {
        type: "author_line",
        placeholder: "e.g. Dr. Sarah Chen, Dr. Michael Roberts et al.",
      },
    },
    {
      id: "rp_abstract",
      type: "rich_text",
      label: "Abstract / Summary",
      required: true,
      order: 3,
      config: {
        type: "rich_text",
        placeholder: "Summarize the key findings of the paper...",
      },
    },
    {
      id: "rp_topics",
      type: "tag_chips",
      label: "Topics",
      required: false,
      order: 4,
      config: {
        type: "tag_chips",
        placeholder: "Add topics...",
        allowCreate: true,
        colorScheme: "gray",
      },
    },
    {
      id: "rp_journal",
      type: "labeled_text",
      label: "Journal / Source",
      required: false,
      order: 5,
      config: {
        type: "labeled_text",
        fieldLabel: "Source",
        placeholder: "e.g. NEJM - Vol. 391, No. 24",
      },
    },
    {
      id: "rp_cta",
      type: "cta_button",
      label: "View Article",
      required: false,
      order: 6,
      config: {
        type: "cta_button",
        buttonLabel: "View Full Article",
        variant: "secondary",
        icon: "Link",
        actionType: "link",
      },
    },
  ],
};

export const SYSTEM_TEMPLATES: PostTemplate[] = [
  TRIAL_ANNOUNCEMENT_TEMPLATE,
  KITSA_ANNOUNCEMENT_TEMPLATE,
  SITE_PROFILE_TEMPLATE,
  RESEARCH_PAPER_TEMPLATE,
];
