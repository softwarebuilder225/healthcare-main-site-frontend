"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getTrialDetail, updateTrial } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import Spin from "@/components/ui/Spin";

// Mockup data
const regulatoryData = [
  {
    id: 1,
    document: "Regulatory Strategy Memo",
    description: "Pathway (505(b)(1)/(2)), regions, milestones",
    regulatory_stage: "Pre-IND",
    category: "Strategy",
    status: "",
    tags: [],
    notes: "AI-ready",
  },
  {
    id: 2,
    document: "Target Product Profile (TPP) (added because essential)",
    description: "Desired labeling, claims, endpoints",
    regulatory_stage: "Pre-IND",
    category: "Strategy",
    status: "",
    tags: [],
    notes: "Strong AI use case",
  },
  {
    id: 3,
    document: "Labeling Gap Assessment",
    description: "Evidence gaps vs. intended label",
    regulatory_stage: "Pre-IND",
    category: "Strategy",
    status: "",
    tags: [],
    notes: "AI-augmented",
  },
  {
    id: 4,
    document: "Protocol Synopsis",
    description: "Short-form trial concept",
    regulatory_stage: "Pre-IND → IND",
    category: "Protocol",
    status: "",
    tags: [],
    notes: "Comes before full protocol",
  },
  {
    id: 5,
    document: "Full Clinical Trial Protocol",
    description: "ICH E6-compliant detailed protocol",
    regulatory_stage: "IND",
    category: "Protocol",
    status: "in_progress",
    tags: [],
    notes: "Auto-expansion from synopsis",
  },
  {
    id: 6,
    document: "Eligibility Criteria Package",
    description: "Structured I/E + feasibility scoring",
    regulatory_stage: "Pre-IND/IND",
    category: "Feasibility",
    status: "",
    tags: [],
    notes: "High-value for Kitsa",
  },
  {
    id: 7,
    document: "Investigator’s Brochure (IB)",
    description: "Summary of clinical + nonclinical data",
    regulatory_stage: "IND",
    category: "Clinical/Nonclinical",
    status: "",
    tags: [],
    notes: "AI narrative generation",
  },
  {
    id: 8,
    document: "Informed Consent Form (ICF)",
    description: "Patient-facing ethics document",
    regulatory_stage: "IND/CTA",
    category: "Patient",
    status: "",
    tags: [],
    notes: "Multi-language support",
  },
  {
    id: 9,
    document: "Statistical Analysis Plan (SAP)",
    description: "Statistical methods, estimands",
    regulatory_stage: "IND → Prior to DBL",
    category: "Biometrics",
    status: "",
    tags: [],
    notes: "AI generates shells",
  },
  {
    id: 10,
    document: "Slide Deck for Pre-IND/Type B Meeting",
    description: "Executive summary + appendix",
    regulatory_stage: "Any",
    category: "Agency Meetings",
    status: "",
    tags: [],
    notes: "AI builds slide deck",
  },
  {
    id: 11,
    document: "Meeting Request Letter",
    description: "FDA/EU meeting request",
    regulatory_stage: "Any",
    category: "Meetings",
    status: "",
    tags: [],
    notes: "Simple AI generation",
  },
  {
    id: 12,
    document: "Briefing Package (Pre-IND / Type B/C)",
    description: "Full background + sponsor positions",
    regulatory_stage: "Any",
    category: "Agency",
    status: "",
    tags: [],
    notes: "Auto-compiles from protocol/IB",
  },
  {
    id: 13,
    document: "Minutes Reconciliation",
    description: "Align sponsor notes with FDA minutes",
    regulatory_stage: "Any",
    category: "Agency",
    status: "",
    tags: [],
    notes: "AI diff + reconciliation",
  },
  {
    id: 14,
    document: "Orphan Drug Designation (ODD)",
    description: "Evidence of rarity/medical plausibility",
    regulatory_stage: "Pre-IND",
    category: "Designation",
    status: "",
    tags: [],
    notes: "AI-ready",
  },
  {
    id: 15,
    document: "Fast Track Designation",
    description: "Serious condition rationale",
    regulatory_stage: "Phase 2",
    category: "Designation",
    status: "",
    tags: [],
    notes: "AI-ready",
  },
  {
    id: 16,
    document: "Breakthrough / RMAT / PRIME",
    description: "Substantial improvement package",
    regulatory_stage: "Phase 2 → Pre-NDA",
    category: "Designation",
    status: "",
    tags: [],
    notes: "Data-driven",
  },
  {
    id: 17,
    document: "Initial Pediatric Study Plan (iPSP)",
    description: "US pediatric strategy",
    regulatory_stage: "Pre-IND/EOP2",
    category: "Pediatrics",
    status: "",
    tags: [],
    notes: "AI-augmented",
  },
  {
    id: 18,
    document: "Paediatric Investigation Plan (PIP)",
    description: "EU pediatric plan",
    regulatory_stage: "Pre-IND/EOP2",
    category: "Pediatrics",
    status: "",
    tags: [],
    notes: "Structured protocol generation",
  },
  {
    id: 19,
    document: "IND Content Readiness Map",
    description: "Gap analysis of IND sections",
    regulatory_stage: "IND",
    category: "Submission Prep",
    status: "",
    tags: [],
    notes: "AI cross-referencing",
  },
  {
    id: 20,
    document: "CTA Package + IMPD",
    description: "Quality + Nonclinical + Clinical summary",
    regulatory_stage: "CTA",
    category: "Submission",
    status: "",
    tags: [],
    notes: "Auto-assembly",
  },
  {
    id: 21,
    document: "IND Amendments",
    description: "Protocol/IB updates + redlines",
    regulatory_stage: "IND",
    category: "Maintenance",
    status: "",
    tags: [],
    notes: "AI diff engine",
  },
  {
    id: 22,
    document: "IND Annual Report",
    description: "Cumulative safety/exposure",
    regulatory_stage: "IND",
    category: "Maintenance",
    status: "",
    tags: [],
    notes: "AI summarization",
  },
  {
    id: 23,
    document: "EOP1/EOP2 Meeting Package",
    description: "End-of-phase synthesis",
    regulatory_stage: "EOP1/EOP2",
    category: "Meetings",
    status: "",
    tags: [],
    notes: "Very strong AI use case",
  },
  {
    id: 24,
    document: "CSR – Clinical Study Report",
    description: "Full ICH E3 report",
    regulatory_stage: "Post-study → NDA",
    category: "Reporting",
    status: "in_progress",
    tags: [],
    notes: "AI auto-drafts from data",
  },
  {
    id: 25,
    document: "Clinical Overview (Module 2.5)",
    description: "Integrated benefit–risk",
    regulatory_stage: "NDA/BLA",
    category: "Module 2",
    status: "",
    tags: [],
    notes: "AI-ready",
  },
  {
    id: 26,
    document: "Clinical Summaries (Module 2.7)",
    description: "Efficacy/safety summaries",
    regulatory_stage: "NDA/BLA",
    category: "Module 2",
    status: "",
    tags: [],
    notes: "Auto from CSR",
  },
  {
    id: 27,
    document: "Nonclinical Overview (2.4)",
    description: "Integrated nonclinical rationale",
    regulatory_stage: "NDA",
    category: "Module 2",
    status: "",
    tags: [],
    notes: "AI-augmented",
  },
  {
    id: 28,
    document: "Nonclinical Summaries (2.6)",
    description: "Pharmacology/toxicology",
    regulatory_stage: "NDA",
    category: "Module 2",
    status: "",
    tags: [],
    notes: "AI extraction",
  },
  {
    id: 29,
    document: "Quality Overall Summary (QOS)",
    description: "Executive summary of Module 3",
    regulatory_stage: "NDA",
    category: "CMC",
    status: "",
    tags: [],
    notes: "Structured content",
  },
  {
    id: 30,
    document: "USPI / SmPC / Labeling Pack",
    description: "Annotated label + sources",
    regulatory_stage: "NDA",
    category: "Labeling",
    status: "",
    tags: [],
    notes: "AI comparative labeling",
  },
  {
    id: 31,
    document: "Advisory Committee Briefing Book",
    description: "Narrative + anticipated questions",
    regulatory_stage: "NDA",
    category: "Advisory",
    status: "",
    tags: [],
    notes: "AI evidence synthesis",
  },
];

export default function MyTrialDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);

  const [loading, setLoading] = useState(false);


  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTrialDetail()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: trialDetails?.trial_id ?? String(trialId), to: `/my-trials/${trialId}/dashboard` },
    {
      title: "CSR – Clinical Study Report",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
                ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id
          }
          subheading={"CSR – Clinical Study Report"}
        />

        <div className="min-h-[200px] flex items-center justify-center">
          {loading ? (
            <Spin size="medium" color="#1677ff" />
          ) : (
            <span>Main Content will be here</span>
          )}
        </div>
      </MainCard>
    </div>
  );
}
