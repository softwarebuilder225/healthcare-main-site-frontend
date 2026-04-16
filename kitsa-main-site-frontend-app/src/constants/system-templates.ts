import type { PostTemplate } from "@/types/post-template";

// System templates serve as defaults until the backend provides templates via API.

export const TRIAL_ANNOUNCEMENT_TEMPLATE: PostTemplate = {
  template_uq_id: "sys_trial_announcement",
  name: "Trial Announcement",
  slug: "trial_announcement",
  description: "Announce a clinical trial with key study details",
  icon: "FlaskConical",
  is_system: true,
  is_public: true,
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
          { label: "North America" },
          { label: "Western Europe" },
          { label: "Asia Pacific" },
          { label: "Latin America" },
          { label: "Middle East & Africa" },
        ],
        allowCreate: true,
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
  is_system: true,
  is_public: true,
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
        defaultFieldLabels: [
          { label: "Population", icon: "Users", color: "blue" },
          { label: "Growth", icon: "TrendingUp", color: "green" },
          { label: "Sites", icon: "Building2", color: "orange" },
        ],
        boxIcon: "BarChart2",
        boxIconColor: "blue",
        bgColor: "blue",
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
  is_system: true,
  is_public: true,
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
          { label: "24/7 Patient Monitoring" },
          { label: "On-site Infusion Center" },
          { label: "Central Lab Integration" },
          { label: "EDC Experienced" },
          { label: "Diverse Patient Population" },
          { label: "Rapid IRB Approval" },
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
          { label: "Oncology" },
          { label: "Immunology" },
          { label: "Hematology" },
          { label: "Rare Diseases" },
          { label: "Neurology" },
          { label: "Cardiology" },
        ],
        allowCreate: true,
      },
    },
    {
      id: "sp_cta",
      type: "cta_button",
      label: "Connect with Site",
      required: false,
      order: 6,
      config: {
        type: "cta_button",
        buttonLabel: "Connect with Site",
        variant: "secondary",
        icon: "Link",
        actionType: "link",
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
  is_system: true,
  is_public: true,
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

/**
 * For system templates, merge live frontend block configs over the given
 * template (which may come from the DB / a frozen snapshot). This ensures
 * that updates to block configs (e.g. defaultFieldLabels icons/colors) are
 * always reflected without requiring a backend re-seed or post re-creation.
 */
export function mergeSystemTemplateConfigs(template: PostTemplate): PostTemplate {
  if (!template?.template_uq_id) return template;
  const live = SYSTEM_TEMPLATES.find(
    (t) => t.template_uq_id === template.template_uq_id
  );
  if (!live) return template;

  const liveBlockMap = Object.fromEntries(live.blocks.map((b) => [b.id, b]));
  return {
    ...template,
    blocks: template.blocks.map((block) => {
      const liveBlock = liveBlockMap[block.id];
      if (!liveBlock) return block;
      return { ...block, config: { ...block.config, ...liveBlock.config } };
    }),
  };
}
