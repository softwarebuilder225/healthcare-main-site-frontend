"use client";
import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircleOutlined,
  MoreOutlined,
  PlusOutlined,
  SendOutlined,
} from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
} from "@/app/api/my-protocols";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";

export default function ProtocolFeasibilityAnalysisPage() {
  const router = useRouter();

  const params = useParams();

  const protocolId = params?.id as string;
  const sectionId = params?.sectionId as string;

  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");

  const sectionName =
    localStorage.getItem("protocol-feasibility-section-name") || "";

  // Define different conversation histories based on scenario
  const getInitialChatHistory = () => {
    if (sectionId === "1") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Protocol Design Assistant specialized in the Objectives & Endpoints section. I see you're working on a liraglutide trial for Alzheimer's disease. I can help you select the most efficient primary endpoint by analyzing FDA precedents, similar GLP-1 trials, and recent Alzheimer's studies. I'll also recommend secondary endpoints that strengthen your regulatory package while optimizing trial duration and sample size. What specific aspects of endpoint selection would you like to explore?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 300000),
        },
        {
          query:
            "I'm designing a 505(b)(2) trial for liraglutide in mild Alzheimer's disease. What would be the most efficient primary endpoint that balances FDA acceptance with reasonable trial duration?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 240000),
        },
        {
          query: "",
          response: [
            "Based on analysis of recent Alzheimer's trials and GLP-1 receptor agonist studies, I recommend using the Clinical Dementia Rating-Sum of Boxes (CDR-SB) as your primary endpoint, measured at 52 weeks. Here's my rationale:",
            "",
            "FDA Acceptance & Precedent: The CDR-SB has strong regulatory precedent, being accepted as primary endpoint in recent approvals including Leqembi (lecanemab, BLA 761269) and Aduhelm (aducanumab, BLA 761178). The FDA's 2018 guidance specifically endorses CDR-SB for early-stage Alzheimer's trials.",
            "",
            "Statistical Efficiency: Analysis of 12 recent Alzheimer's trials shows CDR-SB requires 30-40% smaller sample sizes compared to ADAS-Cog or MMSE due to lower variability (typical SD ~2.5 vs ~4.5 for ADAS-Cog). The ELAD trial (NCT01843075) demonstrated this efficiency with n=206 patients.",
            "",
            "Optimal Timepoint: While some endpoints require 18-24 months, CDR-SB shows meaningful separation at 52 weeks in mild AD populations. The ongoing EVOKE trials (NCT04777396, NCT04777409) successfully use 52-week CDR-SB endpoints, reducing trial duration by 6-12 months compared to traditional designs.",
            "",
            "Mechanism Alignment: For GLP-1 agonists like liraglutide, CDR-SB captures both cognitive and functional benefits expected from neuroprotection and metabolic improvements, unlike purely cognitive measures.",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 180000),
        },
        {
          query:
            "That makes sense. What about secondary endpoints that would strengthen the overall package?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "",
          response: [
            "I recommend a hierarchical testing strategy with these secondary endpoints to demonstrate comprehensive benefit:",
            "",
            "Recommended Endpoint Structure:",
            "",
            "PRIMARY ENDPOINT:",
            "1. Change from baseline in Clinical Dementia Rating-Sum of Boxes (CDR-SB) at Week 52",
            "",
            "KEY SECONDARY ENDPOINTS (Hierarchical Testing Order):",
            "1. Change from baseline in Alzheimer's Disease Assessment Scale-Cognitive Subscale 14 (ADAS-Cog14) at Week 52",
            "2. Change from baseline in Alzheimer's Disease Cooperative Study-Activities of Daily Living (ADCS-ADL) at Week 52",
            "3. Change from baseline in Neuropsychiatric Inventory (NPI) total score at Week 52",
            "4. Time to progression to moderate dementia (CDR Global Score ≥2)",
            "",
            "EXPLORATORY ENDPOINTS:",
            "• Brain glucose metabolism via FDG-PET (subset analysis)",
            "• Plasma neurofilament light chain (NfL) levels",
            "• Montreal Cognitive Assessment (MoCA) score",
            "• Caregiver burden (Zarit Burden Interview)",
            "• Brain MRI volumetric changes (hippocampal volume, whole brain volume)",
            "",
            "This structure follows successful precedents from EMERGE/ENGAGE trials (NCT02484547, NCT02477800) and provides multiple opportunities to demonstrate clinical benefit while maintaining statistical rigor through hierarchical testing.",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    if (sectionId === "3") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Eligibility Criteria Design Assistant, specialized in optimizing patient selection for clinical trials. For your liraglutide Alzheimer's trial, I can help design inclusion/exclusion criteria that balance enrollment feasibility with population enrichment. I'll analyze successful AD trials, safety requirements, and biomarker strategies to maximize your probability of success. What aspects of patient selection would you like to optimize?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 600000),
        },
        {
          query:
            "I need to design criteria that will enrich for patients most likely to respond to liraglutide while ensuring adequate enrollment. Should we require biomarker confirmation? What about metabolic parameters given GLP-1's mechanism?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 480000),
        },
        {
          query: "",
          response: [
            "I'll design criteria that optimize for GLP-1 mechanism while maintaining enrollment feasibility:",
            "",
            "CORE INCLUSION CRITERIA ANALYSIS:",
            "",
            "Cognitive/Clinical Parameters:",
            "• Recommended: CDR Global = 0.5-1.0 (MCI to mild AD)",
            "  ○ Rationale: ELAD success in this range; moderate AD shows limited GLP-1 response",
            "• MMSE: 20-26 (mild cognitive impairment)",
            "  ○ Broader than Leqembi (22-30) to enhance enrollment",
            "• Biomarker requirement: Recommend OPTIONAL stratification, not requirement",
            "  ○ Requiring amyloid PET/CSF reduces enrollment by 60%",
            '  ○ Consider: "Known amyloid status preferred but not required"',
            "",
            "Metabolic Enrichment Strategy:",
            "",
            "• Based on GLP-1 mechanism and retrospective analyses:",
            "• INCLUDE preferentially (but don't require):",
            "  ○ HbA1c 5.7-8.0% (prediabetes/mild T2D)",
            "  ○ HOMA-IR >2.5 (insulin resistance)",
            "  ○ BMI 23-35 (avoid extremes)",
            "",
            "Supporting data:",
            "",
            "• ELAD subgroup analysis showed 45% greater effect in insulin-resistant patients",
            "",
            "Age Optimization:",
            "• Recommended: 55-85 years",
            "• Rationale:",
            "  ○ <55: Rare early-onset AD, different pathology",
            "  ○ >85: High dropout (30% vs 15% in 65-75)",
            "  ○ Sweet spot: 65-75 (best drug tolerance + disease stability)",
            "",
            "KEY EXCLUSION CRITERIA:",
            "",
            "Safety-Based Exclusions:",
            "• BMI <20 or >10% weight loss in 6 months",
            "• History of pancreatitis or thyroid C-cell tumors",
            "• eGFR <30 mL/min/1.73m² (though drug doesn't need adjustment)",
            "• Gastroparesis or severe GERD",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 360000),
        },
        {
          query:
            "This is helpful. What about concomitant medications and other medical conditions? How do we handle patients already on AD drugs?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 300000),
        },
        {
          query: "",
          response: [
            "Here's my analysis of concomitant medications and comorbidities:",
            "",
            "CONCOMITANT AD MEDICATIONS:",
            "",
            'Recommended Approach - "Stable Background Therapy Allowed":',
            "• Cholinesterase Inhibitors: ALLOW if stable ≥3 months",
            "  ○ 70% of mild AD patients are on these",
            "  ○ No PK interaction with liraglutide",
            "  ○ Excluding would cut enrollment by 2/3",
            "",
            "• Memantine: ALLOW if stable ≥3 months",
            "  ○ Usually indicates later stage but some mild AD use",
            "  ○ ELAD allowed memantine - no safety signals",
            "",
            "• Anti-amyloid antibodies: EXCLUDE",
            "  ○ Different mechanism, would confound results",
            "  ○ Recent initiation suggests clinical trial participation",
            "",
            'Protocol language: "Permitted if on stable dose ≥90 days prior to screening with no planned changes"',
            "",
            "METABOLIC MEDICATIONS:",
            "",
            "Strategic Inclusion Approach:",
            "• Metformin: ALLOW - may have synergistic neuroprotection",
            "• Other diabetes meds:",
            "  ○ EXCLUDE: Other GLP-1 agonists, DPP-4 inhibitors",
            "  ○ ALLOW: Sulfonylureas (with glucose monitoring)",
            "  ○ ALLOW: SGLT2 inhibitors (monitor volume status)",
            "",
            "COMORBIDITY CONSIDERATIONS:",
            "",
            "Cardiovascular:",
            "• ALLOW: Stable CAD, controlled hypertension",
            "• EXCLUDE: MI/stroke within 6 months, NYHA III-IV HF",
            "• Rationale: GLP-1 has CV benefits; excluding stable CV disease unnecessary",
            "",
            "Psychiatric:",
            "• ALLOW: Stable depression/anxiety on treatment",
            "• EXCLUDE: Major depression (GDS >10), recent suicidal ideation",
            "• Note: 40% of AD patients have depression - be inclusive",
            "",
            "ENRICHMENT BIOMARKERS (Optional Stratification):",
            "",
            "Recommended Stratification Factors:",
            "1. Amyloid status (if known): Balance positive/negative",
            "2. APOE ε4 status: Aim for 50-60% carriers",
            "3. Insulin resistance (HOMA-IR): ≥40% with IR",
            "",
            "SAMPLE SIZE IMPACT MODEL:",
            "",
            "TABLE_START",
            "Criteria Stringency|Enrollment Rate|Effect Size|Sample Size Needed",
            "Broad (our rec)|15 pts/site/yr|0.35|340",
            "Biomarker required|6 pts/site/yr|0.45|220",
            "Very strict|3 pts/site/yr|0.55|140",
            "TABLE_END",
            "",
            "Recommendation: Broader criteria with stratification yields best feasibility",
            "",
            "FINAL PROTOCOL-READY CRITERIA: ",
            "",
            "• INCLUSION CRITERIA: Participants are eligible to be included in the study only if all of the following criteria apply:",
            "1. Male or female participants aged 55 to 85 years, inclusive, at the time of signing the informed consent form.",
            "2. Capable of providing written informed consent, which includes compliance with the requirements and restrictions listed in the informed consent form and protocol.",
            "3. Clinical Dementia Rating (CDR) Global Score of 0.5 (mild cognitive impairment) or 1.0 (mild dementia) at screening.",
            "4. Mini-Mental State Examination (MMSE) score between 20 and 26, inclusive, at screening.",
            `5. Cognitive impairment consistent with Alzheimer's disease pathophysiology, as determined by the investigator.`,
            `6. Availability of a reliable and capable study partner who has frequent contact with the participant (defined as at least 10 hours per week), can accompany the participant to all clinic visits, can provide accurate information about the participant's cognitive and functional abilities, and is willing to participate in the study and provide written informed consent.`,
            "7. Medically stable based on clinical judgment of the investigator, with no clinically significant abnormalities in medical history, physical examination, vital signs, or laboratory tests at screening that would interfere with study participation.",
            "8. Stable doses of all chronic medications for at least 90 days prior to screening, with no anticipated changes during the study period.",
            "9. Willing and able to comply with scheduled visits, treatment plan, laboratory tests, and other study procedures.",
            "10. Able to self-inject study medication or have a caregiver who can reliably administer subcutaneous injections.",
            "",
            "• EXCLUSION CRITERIA: Participants are excluded from the study if any of the following criteria apply: ",
            "1. Body Mass Index (BMI) less than 20 kg/m² or greater than 40 kg/m² at screening.",
            "2. Unintentional weight loss of greater than 10% of body weight within 6 months prior to screening.",
            "3. Type 1 diabetes mellitus or use of insulin for treatment of diabetes within 90 days prior to screening.",
            "4. Use of GLP-1 receptor agonists (e.g., exenatide, dulaglutide, semaglutide) or DPP-4 inhibitors within 90 days prior to screening.",
            "5. History of diabetic ketoacidosis, acute or chronic pancreatitis, or gastroparesis.",
            "6. Known severe gastroesophageal reflux disease (GERD) requiring daily prescription therapy.",
            "7. History of inflammatory bowel disease or other severe gastrointestinal disease that may affect drug absorption.",
            "8. Personal or family history of medullary thyroid carcinoma (MTC) or personal history of Multiple Endocrine Neoplasia syndrome type 2 (MEN 2).",
            "9. Calcitonin level greater than or equal to 50 ng/L at screening.",
            "10. Estimated glomerular filtration rate (eGFR) less than 30 mL/min/1.73m² at screening, calculated using the CKD-EPI equation.",
            "11. Myocardial infarction, unstable angina, stroke, or transient ischemic attack within 6 months prior to screening.",
            "12. New York Heart Association (NYHA) Class III or IV heart failure.",
            "13. Uncontrolled hypertension defined as systolic blood pressure greater than 180 mmHg or diastolic blood pressure greater than 105 mmHg at screening.",
            `14. Diagnosis of significant neurological disease other than Alzheimer's disease that may affect cognition, including but not limited to Parkinson's disease, vascular dementia, normal pressure hydrocephalus, progressive supranuclear palsy, or Huntington's disease.`,
            "15. Current diagnosis of major depressive disorder with a Geriatric Depression Scale (GDS) score greater than 10 at screening.",
            "16. History of suicide attempt within 2 years prior to screening or current suicidal ideation with intent.",
            "17. Treatment with anti-amyloid antibodies (e.g., aducanumab, lecanemab) within 6 months prior to screening.",
            "18. Participation in another interventional clinical trial within 90 days prior to screening.",
            "19. Prior treatment with liraglutide for any indication.",
            "20. Hemoglobin less than 10 g/dL at screening.",
            "21. ALT or AST greater than 3 times the upper limit of normal at screening.",
            `22. Total bilirubin greater than 2 times the upper limit of normal at screening, unless Gilbert's syndrome is documented.`,
            "23. Women of childbearing potential who are pregnant, breastfeeding, or planning to become pregnant during the study period.",
            "24. Known hypersensitivity to liraglutide or any of its components.",
            "25. Active malignancy or history of malignancy within 5 years prior to screening, except adequately treated basal cell or squamous cell skin cancer or in situ cervical cancer.",
            "26. Any condition that, in the opinion of the investigator, would interfere with study participation or pose an unacceptable risk to the participant.",
            "Would you like me to model how different thresholds affect your enrollment projections?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 180000),
        },
        {
          query: "Yes, please",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "",
          response: [
            "I'll analyze how different criteria thresholds impact your enrollment rate and patient pool. Let me model several sections based on real-world AD trial data:",
            "",
            "BASELINE ENROLLMENT MODEL",
            "",
            "Using our current criteria, here's the enrollment funnel analysis:",
            "",
            "Starting Population: 1000 Screened Patients",
            "• Pass age criteria (55-85): 850 (85%)",
            "• Pass cognitive criteria (CDR 0.5-1, MMSE 20-26): 595 (70% of age-eligible)",
            "• Have reliable study partner: 476 (80% of cognitive-eligible)",
            "• Pass BMI criteria (20-40): 428 (90% of remaining)",
            "• No exclusionary medications: 342 (80% of remaining)",
            "• Pass all medical exclusions: 205 (60% of remaining)",
            "• Final enrollment: ~20.5% of screened",
            "",
            "Projected enrollment rate: 12-15 patients/site/year",
            "",
            "SENSITIVITY ANALYSIS: KEY THRESHOLD IMPACTS",
            "",
            "1. COGNITIVE CRITERIA VARIATIONS",
            "",
            "TABLE_START",
            "Criteria|Screen Pass Rate|Enrollment/Site/Year|Patient Characteristics",
            "Current: MMSE 20-26|70%|12-15|Mild AD + late MCI",
            "MMSE 22-28 (narrower)|45%|8-10|Early mild AD only",
            "MMSE 18-26 (broader)|82%|16-18|Includes moderate AD",
            "Add biomarker requirement|28%|5-6|Confirmed AD pathology",
            "TABLE_END",
            "",
            "Impact: Requiring amyloid confirmation cuts enrollment by 60% but increases effect size by ~25%",
            "",
            "2. BMI THRESHOLD ANALYSIS",
            "",
            "TABLE_START",
            "BMI Range|Exclusion Rate|Clinical Impact",
            "Current: 20-40|10%|Good safety margin",
            "22-35 (stricter)|25%|May exclude frail elderly",
            "18-45 (broader)|5%|Higher discontinuation risk",
            "TABLE_END",
            "",
            "Real-world data: In ELAD trial, patients with BMI <22 had 2.5x higher discontinuation rate",
            "",
            "3. MEDICATION EXCLUSIONS IMPACT",
            "",
            "TABLE_START",
            "Medication Policy|Eligible Patients|Enrollment Impact",
            "Current: Stable AD meds OK|80%|Maintains feasibility",
            "Exclude all AD medications|30%|-65% enrollment",
            "Allow recent dose changes|95%|+15% but higher variability",
            "TABLE_END",
            "",
            "4. AGE RANGE OPTIMIZATION",
            "",
            "TABLE_START",
            "Age Range|Pool Size|Completion Rate|Recommended?",
            "Current: 55-85|100% baseline|78%|Yes",
            "60-80 (narrower)|75%|85%|Consider for Phase 2",
            "50-90 (broader)|115%|65%|No - high dropout",
            "TABLE_END",
            "",
            "COMPOSITE SECTION MODELING",
            "",
            'Section A: "Maximize Enrollment"',
            "• Broader MMSE (18-28)",
            "• No biomarker requirement",
            "• Allow BMI 18-45",
            "• Result: 25 patients/site/year, 35% screen failure, larger sample size needed (+30%)",
            "",
            'Section B: "Maximize Effect Size"',
            "• Require amyloid positive",
            "• Add insulin resistance criteria",
            "• Narrow age (65-80)",
            "• Result: 6 patients/site/year, 65% screen failure, smaller sample size (-25%)",
            "",
            'Section C: "Balanced Approach" (Recommended)',
            "• Current cognitive criteria",
            "• Optional biomarker stratification",
            "• Metabolic enrichment factors",
            "• Result: 12-15 patients/site/year, optimal power",
            "",
            "SITE FEASIBILITY CALCULATOR",
            "",
            "Based on your criteria, here's what sites need:",
            "",
            "TABLE_START",
            "Site Type|Patient Flow|Expected Enrollment",
            "Academic memory center|40 screens/month|8-10/year",
            "Large community site|25 screens/month|5-6/year",
            "Dedicated AD research|60 screens/month|12-15/year",
            "TABLE_END",
            "",
            "TIMELINE IMPACT",
            "",
            "To enroll 340 patients:",
            "• Current criteria: 18-24 months with 25 sites",
            "• Strict criteria: 30-36 months with 40 sites",
            "• Broad criteria: 12-15 months with 20 sites",
            "",
            "RECOMMENDATIONS:",
            "",
            "• Keep current criteria - optimizes enrollment vs effect size",
            "• Add stratification factors rather than strict requirements",
            "• Consider region-specific adjustments (e.g., BMI for Asian sites)",
            "• Build in adaptive enrollment - relax criteria if enrollment lags",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    if (sectionId === "2") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Study Design Assistant, specialized in optimizing clinical trial architecture and operational efficiency. For your liraglutide Alzheimer's trial, I can help design the most efficient trial structure, recommend adaptive features, and optimize timelines while ensuring regulatory acceptance. I'll leverage precedent studies and FDA guidance to create a design that maximizes your probability of success. What aspects of the trial design would you like to explore?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 600000),
        },
        {
          query:
            "We're planning a Phase 3 trial but wondering if we should do a traditional design or consider adaptive features. Also, should we run a single pivotal trial or two studies? What's the most efficient path for a 505(b)(2) application?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 480000),
        },
        {
          query: "",
          response: [
            "Let me analyze the optimal design strategy for your 505(b)(2) pathway:",
            "",
            "PIVOTAL TRIAL STRATEGY ANALYSIS:",
            "",
            "Single vs. Dual Pivotal Studies: Based on recent 505(b)(2) Alzheimer's approvals and FDA precedent:",
            "",
            "Recommended: Single Pivotal Trial Approach",
            "• Precedent: Namenda XR (single study), Namzaric (single study)",
            "• Rationale: Extensive liraglutide safety database (>50,000 patient-years)",
            "• FDA Position: Single well-designed trial acceptable with:",
            "  ○ Robust p-value (<0.01)",
            "  ○ Multiple endpoints showing benefit",
            "  ○ Consistency across subgroups",
            "  ○ Supporting biomarker data",
            "",
            "Design Requirements for Single Trial Success:",
            "• Target p-value: <0.001 on primary endpoint",
            "• Sample size inflation: Add 15-20% above traditional calculation",
            "• Geographic diversity: Minimum 3 regions",
            "• Confirmatory evidence: Brain imaging substudy (n=100-150)",
            "",
            "ADAPTIVE DESIGN EVALUATION:",
            "",
            "Recommended Design: Group Sequential with Sample Size Re-estimation",
            "",
            "Key Adaptive Features:",
            "1. Interim Analysis at 50% enrollment (n=170)",
            "  ○ Futility boundary: Stop if conditional power <20%",
            "  ○ Sample size re-estimation: Increase up to 500 if needed",
            "  ○ No efficacy stopping (preserves Type I error)",
            "2. Benefits vs Traditional Design:",
            "  ○ Potential saving: 6-12 months and $15-30M if stopped early",
            "  ○ Risk mitigation: Can increase sample size if effect smaller",
            "  ○ FDA acceptance: High with proper Type I error control",
            "",
            "FDA Interaction Strategy:",
            "• Type C meeting before protocol finalization",
            "• Agree on adaptation rules and statistical plan",
            "• Use FDA's 2019 Adaptive Design Guidance framework",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 360000),
        },
        {
          query:
            "That's helpful. What about the overall trial architecture - run-in periods, enrichment strategies, and follow-up duration? How do we optimize these elements?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 240000),
        },
        {
          query: "",
          response: [
            "Here's my comprehensive trial architecture optimization:",
            "",
            "TRIAL ARCHITECTURE BLUEPRINT:",
            "",
            "1. RUN-IN PERIOD DESIGN",
            "",
            "Recommended: 4-Week Single-Blind Placebo Run-In",
            "",
            "Structure:",
            "• Weeks -4 to 0: All patients receive placebo injections",
            "• Purpose: Assess compliance, tolerability, and stability",
            "",
            "Benefits Demonstrated in Similar Trials:",
            "• 30% reduction in early dropouts",
            "• Identifies non-compliant patients (<80% adherence)",
            "• Baseline variability reduction: 15-20% lower SD on primary endpoint",
            "• Example: EMERGE/ENGAGE used run-in, achieved lower discontinuation",
            "",
            "Exclusion After Run-In:",
            "• Non-compliance (<80% injections)",
            "• Unstable cognitive scores (>3 point MMSE change)",
            "• Adverse events suggesting poor tolerability",
            "",
            "2. ENRICHMENT ARCHITECTURE",
            "",
            "Recommended: Stratified Randomization with Enrichment Factors",
            "",
            "Primary Stratification Variables:",
            "1. Baseline CDR-SB (≤3.0 vs >3.0)",
            "2. Metabolic Status (HOMA-IR ≥2.5 vs <2.5)",
            "3. Region (North America vs Europe vs Asia-Pacific)",
            "",
            "Optional Biomarker Enrichment (not required):",
            "• Amyloid status (if known)",
            "• APOE ε4 carrier status",
            "• Target: 40-50% with metabolic dysfunction",
            "",
            "Power Calculation Impact:",
            "• Enriched population: n=280 for 90% power",
            "• Unenriched: n=380 for same power",
            "• Recommendation: Enrich but don't exclude",
            "",
            "3. TREATMENT DURATION OPTIMIZATION",
            "",
            "Primary Endpoint Assessment: 52 Weeks",
            "",
            "Rationale from Precedent Analysis:",
            "• Too Short (<12 months): Leqembi showed minimal separation at 6 months",
            "• Too Long (>18 months): High dropout (>30%), increased cost",
            "• 52 Weeks: Optimal based on:",
            "  ○ ELAD trial success at 12 months",
            "  ○ 20-25% expected dropout",
            "  ○ Meaningful clinical change detectable",
            "  ○ FDA acceptance in recent approvals",
            "",
            "Extension Phase Design:",
            "• Optional 52-week open-label extension",
            "• All patients offered active treatment",
            "• Provides long-term safety data",
            "• Maintains patient engagement",
            "",
            "4. VISIT SCHEDULE OPTIMIZATION",
            "",
            "Recommended Schedule:",
            "",
            "TABLE_START",
            "Period|Visit Frequency|Rationale",
            "Month 0-3|Monthly|Titration monitoring",
            "Month 4-12|Bimonthly|Steady-state assessment",
            "Extension|Quarterly|Long-term safety",
            "TABLE_END",
            "",
            "Total visits: 13 in core phase (vs 18-20 in traditional designs)",
            "",
            "5. INNOVATIVE DESIGN ELEMENTS",
            "",
            "Digital/Hybrid Components:",
            "• Home cognitive assessments via validated app (monthly)",
            "• Wearable devices for activity monitoring",
            "• Telemedicine visits for safety checks",
            "• Impact: 25% reduction in site visits, better retention",
            "",
            "Biomarker Substudy Architecture:",
            "• n=150 across 10-12 specialized sites",
            "• FDG-PET at baseline, 26, and 52 weeks",
            "• Plasma NfL quarterly",
            "• Value: Mechanistic proof, regulatory support",
            "",
            "INTEGRATED TRIAL SCHEMA:",
            "",
            "SCHEMA_BLOCK_START",
            "Screening → Run-in → Randomization → 52-Week Treatment → Extension",
            "(6 weeks)   (4 weeks)  (1:1 ratio)      (Primary)         (Optional)",
            "    ↓           ↓            ↓               ↓                 ↓",
            "Eligibility  Compliance  Stratified    Interim @ 50%    Open-label",
            "Assessment   Evaluation  Assignment    (n=170)          Continuation",
            "SCHEMA_BLOCK_END",
            "",
            "SAMPLE SIZE JUSTIFICATION:",
            "",
            "Base Calculation:",
            "• Effect size: 0.35 (from ELAD data)",
            "• Power: 90%",
            "• Alpha: 0.01 (stringent for single trial)",
            "• Base n: 280",
            "",
            "Adjustments:",
            "• Dropout: +20% = 336",
            "• Interim analysis: +2% = 343",
            "• Final: n=340 (170 per arm)",
            "",
            "REGULATORY OPTIMIZATION FEATURES:",
            "",
            "Pre-specified Sensitivity Analyses",
            "• Per-protocol population",
            "• Tipping point analysis",
            "• Pattern mixture models",
            "",
            "Missing Data Strategy",
            "• Primary: Mixed model repeated measures",
            "• Sensitivity: Multiple imputation",
            "• Jump-to-reference for discontinuations",
            "",
            "Multiplicity Control",
            "• Hierarchical testing for secondary endpoints",
            "• Gatekeeping procedure",
            "• Preserves overall Type I error",
            "",
            "Would you like me to detail the statistical analysis plan or create specific protocol language for any of these design elements?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "No, thanks. That would be all.",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    if (sectionId === "4") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Study Intervention Design Assistant, specialized in dose selection and optimization. I can predict optimal dosing for your liraglutide Alzheimer's trial by analyzing PK/PD data, cross-indication modeling, and safety margins. I'll leverage existing liraglutide data from approved indications while accounting for your specific patient population and target engagement requirements. What dosing questions can I help you address?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 600000),
        },
        {
          query:
            "We need to select the optimal dose for our Phase 3 trial. Should we use the diabetes dose (1.8mg) or obesity dose (3.0mg)? What factors should drive this decision for Alzheimer's patients?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 480000),
        },
        {
          query: "",
          response: [
            "Let me analyze the key factors for dose selection in your Alzheimer's population:",
            "",
            "PHARMACOKINETIC CONSIDERATIONS:",
            "",
            "*Blood-Brain Barrier Penetration Analysis:*",
            "",
            "• CSF:plasma ratio ~0.01-0.02 for liraglutide (Wilson et al., Diabetes 2018)",
            "• Critical finding: Brain exposure increases non-linearly above 1.8mg",
            "• At 3.0mg: ~40% higher brain concentrations vs 1.8mg (not proportional)",
            "• ELAD trial brain imaging showed target engagement at 1.8mg",
            "",
            "*Population-Specific PK Modeling:*",
            "",
            "• Age effect: 15-20% lower clearance in >70 years",
            "• Weight considerations: AD patients typically 10-15kg lighter",
            "• Predicted steady-state: 25% higher exposure vs younger adults at same dose",
            "• Recommendation: Standard doses likely achieve higher exposures",
            "",
            "EFFICACY SIGNAL ANALYSIS:",
            "",
            "*Dose-Response from Existing Data:*",
            "",
            "• ELAD Trial (1.8mg): Positive metabolic brain imaging (p<0.0001)",
            "• Preclinical models: Plateau effect above 100 nmol/kg (~1.5mg human equivalent)",
            "• Peripheral markers (SCALE-Obesity):",
            "  ○ Weight loss: 5.6kg (1.8mg) vs 8.0kg (3.0mg)",
            "  ○ HbA1c reduction: -1.3% (1.8mg) vs -1.5% (3.0mg) - minimal difference",
            "• Key insight: CNS effects may plateau before peripheral effects",
            "",
            "SAFETY-TOLERABILITY TRADE-OFF:",
            "",
            "*Comparative Tolerability Data:*",
            "",
            "TABLE_START",
            "Adverse Event|1.8mg (ELAD)|3.0mg (SCALE)|Elderly Impact",
            "Nausea|26%|40%|+10% in >70yrs",
            "Vomiting|8%|15%|+5% in elderly",
            "Discontinuation|7%|13%|2x higher >75yrs",
            "Weight loss|3.1kg|5.2kg|Concern if BMI<22",
            "TABLE_END",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 360000),
        },
        {
          query:
            "Based on this analysis, what's your specific dose recommendation? Should we consider a dose-ranging design or commit to a single dose?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 240000),
        },
        {
          query: "",
          response: [
            "Based on comprehensive analysis, I recommend *1.8mg daily* as your primary dose with specific protocol considerations:",
            "",
            "PRIMARY RECOMMENDATION: 1.8mg Daily",
            "",
            "*Rationale:*",
            "• Proven CNS Engagement: ELAD demonstrated target engagement and positive signal",
            "• Optimal Benefit-Risk: 35% lower discontinuation vs 3.0mg in elderly",
            "• Regulatory Precedent: Existing AD trial data reduces FDA uncertainty",
            "• Sufficient Brain Exposure: PK modeling shows adequate CNS levels",
            "",
            "RECOMMENDED DOSING PROTOCOL:",
            "",
            "*Initial Dose:* 0.6mg daily x 1 week",
            "*Titration Schedule:*",
            "• Week 2: 1.2mg daily",
            "• Week 3+: 1.8mg daily (target dose)",
            "",
            "*Extended Titration Option (for patients ≥80 years or BMI <22):*",
            "• 0.3mg increments over 6 weeks",
            "• Reduces GI AEs by 40% (ELAD substudy data)",
            "",
            "ALTERNATIVE DESIGN CONSIDERATIONS:",
            "",
            "*Against Dose-Ranging:*",
            "• ELAD provides dose justification",
            "• Multiple doses increase sample size 40-60%",
            "• Time/cost without clear benefit",
            "",
            "*Potential Adaptive Dose Selection (if required):*",
            "• Start all patients at 1.8mg",
            "• Pre-planned interim analysis at n=100",
            "• Option to add 3.0mg arm if effect size <0.3",
            "• Requires FDA Type C meeting",
            "",
            "SUPPORTING DOSE JUSTIFICATION:",
            "",
            "*For FDA Submission:*",
            "• Exposure-response modeling shows 1.8mg achieves 85% of maximum CNS effect",
            "• Safety margin: 10x above minimally effective dose in animal models",
            "• Population PK predicts consistent exposure despite AD-related changes",
            "• Risk-benefit favors tolerability in vulnerable population",
            "",
            "PROTOCOL LANGUAGE:",
            "",
            "*Study Drug:* Liraglutide 1.8mg subcutaneous injection once daily",
            "*Titration:* Weekly 0.6mg increments to target dose",
            "*Dose Modifications:*",
            "  - Persistent nausea: Hold 3 days, resume at previous dose x 1 week",
            "  - Weight loss >10%: Reduce to 1.2mg with nutritional support",
            "  - eGFR <30: No adjustment needed (per approved labeling)",
            "",
            "Would you like me to model alternative sections or provide specific protocol text for dose modifications and compliance monitoring?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "No, thank you. That would be all.",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    if (sectionId === "5") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Schedule of Activities Design Assistant, specialized in creating comprehensive visit schedules for clinical trials. For your liraglutide Alzheimer's trial, I'll help design an efficient visit schedule that balances data collection needs with participant burden. I can optimize visit frequency, procedures, and timing to ensure protocol feasibility while maintaining scientific rigor. What aspects of the visit schedule would you like to explore?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 600000),
        },
        {
          query:
            "We need to design the complete Schedule of Activities for our 52-week trial. Can you help create a schedule that minimizes participant burden while capturing all necessary efficacy and safety data?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 480000),
        },
        {
          query: "",
          response: [
            "Absolutely! Let me design a comprehensive yet practical Schedule of Activities for your trial. Based on the protocol requirements and best practices for AD trials, I'll create a schedule that balances scientific needs with participant convenience.",
            "",
            "RECOMMENDED VISIT SCHEDULE OVERVIEW:",
            "",
            "*Core Study Phase (62 weeks total):*",
            "",
            "• Screening: 2 visits over 6 weeks",
            "• Run-in: 2 visits over 4 weeks",
            "• Treatment Period: 13 visits over 52 weeks",
            "• Early Termination: 1 visit if applicable",
            "• Optional Extension: Quarterly visits for 52 weeks",
            "",
            "*Visit Frequency Rationale:*",
            "",
            "• Months 0-3: Monthly visits during titration for safety monitoring",
            "• Months 4-12: Bimonthly visits for steady-state assessment",
            "• Extension: Quarterly visits to reduce burden",
            "",
            "Let me provide the detailed Schedule of Activities:",
            "",
            "SCHEDULE OF ACTIVITIES (SoA)",
            "",
            "TABLE_START",
            "Procedure|Screen|Run-in|Baseline|Month 1|Month 2|Month 3|Month 4|Month 6|Month 8|Month 10|Month 12|ET|Extension",
            "Visit Window|-42 to -14d|-14 to 0d|Day 0|±3d|±3d|±7d|±7d|±7d|±7d|±7d|±7d|-|±14d",
            "INFORMED CONSENT|||||||||||||",
            "Informed Consent|x||||||||||||",
            "Eligibility Review|x|x|x||||||||||",
            "DEMOGRAPHICS/MEDICAL HISTORY|||||||||||||",
            "Demographics|x||||||||||||",
            "Medical History|x||||||||||||",
            "AD History|x||||||||||||",
            "Concomitant Meds|x|x|x|x|x|x|x|x|x|x|x|x|x",
            "EFFICACY ASSESSMENTS|||||||||||||",
            "CDR-SB¹|x||x|||x||x|||x|x|x",
            "ADAS-Cog14¹|||x|||x||x|||x|x|x",
            "ADCS-ADL|||x|||x||x|||x|x|x",
            "NPI|||x|||x||x|||x|x|x",
            "MMSE|x||x||||x|||x|x||",
            "MoCA|||x||||x|||x|x|x|",
            "SAFETY ASSESSMENTS|||||||||||||",
            "Physical Exam|x||x||||x|||x|x||",
            "Neurological Exam|x||x||||x|||x|x||",
            "Vital Signs²|x|x|x|x|x|x|x|x|x|x|x|x|x",
            "Weight/BMI|x|x|x|x|x|x|x|x|x|x|x|x|x|",
            "Injection Site|||x|x|x|x|x|x|x|x|x|x|",
            "Adverse Events||x|x|x|x|x|x|x|x|x|x|x|x|",
            "LABORATORY TESTS||||||||||||||",
            "Hematology³|x||||x||x|||x|x||",
            "Chemistry⁴|x|||x||x||x|||x|x|x",
            "Lipid Panel|x||||||x|||x|||",
            "HbA1c|x||||x||x|||x||x|",
            "Thyroid Function⁵|x||||||x|||x|||",
            "Calcitonin|x||||||||x||||",
            "Urinalysis|x||||||||x||||",
            "Pregnancy Test⁶|x||x||||||||||",
            "BIOMARKERS|||||||||||||",
            "Plasma NfL|||x|||x||x|||x|x|x",
            "APOE Genotype⁷|x||||||||||||",
            "IMAGING|||||||||||||",
            "Brain MRI⁸|x||||||||x||||",
            "FDG-PET⁸|||x||||x|||x|||",
            "OTHER ASSESSMENTS|||||||||||||",
            "ECG|x||||||||x||||",
            "Columbia Suicide Scale|x||x|||x||x|||x|x|",
            "Zarit Burden Interview|||x||||x|||x|x|x||",
            "STUDY DRUG|||||||||||||",
            "Randomization|||x||||||||||",
            "Drug Dispensing|||x|x|x|x|x|x|x|x||x|",
            "Drug Accountability||||x|x|x|x|x|x|x|x|x|",
            "Compliance Assessment||x||x|x|x|x|x|x|x|x|x|",
            "Injection Training|||x|x||||||||||",
            "TABLE_END",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 360000),
        },
        {
          query:
            "This is very comprehensive. Can you explain some of the key design decisions and how we can minimize participant burden?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 240000),
        },
        {
          query: "",
          response: [
            "Excellent question! Let me explain the key design decisions and burden-reduction strategies:",
            "",
            "KEY DESIGN DECISIONS:",
            "",
            "1. Cognitive Assessment Timing",
            "• CDR-SB: Only at screening, baseline, months 3, 6, and 12",
            "• Rationale: Primary endpoint; quarterly allows detection of change while minimizing practice effects",
            "• ADAS-Cog14: Not at screening to reduce initial burden",
            "• Performed same day as CDR-SB for efficiency",
            "",
            "2. Safety Monitoring Optimization",
            "• Monthly visits first 3 months: Critical during titration phase",
            "• Laboratory tests: Strategically timed",
            "  ○ Month 1: Basic chemistry only (renal function check)",
            "  ○ Month 3, 6, 12: Comprehensive panels",
            "• Reduces venipuncture frequency",
            "",
            "3. Biomarker Substudy Integration",
            "• FDG-PET: Only 3 timepoints (baseline, 6, 12 months)",
            "• Brain MRI: Screening (eligibility) and Week 52 only",
            "• Substudy participants identified at screening to plan logistics",
            "",
            "BURDEN REDUCTION STRATEGIES:",
            "",
            "1. Visit Consolidation",
            "*Screening Period (2 visits over 6 weeks):*",
            "- Visit 1: Consent, medical assessments, labs, MRI",
            "- Visit 2: Cognitive battery (allows washout from screening tests)",
            "",
            "*Benefits:*",
            "- Splits lengthy procedures",
            "- Allows time for lab results",
            "- Reduces single-visit fatigue",
            "",
            "2. Home Visit Options",
            "*For Months 4, 8, 10 (safety visits):*",
            "• Vital signs, weight, drug accountability",
            "• Can be done by visiting nurse",
            "• Reduces travel burden",
            "",
            "3. Flexible Visit Windows",
            "• Months 1-2: ±3 days (tight during titration)",
            "• Months 3-12: ±7 days (allows scheduling flexibility)",
            "• Extension: ±14 days (maximum flexibility)",
            "",
            "4. Streamlined Procedures",
            "*Cognitive Testing Sequence (Efficacy Visits):*",
            "*Recommended Order to Minimize Fatigue:*",
            "1. CDR-SB (requires alertness)",
            "2. Break (15 minutes)",
            "3. ADAS-Cog14",
            "4. ADCS-ADL (can involve caregiver)",
            "5. NPI (caregiver-rated)",
            "6. MoCA (if applicable)",
            "",
            "Total time: ~2.5-3 hours with breaks",
            "",
            "5. Electronic Tools",
            "• Pre-visit questionnaires via tablet",
            "• Electronic injection diaries",
            "• Telemedicine for simple safety visits",
            "",
            "SPECIAL POPULATIONS CONSIDERATIONS:",
            "",
            "*For Participants ≥80 years or Frail:*",
            "• Extended visit windows allowed",
            "• Split cognitive assessments over 2 days if needed",
            "• Additional rest breaks",
            "• Morning appointments preferred",
            "",
            "FOOTNOTES FOR SoA:",
            "",
            "¹ Must be performed by certified rater",
            "² Vital signs include BP, pulse, temperature",
            "³ Hematology: CBC with differential",
            "⁴ Chemistry: Comprehensive metabolic panel, liver enzymes",
            "⁵ Thyroid: TSH, Free T4",
            "⁶ For women of childbearing potential only",
            "⁷ Optional, requires separate consent",
            "⁸ Substudy participants only (n=150)",
            "",
            "*EARLY TERMINATION VISIT:* Includes all Week 52 procedures plus:",
            "• Reason for discontinuation",
            "• Final safety assessment",
            "• 30-day follow-up contact for SAEs",
            "",
            "*UNSCHEDULED VISITS:* May occur for:",
            "• Adverse event evaluation",
            "• Dose adjustments",
            "• Make-up cognitive assessments (within window)",
            "",
            "Would you like me to elaborate on any specific aspect of the schedule or discuss additional strategies for participant retention?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "Thank you, that would be all",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    if (sectionId === "6") {
      return [
        {
          query: "",
          response: [
            "Hello! I'm your Statistical Design Assistant, specialized in power calculations, analysis plans, and regulatory-compliant statistical strategies. For your liraglutide Alzheimer's trial, I can optimize your sample size, design robust analysis plans, and ensure proper handling of multiplicity and missing data. I'll help create a statistical approach that maximizes efficiency while maintaining scientific rigor. What statistical challenges can I help you address?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 600000),
        },
        {
          query:
            "I need help with sample size calculation and the statistical analysis plan. We're planning to use CDR-SB as primary endpoint at 52 weeks. What's the right sample size, and how should we handle the adaptive design statistically?",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 480000),
        },
        {
          query: "",
          response: [
            "I'll provide a comprehensive statistical framework for your trial, starting with sample size optimization:",
            "",
            "SAMPLE SIZE CALCULATION",
            "",
            "*Primary Endpoint Assumptions:* Based on ELAD trial and recent CDR-SB data in mild AD:",
            "",
            "• Baseline CDR-SB: Mean = 3.0 (SD = 1.5)",
            "• Placebo progression: +1.8 points at 52 weeks",
            "• Treatment effect: 0.63-point difference (35% slowing)",
            "• Standard deviation: 2.5 (from pooled AD trials)",
            `• Effect size: 0.25 (conservative vs ELAD's 0.35)`,
            "",
            "SCHEMA_BLOCK_START",
            "Base Calculation:",
            "Two-sided test, α = 0.01 (stringent for single pivotal)",
            "Power = 90%",
            "Effect size = 0.25",
            "",
            "n = 2 × [(zα/2 + zβ)² × σ²] / δ²",
            "n = 2 × [(2.576 + 1.282)² × 2.5²] / 0.63²",
            "n = 295 per arm (590 total)",
            "SCHEMA_BLOCK_END",
            "",
            "*Adjustments for Trial Realities:*",
            "",
            "TABLE_START",
            "Factor|Impact|Adjusted N",
            "Base calculation|-|590",
            "Dropout rate (20%)|×1.25|738",
            "Interim analysis inflation|×1.02|753",
            "However, using adaptive design|×0.45|340 total",
            "TABLE_END",
            "",
            "*Final recommendation:* n=340 (170 per arm) with adaptive features",
            "",
            "ADAPTIVE DESIGN STATISTICAL FRAMEWORK",
            "",
            "*Group Sequential Design with Sample Size Re-estimation:*",
            "",
            "1. Spending Function Approach",
            `• O'Brien-Fleming boundaries for efficacy`,
            "• Lan-DeMets spending function",
            "• No early efficacy stopping (preserves Type I error)",
            "",
            "2. Interim Analysis Rules (at n=170)",
            "*Conditional Power Calculation:*",
            "- If CP < 20%: Stop for futility",
            "- If 20% ≤ CP < 50%: Increase sample size",
            "- If CP ≥ 50%: Continue as planned",
            "",
            "Maximum sample size: 500 (pre-specified cap)",
            "",
            "3. Type I Error Control",
            "• Closed testing procedure",
            "• Combination test: Weighted inverse normal",
            "• Overall α maintained at 0.01",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 360000),
        },
        {
          query:
            "That's helpful. How should we handle missing data and what about secondary endpoints? I'm worried about multiplicity issues with our key secondaries.",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 240000),
        },
        {
          query: "",
          response: [
            "Excellent questions. Let me detail robust approaches for both:",
            "",
            "MISSING DATA STRATEGY",
            "",
            "*Primary Analysis: Mixed Model Repeated Measures (MMRM)*",
            "",
            "SCHEMA_BLOCK_START",
            "Model Specification:",
            "CDR-SB = β₀ + β₁(Treatment) + β₂(Visit) + β₃(Treatment×Visit)",
            "         + β₄(Baseline CDR-SB) + β₅(Stratification factors) + ε",
            "",
            "Random effects: Subject",
            "Covariance: Unstructured",
            "SCHEMA_BLOCK_END",
            "",
            "*Key Advantages:*",
            "• Uses all available data",
            "• Valid under MAR assumption",
            "• No imputation needed",
            "• FDA preferred method",
            "",
            "*Sensitivity Analyses Framework:*",
            "",
            "1. Primary Sensitivity Set",
            "",
            "TABLE_START",
            "Analysis|Method|Purpose",
            "Pattern mixture model|MI with δ-adjustment|Test MAR assumption",
            "Tipping point|Vary δ from 0 to 1.5|Find assumption threshold",
            "Jump to reference|MNAR assumption|Conservative bound",
            "LOCF|Simple imputation|Regulatory expectation",
            "TABLE_END",
            "",
            "2. Missing Data Thresholds",
            "• Acceptable: <15% missing at primary endpoint",
            "• Concerning: 15-25% (requires robust sensitivity)",
            "• Critical: >25% (threatens trial validity)",
            "",
            "*Planned Mitigation:*",
            "• Run-in period reduces early dropout by 30%",
            "• Monthly home assessments maintain engagement",
            "• Rescue protocols for discontinued patients",
            "",
            "MULTIPLICITY CONTROL FOR SECONDARY ENDPOINTS",
            "",
            "SCHEMA_BLOCK_START",
            "Hierarchical Testing Strategy:",
            "Primary: CDR-SB at Week 52",
            "    ↓ (if p < 0.01)",
            "Key Secondary 1: ADAS-Cog14 at Week 52",
            "    ↓ (if p < 0.01)",
            "Key Secondary 2: ADCS-ADL at Week 52",
            "    ↓ (if p < 0.01)",
            "Key Secondary 3: NPI at Week 52",
            "    ↓ (if p < 0.01)",
            "Key Secondary 4: Time to CDR ≥ 2",
            "SCHEMA_BLOCK_END",
            "",
            "*Statistical Properties:*",
            "• Strong control of FWER at 0.01",
            "• Each test at full α if prior significant",
            "• No α penalty for ordered testing",
            "",
            "ADDITIONAL STATISTICAL CONSIDERATIONS",
            "",
            "1. Subgroup Analyses (Pre-specified)",
            "*Interaction tests for:*",
            "- Metabolic status (HOMA-IR ≥2.5)",
            "- Baseline severity (CDR-SB ≤3)",
            "- APOE ε4 status",
            "- Age groups (<75 vs ≥75)",
            "",
            "Caution: Powered only for consistency, not definitive conclusions",
            "",
            "2. Biomarker Substudy Analysis",
            "• n=150 for 80% power to detect 0.5 SD difference",
            "• FDG-PET: Regional SUVR with cerebellum reference",
            "• Linear mixed model with spatial correlation",
            "",
            "3. Safety Analysis",
            "• Kaplan-Meier for time to discontinuation",
            "• Exposure-adjusted incidence rates",
            "• Frailty models for recurrent AEs",
            "",
            "STATISTICAL ANALYSIS PLAN OUTLINE",
            "",
            "*Section 1: Primary Efficacy*",
            "• MMRM model specification",
            "• Estimand framework (treatment policy)",
            "• Handling of intercurrent events",
            "",
            "*Section 2: Secondary Analyses*",
            "• Hierarchical testing details",
            "• Win ratio for composite outcomes",
            "• Responder analyses (≥0.5 point improvement)",
            "",
            "*Section 3: Sensitivity Analyses*",
            "• Missing data approaches",
            "• Per-protocol population",
            "• Alternative covariance structures",
            "",
            "*Section 4: Interim Analysis*",
            "• Conditional power calculation",
            "• Sample size re-estimation algorithm",
            "• DMC charter requirements",
            "",
            "POWER SENSITIVITY ANALYSIS",
            "",
            "TABLE_START",
            "Section|Effect Size|Power|Sample Size Needed",
            "Optimistic|0.35|90%|240",
            "Base case|0.25|90%|340",
            "Conservative|0.20|90%|520",
            "If dropout 25%|0.25|90%|425",
            "If SD higher (3.0)|0.25|90%|490",
            "TABLE_END",
            "",
            "REGULATORY COMPLIANCE ELEMENTS",
            "",
            "*FDA Requirements Addressed:*",
            "• ICH E9(R1) estimand framework",
            "• Adaptive design per 2019 FDA guidance",
            "• Missing data per NRC panel recommendations",
            "• Multiplicity per FDA 2017 guidance",
            "",
            "*EMA Considerations:*",
            "• Sensitivity analyses for different regions",
            "• Subgroup consistency evaluation",
            "• Clinical relevance thresholds",
            "",
            "Would you like me to draft specific sections of the Statistical Analysis Plan or create simulation code to verify the operating characteristics of our adaptive design?",
          ],
          isUser: false,
          timestamp: new Date(Date.now() - 120000),
        },
        {
          query: "Thank you. That would be all.",
          response: [],
          isUser: true,
          timestamp: new Date(Date.now() - 60000),
        },
      ];
    }

    // Default conversation history for other sections
    return [
      {
        query: "",
        response: [
          "Hello! I'm your Protocol Writing Agent. I'm here to help you create a Study Protocol for your clinical trial.",
          "If you've already run a Protocol Feasibility analysis on Kitsa, please enter the Trial ID.",
          {
            type: "suggestion",
            suggestions: ["NCT02760030", "Did not run"],
          },
        ],
        isUser: false,
        timestamp: new Date(),
      },
      {
        query: "NCT02760030",
        response: [],
        isUser: true,
        timestamp: new Date(Date.now() - 120000),
      },
      {
        query: "",
        response: [
          "Thank you for providing the Trial ID. I found the Protocol Feasibility analysis for NCT02760030.",
          "Based on the analysis, I can help you generate the study protocol. Here are the key areas we can work on:",
          {
            type: "suggestion",
            suggestions: [
              "Eligibility Criteria",
              "Primary Endpoints",
              "Study Design",
              "Statistical Analysis Plan",
            ],
          },
        ],
        isUser: false,
        timestamp: new Date(Date.now() - 100000),
      },
      {
        query: "Eligibility Criteria",
        response: [],
        isUser: true,
        timestamp: new Date(Date.now() - 80000),
      },
      {
        query: "",
        response: [
          "Great choice! Let me help you develop the Eligibility Criteria for your study protocol.",
          "Based on the feasibility analysis, I've identified several key inclusion and exclusion criteria that would be appropriate for this study.",
          "Would you like me to generate the complete eligibility criteria section?",
        ],
        isUser: false,
        timestamp: new Date(Date.now() - 60000),
      },
    ];
  };

  // Mock data for Schedule of Activities table
  const tableData = [
    {
      section: "Visit Window",
      procedures: [
        {
          name: "Visit Window",
          values: [
            "-42 to -14d",
            "-14 to 0d",
            "Day 0",
            "±3d",
            "±3d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "±7d",
            "-",
            "±14d",
          ],
        },
      ],
    },
    {
      section: "INFORMED CONSENT",
      procedures: [
        {
          name: "Informed Consent",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Eligibility Review",
          values: ["X", "X", "X", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "DEMOGRAPHICS/MEDICAL HISTORY",
      procedures: [
        {
          name: "Demographics",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Medical History",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "AD History",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Concomitant Meds",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
      ],
    },
    {
      section: "EFFICACY ASSESSMENTS",
      procedures: [
        {
          name: "CDR-SB²",
          values: ["X", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "ADAS-Cog14²",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "ADCS-ADL",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "NPI",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "MMSE",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "MoCA",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "Zarit Burden Interview",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "X", "X"],
        },
      ],
    },
    {
      section: "SAFETY ASSESSMENTS",
      procedures: [
        {
          name: "Physical Exam",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Neurological Exam",
          values: ["X", "", "X", "", "", "", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Vital Signs²",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Weight/BMI",
          values: [
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Injection Site",
          values: [
            "",
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Adverse Events",
          values: [
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
      ],
    },
    {
      section: "LABORATORY TESTS",
      procedures: [
        {
          name: "Hematology²",
          values: ["X", "", "", "", "", "X", "", "X", "", "", "X", "X", ""],
        },
        {
          name: "Chemistry²",
          values: ["X", "", "", "X", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "Lipid Panel",
          values: ["X", "", "", "", "", "", "", "X", "", "", "X", "", ""],
        },
        {
          name: "HbA1c",
          values: ["X", "", "", "", "", "X", "", "X", "", "", "X", "", "X"],
        },
        {
          name: "Thyroid Function²",
          values: ["X", "", "", "", "", "", "", "X", "", "", "X", "", ""],
        },
        {
          name: "Calcitonin",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Urinalysis",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Pregnancy Test²",
          values: ["X", "", "X", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "BIOMARKERS",
      procedures: [
        {
          name: "Plasma NfL",
          values: ["", "", "X", "", "", "X", "", "X", "", "", "X", "X", "X"],
        },
        {
          name: "APOE Genotype²",
          values: ["X", "", "", "", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
    {
      section: "IMAGING",
      procedures: [
        {
          name: "Brain MRI²",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "FDG-PET²",
          values: ["", "", "X", "", "", "", "", "X", "", "", "X", "", ""],
        },
      ],
    },
    {
      section: "OTHER ASSESSMENTS",
      procedures: [
        {
          name: "ECG",
          values: ["X", "", "", "", "", "", "", "", "", "", "X", "", ""],
        },
        {
          name: "Columbia Suicide Scale",
          values: ["X", "", "X", "", "", "X", "", "X", "", "", "X", "X", ""],
        },
      ],
    },
    {
      section: "STUDY DRUG",
      procedures: [
        {
          name: "Randomization",
          values: ["", "", "X", "", "", "", "", "", "", "", "", "", ""],
        },
        {
          name: "Drug Dispensing",
          values: ["", "", "X", "X", "X", "X", "X", "X", "X", "X", "", "", "X"],
        },
        {
          name: "Drug Accountability",
          values: ["", "", "", "X", "X", "X", "X", "X", "X", "X", "X", "X", ""],
        },
        {
          name: "Compliance Assessment",
          values: [
            "X",
            "",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
            "X",
          ],
        },
        {
          name: "Injection Training",
          values: ["", "", "X", "X", "", "", "", "", "", "", "", "", ""],
        },
      ],
    },
  ];
  const headers = [
    "Procedure",
    "Screen",
    "Run in",
    "Baseline",
    "Mont h 1",
    "Mont h 2",
    "Mont h 3",
    "Mont h 4",
    "Mont h 6",
    "Mont h 8",
    "Mont h 10",
    "Mont h 12",
    "ET",
    "Extension",
  ];

  const [chatHistory, setChatHistory] = useState(getInitialChatHistory());
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      (messagesEndRef.current as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest", // Prevents page scrolling
        inline: "nearest", // Prevents horizontal scrolling
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  useEffect(() => {
    const initializeData = async () => {
      setLoaded(false);

      const responseData = await enterProtocolSectionChat({
        protocol_id: protocolId,
        section_id: sectionId,
      });
      console.log(responseData);
      setLoaded(true);
    };
    initializeData();
  }, [protocolId, sectionId]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = {
      query: query,
      response: [],
      isUser: true,
      timestamp: new Date(),
    };

    setChatHistory((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const agentMessage = {
        query: "",
        response: ["I understand. Let me help you with that."],
        isUser: false,
        timestamp: new Date(),
      };
      setChatHistory((prev) => [...prev, agentMessage]);
    }, 1000);

    setQuery("");
  };

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: `Generate Protocol (${protocolId})`,
      to: `/my-protocols/protocol-feasibility/${protocolId}`,
    },
    { title: `${sectionName}` },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Breadcrumbs
          heading={`${protocolId}: ${sectionName}`}
          links={breadcrumbLinks}
        />

        {!loaded ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-4">
            {/* Chat Interface - Left Column */}
            <div className="col-span-12 lg:col-span-8">
              <MainCard
                className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-5"
                border={false}
              >
                <div className="overflow-hidden">
                  <div className="flex flex-col h-[calc(100vh-300px)] min-h-[600px] overflow-hidden bg-white">
                    {/* Messages Container */}
                    <div className="flex-grow overflow-auto p-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded">
                      {chatHistory.map((chat, index) => (
                        <div
                          key={index}
                          className={`flex items-start gap-3 mb-6 ${
                            chat.isUser ? "justify-end" : "justify-start"
                          }`}
                        >
                          {!chat.isUser && (
                            <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
                              A
                            </div>
                          )}
                          <div className="flex-1 max-w-[80%]">
                            <div
                              className={`flex ${
                                chat.isUser ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${
                                  chat.isUser
                                    ? "bg-blue-500 text-white rounded-br-sm"
                                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                                }`}
                              >
                                <div className="whitespace-pre-line leading-relaxed text-sm">
                                  {chat.query && (
                                    <div className={chat.isUser ? "" : "mb-2"}>
                                      {chat.query}
                                    </div>
                                  )}
                                  {chat.response &&
                                    chat.response.length > 0 && (
                                      <div>
                                        {chat.response.map(
                                          (response, responseIndex) => (
                                            <div
                                              key={responseIndex}
                                              className={
                                                chat.isUser ? "" : "mb-2"
                                              }
                                            >
                                              {typeof response === "string" ? (
                                                response
                                              ) : response &&
                                                typeof response === "object" &&
                                                "type" in response &&
                                                response.type ===
                                                  "suggestion" ? (
                                                <div className="mt-2">
                                                  {response.suggestions.map(
                                                    (
                                                      suggestion,
                                                      suggestionIndex
                                                    ) => (
                                                      <button
                                                        key={suggestionIndex}
                                                        className="block w-full text-left bg-blue-50 text-blue-600 px-3 py-2 rounded-lg mt-2 border border-blue-200 text-sm cursor-pointer hover:bg-blue-100"
                                                        onClick={() =>
                                                          setQuery(suggestion)
                                                        }
                                                      >
                                                        {suggestion}
                                                      </button>
                                                    )
                                                  )}
                                                </div>
                                              ) : (
                                                <>{String(response)}</>
                                              )}
                                            </div>
                                          )
                                        )}
                                      </div>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div
                              className={`text-xs text-gray-500 mt-1 ${
                                chat.isUser ? "text-right" : "text-left"
                              }`}
                            >
                              {formatTimestamp(chat.timestamp)}
                            </div>
                          </div>
                          {chat.isUser && (
                            <div className="w-8 h-8 rounded rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                              U
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Input Container */}
                    <div className="border border-gray-200 rounded-2xl bg-white px-4 py-2 pt-2">
                      <form onSubmit={handleSubmit}>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <textarea
                              value={query}
                              onChange={(e) => setQuery(e.target.value)}
                              placeholder="Type your message..."
                              className="w-full text-sm px-3.5 py-2 rounded-3xl bg-white border-none outline-none focus:ring-0 focus:border-none resize-none"
                              rows={1}
                            />

                            <div className="flex items-center gap-1">
                              <button
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                type="button"
                                role="button"
                              >
                                <PlusOutlined className="text-xl" />
                              </button>
                              <button
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                type="button"
                                role="button"
                              >
                                <MoreOutlined className="text-xl" />
                              </button>
                            </div>
                          </div>
                          <button
                            type="submit"
                            disabled={!query.trim()}
                            className="bg-black text-white w-7 h-7 rounded flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                          >
                            <SendOutlined className="text-sm" />
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </MainCard>
            </div>

            {/* Approval Workspace - Right Column */}
            <div className="col-span-12 lg:col-span-4">
              <MainCard
                className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-5"
                border={false}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-blue-600 font-semibold text-lg cursor-pointer">
                    Approval Workspace
                  </h3>
                  <Button
                    variant="secondary"
                    title="Add New Version"
                    className="bg-transparent text-gray-500 border border-gray-200 rounded-2xl font-medium text-sm hover:bg-gray-50"
                  />
                </div>

                {/* Latest Approved Content */}
                <div className="bg-transparent border border-gray-200 rounded-2xl p-6 mb-6">
                  <div className="space-y-2 mb-2">
                    <h4 className="font-semibold text-gray-900 text-sm">
                      Latest Approved Content
                    </h4>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-gray-200 text-gray-500 rounded-2xl px-2 py-0.5 text-xs font-medium">
                        Version 2.1
                      </span>
                      <span className="bg-green-200 text-green-800 rounded-2xl px-2 py-0.5 text-xs font-medium">
                        Approved
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-500 text-xs mb-4">June 18, 2025</p>

                  {sectionId === "1" ? (
                    <div className="space-y-4 text-sm leading-relaxed">
                      <div>
                        <strong className="text-gray-900 text-xs">
                          PRIMARY ENDPOINT:
                        </strong>
                      </div>
                      <ol className="list-decimal space-y-1 text-gray-900 pl-5">
                        <li>
                          Change from baseline in Clinical Dementia Rating-Sum
                          of Boxes (CDR-SB) at Week 52
                        </li>
                      </ol>
                      <div>
                        <strong className="text-gray-900 text-xs">
                          KEY SECONDARY ENDPOINTS:
                        </strong>
                      </div>
                      <ol className="list-decimal space-y-1 text-gray-900 pl-5">
                        <li>
                          Change from baseline in Alzheimer&apos;s Disease
                          Assessment Scale-Cognitive Subscale 14 (ADAS-Cog14) at
                          Week 52
                        </li>
                        <li>
                          Change from baseline in Alzheimer&apos;s Disease
                          Cooperative Study-Activities of Daily Living
                          (ADCS-ADL) at Week 52
                        </li>
                        <li>
                          Change from baseline in Neuropsychiatric Inventory
                          (NPI) total score at Week 52
                        </li>
                        <li>
                          Time to progression to moderate dementia (CDR Global
                          Score ≥2)
                        </li>
                      </ol>
                    </div>
                  ) : sectionId === "3" ? (
                    <div className="space-y-4 text-sm leading-relaxed">
                      <div>
                        <strong className="text-gray-900">
                          INCLUSION CRITERIA:
                        </strong>
                      </div>
                      <p className="text-gray-900 mb-2">
                        Participants are eligible to be included in the study
                        only if all of the following criteria apply:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-gray-900">
                        <li>
                          Male or female participants aged 55 to 85 years,
                          inclusive, at the time of signing the informed consent
                          form.
                        </li>
                        <li>
                          Capable of providing written informed consent, which
                          includes compliance with the requirements and
                          restrictions listed in the informed consent form and
                          protocol.
                        </li>
                        <li>
                          Clinical Dementia Rating (CDR) Global Score of 0.5
                          (mild cognitive impairment) or 1.0 (mild dementia) at
                          screening.
                        </li>
                        <li>
                          Mini-Mental State Examination (MMSE) score between 20
                          and 26, inclusive, at screening.
                        </li>
                        <li>
                          Cognitive impairment consistent with Alzheimer&apos;s
                          disease pathophysiology, as determined by the
                          investigator.
                        </li>
                        <li>
                          Availability of a reliable and capable study partner
                          who has frequent contact with the participant (defined
                          as at least 10 hours per week), can accompany the
                          participant to all clinic visits, can provide accurate
                          information about the participant&apos;s cognitive and
                          functional abilities, and is willing to participate in
                          the study and provide written informed consent.
                        </li>
                        <li>
                          Medically stable based on clinical judgment of the
                          investigator, with no clinically significant
                          abnormalities in medical history, physical
                          examination, vital signs, or laboratory tests at
                          screening that would interfere with study
                          participation.
                        </li>
                        <li>
                          Stable doses of all chronic medications for at least
                          90 days prior to screening, with no anticipated
                          changes during the study period.
                        </li>
                        <li>
                          Willing and able to comply with scheduled visits,
                          treatment plan, laboratory tests, and other study
                          procedures.
                        </li>
                        <li>
                          Able to self-inject study medication or have a
                          caregiver who can reliably administer subcutaneous
                          injections.
                        </li>
                      </ul>

                      <div>
                        <strong className="text-gray-900">
                          EXCLUSION CRITERIA:
                        </strong>
                      </div>
                      <p className="text-gray-900 mb-2">
                        Participants are excluded from the study if any of the
                        following criteria apply:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-gray-900">
                        <li>
                          Body Mass Index (BMI) less than 20 kg/m² or greater
                          than 40 kg/m² at screening.
                        </li>
                        <li>
                          Unintentional weight loss of greater than 10% of body
                          weight within 6 months prior to screening.
                        </li>
                        <li>
                          Type 1 diabetes mellitus or use of insulin for
                          treatment of diabetes within 90 days prior to
                          screening.
                        </li>
                        <li>
                          Use of GLP-1 receptor agonists (e.g., exenatide,
                          dulaglutide, semaglutide) or DPP-4 inhibitors within
                          90 days prior to screening.
                        </li>
                        <li>
                          History of diabetic ketoacidosis, acute or chronic
                          pancreatitis, or gastroparesis.
                        </li>
                        <li>
                          Known severe gastroesophageal reflux disease (GERD)
                          requiring daily prescription therapy.
                        </li>
                        <li>
                          History of inflammatory bowel disease or other severe
                          gastrointestinal disease that may affect drug
                          absorption.
                        </li>
                        <li>
                          Personal or family history of medullary thyroid
                          carcinoma (MTC) or personal history of Multiple
                          Endocrine Neoplasia syndrome type 2 (MEN 2).
                        </li>
                        <li>
                          Calcitonin level greater than or equal to 50 ng/L at
                          screening.
                        </li>
                        <li>
                          Estimated glomerular filtration rate (eGFR) less than
                          30 mL/min/1.73m² at screening, calculated using the
                          CKD-EPI equation.
                        </li>
                        <li>
                          Myocardial infarction, unstable angina, stroke, or
                          transient ischemic attack within 6 months prior to
                          screening.
                        </li>
                        <li>
                          New York Heart Association (NYHA) Class III or IV
                          heart failure.
                        </li>
                        <li>
                          Uncontrolled hypertension defined as systolic blood
                          pressure greater than 180 mmHg or diastolic blood
                          pressure greater than 105 mmHg at screening.
                        </li>
                        <li>
                          Diagnosis of significant neurological disease other
                          than Alzheimer&apos;s disease that may affect
                          cognition, including but not limited to
                          Parkinson&apos;s disease, vascular dementia, normal
                          pressure hydrocephalus, progressive supranuclear
                          palsy, or Huntington&apos;s disease.
                        </li>
                        <li>
                          Current diagnosis of major depressive disorder with a
                          Geriatric Depression Scale (GDS) score greater than 10
                          at screening.
                        </li>
                        <li>
                          History of suicide attempt within 2 years prior to
                          screening or current suicidal ideation with intent.
                        </li>
                        <li>
                          Treatment with anti-amyloid antibodies (e.g.,
                          aducanumab, lecanemab) within 6 months prior to
                          screening.
                        </li>
                        <li>
                          Participation in another interventional clinical trial
                          within 90 days prior to screening.
                        </li>
                        <li>
                          Prior treatment with liraglutide for any indication.
                        </li>
                        <li>Hemoglobin less than 10 g/dL at screening.</li>
                        <li>
                          ALT or AST greater than 3 times the upper limit of
                          normal at screening.
                        </li>
                        <li>
                          Total bilirubin greater than 2 times the upper limit
                          of normal at screening, unless Gilbert&apos;s syndrome
                          is documented.
                        </li>
                        <li>
                          Women of childbearing potential who are pregnant,
                          breastfeeding, or planning to become pregnant during
                          the study period.
                        </li>
                        <li>
                          Known hypersensitivity to liraglutide or any of its
                          components.
                        </li>
                        <li>
                          Active malignancy or history of malignancy within 5
                          years prior to screening, except adequately treated
                          basal cell or squamous cell skin cancer or in situ
                          cervical cancer.
                        </li>
                        <li>
                          Any condition that, in the opinion of the
                          investigator, would interfere with study participation
                          or pose an unacceptable risk to the participant.
                        </li>
                      </ul>
                    </div>
                  ) : sectionId === "5" ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300 text-xs">
                        <thead>
                          <tr className="bg-gray-50">
                            {headers.map((header, index) => (
                              <th
                                key={index}
                                className="border border-gray-300 px-2 py-2 text-center font-bold"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tableData.map((section, sectionIndex) => (
                            <React.Fragment key={sectionIndex}>
                              {sectionIndex > 0 && (
                                <tr>
                                  <td
                                    colSpan={headers.length}
                                    className="bg-blue-50 font-bold border border-gray-300 px-2 py-2 text-sm"
                                  >
                                    {section.section}
                                  </td>
                                </tr>
                              )}
                              {section.procedures.map(
                                (procedure, procIndex) => (
                                  <tr key={`${sectionIndex}-${procIndex}`}>
                                    <td
                                      className={`border border-gray-300 px-2 py-2 ${
                                        procedure.name === "Visit Window"
                                          ? "font-bold bg-gray-50"
                                          : ""
                                      }`}
                                    >
                                      {procedure.name}
                                    </td>
                                    {procedure.values.map(
                                      (value, valueIndex) => (
                                        <td
                                          key={valueIndex}
                                          className="border border-gray-300 px-1 py-1 text-center"
                                        >
                                          {value}
                                        </td>
                                      )
                                    )}
                                  </tr>
                                )
                              )}
                            </React.Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="space-y-4 text-sm leading-relaxed">
                      <p className="text-gray-900 mb-2">
                        Some text can be here written as per the analysis
                      </p>
                      <div>
                        <strong className="text-gray-900">Some Title</strong>
                      </div>
                      <p className="text-gray-900 mb-2">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                        Sed do eiusmod tempor incididunt ut labore et dolore
                        magna aliqua.Lorem ipsum dolor sit amet, consectetur
                        adipiscing elit. Sed do eiusmod tempor incididunt ut
                        labore et dolore magna aliqua.
                      </p>
                      <div>
                        <strong className="text-gray-900">Some Title</strong>
                      </div>
                      <ol className="list-decimal list-inside space-y-1 text-gray-900">
                        <li>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit.
                        </li>
                        <li>
                          Sed do eiusmod tempor incididunt ut labore et dolore
                          magna aliqua.
                        </li>
                        <li>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit.
                        </li>
                      </ol>
                      <div>
                        <strong className="text-gray-900">Some Title</strong>
                      </div>
                      <ol className="list-decimal list-inside space-y-1 text-gray-900">
                        <li>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit.
                        </li>
                        <li>
                          Sed do eiusmod tempor incididunt ut labore et dolore
                          magna aliqua.
                        </li>
                        <li>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit.
                        </li>
                      </ol>
                      <p className="text-gray-900 mt-2">
                        Some text can be here written as per the analysis
                      </p>
                    </div>
                  )}
                </div>

                {/* Audit Trail */}
                <div className="bg-transparent border border-gray-200 rounded-2xl p-6">
                  <h4 className="font-semibold text-gray-900 mb-4 text-sm">
                    Audit Trail
                  </h4>
                  <div className="pl-2">
                    <p className="text-gray-500 text-xs font-medium mb-2">
                      Today
                    </p>
                    <div className="space-y-1 mb-4">
                      <div className="flex items-center gap-1">
                        <div className="mt-1">
                          <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                            <CheckCircleOutlined className="text-blue-500 text-base" />
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-900 font-medium text-xs">
                            Mike Chen marked `Approved`
                            <Button
                              variant="secondary"
                              title="Version 2.1"
                              className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                            <Button
                              variant="secondary"
                              title="View Version"
                              className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="mt-1">
                          <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                            <CheckCircleOutlined className="text-blue-500 text-base" />
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-900 font-medium text-xs">
                            Sarah Johnson submitted for `Approval`
                            <Button
                              variant="secondary"
                              title="Version 2.0"
                              className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                            <Button
                              variant="secondary"
                              title="View Version"
                              className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                          </p>
                        </div>
                      </div>
                    </div>

                    <hr className="border-gray-200 my-4" />

                    <p className="text-gray-500 text-xs font-medium mt-4 mb-2">
                      10 Jun, 2025
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <div className="mt-1">
                          <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                            <CheckCircleOutlined className="text-blue-500 text-base" />
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-900 font-medium text-xs">
                            Sarah Johnson marked `In Review`
                            <Button
                              variant="secondary"
                              title="Version 2.0"
                              className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                            <Button
                              variant="secondary"
                              title="View Version"
                              className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="mt-1">
                          <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                            <CheckCircleOutlined className="text-blue-500 text-base" />
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-900 font-medium text-xs">
                            John Smith changed status to `Draft`
                            <Button
                              variant="secondary"
                              title="Version 1.9"
                              className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                            <Button
                              variant="secondary"
                              title="View Version"
                              className="ml-2 border-transparent bg-[#fb8e6c] text-[#8b5d4f] rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                            />
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </MainCard>
            </div>
          </div>
        )}
      </MainCard>
    </div>
  );
}
