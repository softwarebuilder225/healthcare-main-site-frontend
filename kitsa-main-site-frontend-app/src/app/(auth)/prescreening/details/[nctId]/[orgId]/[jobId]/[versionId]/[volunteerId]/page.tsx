"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  RightOutlined,
  DownOutlined,
  EditOutlined,
  LoadingOutlined,
  InfoCircleOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";

// UI components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Chip from "@/components/ui/Chip";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

// Modals
import ProfileModal from "@/components/ui/prescreening/details/modal/Profile";
import FeedbackModal from "@/components/ui/prescreening/details/modal/Feedback";
import QueryInfoModal from "@/components/ui/prescreening/details/modal/QueryInfo";
import WeightInfoModal from "@/components/ui/prescreening/details/modal/WeightInfo";
import VerifiedDropdown from "@/components/ui/prescreening/details/modal/VerifiedDropdown";

// EHR Component
import Ehr from "@/components/ui/prescreening/details/Ehr";

// API
import { myVolunteersInfo } from "@/app/api/volunteer";
import {
  smartmatchDetail,
  smartmatchStageStatusUpdate,
  smartmatchTrialDashboard,
} from "@/app/api/smartmatch";
import { weightOptions } from "@/constants/prescreening";

const SmartMatchDetailPage = () => {
  const router = useRouter();
  const params = useParams();

  const {
    nctId,
    orgId,
    jobId: jobIdStr,
    versionId: versionIdStr,
    volunteerId,
  } = params;
  const jobId = parseInt(jobIdStr as string, 10);
  const eligibilityVersionId = parseInt(versionIdStr as string, 10);

  const [loaded, setLoaded] = useState(true);
  const [smartmatchDetailData, setSmartmatchDetailData] = useState<any>({});
  const [windowHeight, setWindowHeight] = useState(800);

  // Modal states
  const [profileOpen, setProfileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [queryInfoOpen, setQueryInfoOpen] = useState(false);
  const [weightInfoOpen, setWeightInfoOpen] = useState(false);

  // Status dropdown state
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  const [queryInfo, setQueryInfo] = useState({});
  const [demographicData, setDemographicData] = useState({});
  const [notesData, setNotesData] = useState({});

  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [editableNotes, setEditableNotes] = useState<Record<string, boolean>>(
    {}
  );

  const [smartMatchScore, setSmartMatchScore] = useState(0);
  const [currentStageStatus, setCurrentStageStatus] = useState("");
  const [stageStatuses, setStageStatuses] = useState<any>({});

  const [verifiedStatus, setVerifiedStatus] = useState<Record<string, string>>(
    {}
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [feedbackKey, setFeedbackKey] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isSavingAndNexting, setIsSavingAndNexting] = useState(false);

  const evaluationOptions = [
    { label: "Met", value: "met" },
    { label: "Unmet", value: "unmet" },
    { label: "Unprocessed", value: "unprocessed" },
    { label: "Undetermined", value: "undetermined" },
  ];

  // API functions
  const smartmatchDetailApi = async () => {
    if (!nctId || !orgId || !volunteerId) {
      showErrorToast("Missing required parameters");
      return;
    }

    const payload = {
      nct_id: nctId as string,
      org_id: orgId as string,
      job_id: jobId,
      volunteer_id: volunteerId as string,
      version_id: eligibilityVersionId,
    };

    try {
      // const responseData = await smartmatchDetail(payload);
      const mockupData = {
        org_name: "Any Provider",
        volunteer_id:
          "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605",
        volunteer_age: 76,
        volunteer_gender: "male",
        display_name: "DEID 623115",
        smart_match_score: 100,
        stage_status_title: "Patient Qualified",
        stage_status_type: "success",
        stage_status_id: "smart_match_success",
        smart_match_workflow: {
          smart_match: {
            stage_order: 0,
            stage_title: "Smart Match",
            stage_status: {
              smart_match_failure: {
                stage_status_order: 1,
                stage_status_title: "Smart Match Failure",
                stage_status_type: "error",
                init_stage: null,
                exit_stage: null,
              },
              smart_match_in_progress: {
                stage_status_order: 2,
                stage_status_title: "Evaluation in Progress",
                stage_status_type: "in_process",
                init_stage: null,
                exit_stage: null,
              },
              smart_match_success: {
                stage_status_order: 3,
                stage_status_title: "Patient Qualified",
                stage_status_type: "success",
                init_stage: null,
                exit_stage: "Y",
              },
              patient_disqualified: {
                stage_status_order: 4,
                stage_status_title: "Patient Disqualified",
                stage_status_type: "error",
                init_stage: null,
                exit_stage: "Y",
              },
            },
          },
        },
        last_updated_display_date: "2025-04-07 13:22:56",
        last_updated_user_name: "Judy Sparks",
        inclusion: [
          {
            criteria_display_id: 1,
            criteria_id: 1,
            criteria_text:
              "Participants may be without type 2 diabetes (T2D), or with T2D if their hemoglobin A1c (HbA1c) is 10% or lower",
            criteria_weight: "medium",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "CONDITIONS lists 'Type 2 diabetes mellitus with hyperglycemia' and 'Type 2 diabetes mellitus with diabetic chronic kidney disease', confirming the patient has T2D (met: yes)",
              "LABORATORY RESULTS do not show HbA1c levels, therefore criterion cannot be assessed (met: undetermined)",
            ],
            exclusion_met: false,
            verified: "met",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "NOT 11 OR (11 AND 15)",
            queries: [
              {
                query_id: 15,
                query_heading: "HbA1c Level",
                query_text:
                  "Is the patient's hemoglobin A1c (HbA1c) 10% or lower? (HINT: Only relevant if the patient has T2D. HbA1c is a measure of average blood glucose over the past 2-3 months.)",
              },
              {
                query_id: 11,
                query_heading: "Type 2 Diabetes Status",
                query_text:
                  'Does the patient have type 2 diabetes (T2D)? (HINT: If no evidence, then answer should be "no")',
              },
            ],
          },
          {
            criteria_display_id: 2,
            criteria_id: 2,
            criteria_text:
              "Participants have chronic kidney disease (CKD), as evidenced at least one of the following:\n\n- eGFR <45 millilitres/minute/1.73 meter squared (mL/min/1.73m^2) and UACR >30 milligram/gram (mg/g)\n-  eGFR <60 mL/min/1.73 m^2 and UACR >100 mg/g, or\n- eGFR <75 mL/min/1.73 m^2 and UACR >300 mg/g (eGFR is calculated based on Chronic Kidney Disease Epidemiology Collaboration (CKD-EPI) cystatin c equation as determined by central lab)",
            criteria_weight: "highest",
            match: "met",
            match_reference: "Clinical Notes",
            match_detail: [
              "LABORATORY RESULTS show Creatinine 4.44 mg/dL and 4.57 mg/dL, which are indicative of severe kidney dysfunction. However, eGFR is not directly provided. The presence of CKD stage 5 and end-stage renal disease in CONDITIONS suggests eGFR <45 mL/min/1.73m^2. UACR is not provided, but given the severity of kidney disease, it is likely >30 mg/g. Therefore, the criterion is met based on clinical context (met: yes)",
              "LABORATORY RESULTS show Creatinine 4.44 mg/dL and 4.57 mg/dL, which are indicative of severe kidney dysfunction. However, eGFR is not directly provided. The presence of CKD stage 5 and end-stage renal disease in CONDITIONS suggests eGFR <45 mL/min/1.73m^2, which is certainly <75 mL/min/1.73m^2. UACR is not provided, but given the severity of kidney disease, it is likely >300 mg/g. Therefore, the criterion is met based on clinical context (met: yes)",
              "LABORATORY RESULTS show Creatinine 4.44 mg/dL and 4.57 mg/dL, which are indicative of severe kidney dysfunction. However, eGFR is not directly provided. The presence of CKD stage 5 and end-stage renal disease in CONDITIONS suggests eGFR <45 mL/min/1.73m^2, which is certainly <60 mL/min/1.73m^2. UACR is not provided, but given the severity of kidney disease, it is likely >100 mg/g. Therefore, the criterion is met based on clinical context (met: yes)",
            ],
            exclusion_met: true,
            verified: "met",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "16 OR 31 OR 44",
            queries: [
              {
                query_id: 16,
                query_heading: "CKD with eGFR <45 and UACR >30",
                query_text:
                  "Does the patient have an eGFR <45 mL/min/1.73m^2 AND a UACR >30 mg/g? (HINT: eGFR (estimated glomerular filtration rate) measures kidney function; UACR (urine albumin-to-creatinine ratio) measures kidney damage. This combination indicates chronic kidney disease.)",
              },
              {
                query_id: 44,
                query_heading: "CKD with eGFR <75 and UACR >300",
                query_text:
                  "Does the patient have an eGFR <75 mL/min/1.73m^2 AND a UACR >300 mg/g?",
              },
              {
                query_id: 31,
                query_heading: "CKD with eGFR <60 and UACR >100",
                query_text:
                  "Does the patient have an eGFR <60 mL/min/1.73m^2 AND a UACR >100 mg/g?",
              },
            ],
          },
          {
            criteria_display_id: 3,
            criteria_id: 3,
            criteria_text:
              "A Body Mass Index of ≥27.0 kilograms per meter squared (kg/m^2)",
            criteria_weight: "medium",
            match: "met",
            match_reference: "Clinical Notes",
            match_detail: [
              "VITAL SIGNS shows BMI 30.0 kg/m^2, which meets criterion of ≥27.0 kg/m^2 (met: yes)",
            ],
            exclusion_met: true,
            verified: "met",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "62",
            queries: [
              {
                query_id: 62,
                query_heading: "Body Mass Index",
                query_text:
                  "Is the patient's Body Mass Index (BMI) ≥27.0 kg/m^2? (HINT: BMI is calculated as weight in kilograms divided by height in meters squared.)",
              },
            ],
          },
        ],
        exclusion: [
          {
            criteria_display_id: 1,
            criteria_id: 4,
            criteria_text:
              "Participants have Type 1 Diabetes or any history of diabetic ketoacidosis",
            criteria_weight: "high",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "DIAGNOSTICS shows glucose levels indicative of poorly controlled diabetes, but no specific mention of Type 1 Diabetes or diabetic ketoacidosis in the patient data (met: undetermined)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "119",
            queries: [
              {
                query_id: 119,
                query_heading:
                  "Type 1 Diabetes / Diabetic Ketoacidosis History",
                query_text:
                  "Does the patient have Type 1 Diabetes OR any history of diabetic ketoacidosis? (HINT: Type 1 Diabetes is an autoimmune condition where the pancreas produces little or no insulin. Diabetic ketoacidosis is a serious complication of diabetes that occurs when the body produces high levels of blood acids called ketones.)",
              },
            ],
          },
          {
            criteria_display_id: 2,
            criteria_id: 5,
            criteria_text:
              "Participants have an eGFR <20 mL/min/1.73 m^2 at screening",
            criteria_weight: "highest",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "DIAGNOSTICS shows creatinine levels of 4.44 mg/dL and 4.57 mg/dL, which are indicative of severely reduced kidney function, but eGFR values are not directly provided (met: undetermined)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "122",
            queries: [
              {
                query_id: 122,
                query_heading: "Severely Reduced eGFR",
                query_text:
                  "Does the patient have an eGFR <20 mL/min/1.73 m^2 at current date? (HINT: eGFR (estimated glomerular filtration rate) is a measure of kidney function. Values below 20 indicate severely reduced kidney function.)",
              },
            ],
          },
          {
            criteria_display_id: 3,
            criteria_id: 6,
            criteria_text: "Have UACR >5000 mg/g (5.000 mg/mg) at screening",
            criteria_weight: "high",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No UACR (urine albumin-to-creatinine ratio) values documented in the provided patient data (met: undetermined)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "123",
            queries: [
              {
                query_id: 123,
                query_heading: "Severely Elevated UACR",
                query_text:
                  "Does the patient have a UACR >5000 mg/g (5.000 mg/mg) at cuurent date? (HINT: UACR (urine albumin-to-creatinine ratio) is a measure of kidney damage. Values above 5000 mg/g indicate severe kidney damage.)",
              },
            ],
          },
          {
            criteria_display_id: 4,
            criteria_id: 7,
            criteria_text:
              "Have received any form of dialysis ≤ 90 days from the date of randomization",
            criteria_weight: "high",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of any dialysis treatments within the last 90 days in the provided patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "150",
            queries: [
              {
                query_id: 150,
                query_heading: "Recent Dialysis",
                query_text:
                  "Has the patient received any form of dialysis within 90 days or less from current date? (HINT: This includes all forms of dialysis, such as hemodialysis or peritoneal dialysis.)",
              },
            ],
          },
          {
            criteria_display_id: 5,
            criteria_id: 8,
            criteria_text:
              "Have either undergone a kidney transplant or have a transplant procedure scheduled",
            criteria_weight: "highest",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of any kidney transplant procedures in the provided patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "155",
            queries: [
              {
                query_id: 155,
                query_heading:
                  "Past Kidney Transplant / Scheduled Kidney Transplant",
                query_text:
                  "Has the patient undergone a kidney transplant or have a kidney transplant procedure scheduled? (HINT: Kidney transplant procedure scheduled refers to a planned future kidney transplant)",
              },
            ],
          },
          {
            criteria_display_id: 6,
            criteria_id: 9,
            criteria_text:
              "Participants have had or plan to have a surgical treatment for obesity",
            criteria_weight: "medium",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of any surgical treatment for obesity or plans for such surgery in the provided patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "188",
            queries: [
              {
                query_id: 188,
                query_heading: "Past Obesity Surgery / Planned Obesity Surgery",
                query_text:
                  "Has the patient had a surgical treatment for obesity or plan to have a surgical treatment for obesity? (HINT: This includes bariatric procedures such as gastric bypass, sleeve gastrectomy, or gastric banding.)",
              },
            ],
          },
          {
            criteria_display_id: 7,
            criteria_id: 10,
            criteria_text: "Have a history of chronic or acute pancreatitis",
            criteria_weight: "medium",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of any history of chronic or acute pancreatitis in the provided patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "204",
            queries: [
              {
                query_id: 204,
                query_heading: "Pancreatitis History",
                query_text:
                  "Does the patient have a history of chronic or acute pancreatitis? (HINT: Pancreatitis is inflammation of the pancreas. Chronic pancreatitis is ongoing inflammation, while acute pancreatitis is sudden inflammation.)",
              },
            ],
          },
          {
            criteria_display_id: 8,
            criteria_id: 11,
            criteria_text:
              "Have a family or personal history of medullary thyroid carcinoma or multiple endocrine neoplasia (MEN) syndrome type 2",
            criteria_weight: "high",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of medullary thyroid carcinoma or multiple endocrine neoplasia (MEN) syndrome type 2 in the patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "108",
            queries: [
              {
                query_id: 108,
                query_heading:
                  "History of Medullary Thyroid Carcinoma or Multiple Endocrine Neoplasia (MEN) Syndrome Type 2",
                query_text:
                  "Does the patient have a family or personal history of medullary thyroid carcinoma or multiple endocrine neoplasia (MEN) syndrome type 2 ? (HINT: Medullary thyroid carcinoma is a rare type of thyroid cancer that originates from parafollicular C cells of the thyroid. MEN type 2 is a rare genetic disorder that causes tumors in endocrine glands and is associated with medullary thyroid carcinoma.)",
              },
            ],
          },
          {
            criteria_display_id: 9,
            criteria_id: 12,
            criteria_text:
              "Have a known clinically significant gastric emptying abnormality, such as severe gastroparesis or gastric outlet obstruction",
            criteria_weight: "medium",
            match: "unmet",
            match_reference: "Clinical Notes",
            match_detail: [
              "No mention of any gastric emptying abnormalities or conditions such as gastroparesis or gastric outlet obstruction in the provided patient data (met: no)",
            ],
            exclusion_met: false,
            verified: "not-verified",
            notes: "",
            rating: 0,
            feedback: "",
            query_map: "117",
            queries: [
              {
                query_id: 117,
                query_heading: "Gastric Emptying Abnormality",
                query_text:
                  "Does the patient have a known clinically significant gastric emptying abnormality? (HINT: Examples include severe gastroparesis or gastric outlet obstruction, but any clinically significant condition affecting gastric emptying would qualify.)",
              },
            ],
          },
        ],
        gender: {
          criteria_text: "MALE, FEMALE, OTHER",
          match: "met",
          match_reference: "Demographic Details",
          match_detail: ["male"],
          exclusion_met: false,
          verified: "not-verified",
          notes: "",
        },
        minimum_age: {
          criteria_text: "45",
          match: "met",
          match_reference: "Demographic Details",
          match_detail: ["76"],
          exclusion_met: false,
          verified: "not-verified",
          notes: "",
        },
        maximum_age: {
          criteria_text: null,
          match: "met",
          match_reference: "Demographic Details",
          match_detail: ["76"],
          exclusion_met: false,
          verified: "not-verified",
          notes: "",
        },
      };
      setSmartmatchDetailData(mockupData);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch SmartMatch details");
    }
  };

  const volunteerInfoApi = async (info: string, relevantInfo: any = {}) => {
    if (!volunteerId || !orgId) {
      showErrorToast("Missing required parameters");
      return;
    }

    const payload = {
      volunteer_id: volunteerId as string,
      info: [info],
      relevant_info: relevantInfo,
      org_id: orgId as string,
    };

    try {
      // const responseData = await myVolunteersInfo(payload);
      const mockupData = {
        clinical_notes: [
          {
            clinical_notes_display_id: 5,
            clinical_notes_date: "2020-11-18 21:03:00",
            clinical_notes_text: "ER CALLED CARDIO CONSULT WITH DR. [NAME_1].",
          },
          {
            clinical_notes_display_id: 6,
            clinical_notes_date: "2020-11-20 17:35:00",
            clinical_notes_text:
              "DISCHARGE INSTRUCTIONS PROVIDED TO PT. PT VERBALIZED UNDERSTANDING FOR PRESCRIPTION ORDERS, \nCONTINUATION OF HOME MEDICATIONS AND STOPPAGE OF LOSARTAN PER MD'S INSTRUCTION. \n\nPT GIVEN THE INSULIN SLIDING SCALE PER MD'S REQUEST. \n\nEDUCATIONAL MATERIAL PROVIDED, ALL QUESTIONS AND CONCERNS ADDRESSED. \n\nIV CATHETER DC'D CATHETER INTACT, NO PHLEBITIS. \n\nTELE BOX REMOVED AND RETURNED TO TELE DEPT. \n\nPT SAFELY ESCORTED OUT OF UNIT VIA WHEELCHAIR. NO S/S OF DISTRESS.",
          },
          {
            clinical_notes_display_id: 3,
            clinical_notes_date: "2020-11-20 12:38:00",
            clinical_notes_text:
              "DR. [NAME_1] AND [NAME_2] AWARE OF RENAL PANEL VALUES. \n\nPER DR. [NAME_2]; PT OK FOR DC.",
          },
          {
            clinical_notes_display_id: 7,
            clinical_notes_date: "2020-11-20 13:00:00",
            clinical_notes_text:
              "[NAME_1] CATHETER DC'D, CATHETER INTACT. PT TOLERATE PROCEDURE WELL. \n\n\n\nPT VOIDED WELL POST-FOLEY REMOVAL.",
          },
          {
            clinical_notes_display_id: 1,
            clinical_notes_date: "2020-11-20 07:21:00",
            clinical_notes_text:
              "closing note\n\nendorsed care to day RN, no distress noted at this time",
          },
          {
            clinical_notes_display_id: 2,
            clinical_notes_date: "2020-11-19 19:30:00",
            clinical_notes_text:
              "Opening Shift Note\n\nAssumed care of patient, awake and alert.  No S/S of distress/SOB or pain.  Instructed on \nPOC and to call for assist PRN, will continue to monitor for changes Q1hr and PRN.",
          },
          {
            clinical_notes_display_id: 4,
            clinical_notes_date: "2020-11-18 22:30:00",
            clinical_notes_text:
              "Telemetry admit from ER\n\n[NAME_1] admitted to Telemetry unit after SBAR received.  Patient oriented to [NAME_2], primary RN, unit, room, bed, and unit policies regarding patient care and visiting \nhours. Patient now on continuous telemetry monitoring, tele box # 65 and telemetry reading \non arrival to unit is NSR 82. Patient placed on bedside oxygen, weighed by bedscale and \nencouraged to call if they need something. All questions and concerns addressed, patient \nverbalized understanding. \n\nNote:",
          },
        ],
        med_results: [
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODB50I",
            med_name: "SODIUM BICARBONATE 50ML VIAL 50 ML in D5W 5% 1,000 ML",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODB50I",
            med_name: "SODIUM BICARBONATE 50ML VIAL 50 ML in D5W 5% 1,000 ML",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODB50I",
            med_name: "SODIUM BICARBONATE 50ML VIAL 50 ML in D5W 5% 1,000 ML",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODZ10GM",
            med_name: "SODIUM ZIRCONIUM CYCL 10 GM PAK",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODZ10GM",
            med_name: "SODIUM ZIRCONIUM CYCL 10 GM PAK",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODZ10GM",
            med_name: "SODIUM ZIRCONIUM CYCL 10 GM PAK",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODZ10GM",
            med_name: "SODIUM ZIRCONIUM CYCL 10 GM PAK",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODZ10GM",
            med_name: "SODIUM ZIRCONIUM CYCL 10 GM PAK",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "CAR3125T",
            med_name: "CARVEDILOL 3.125 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ALL100T",
            med_name: "ALLOPURINOL 100 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "PANT40T",
            med_name: "PANTOPRAZOLE  40 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "PANT40T",
            med_name: "PANTOPRAZOLE  40 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INF2020",
            med_name: "INFLUENZA QUAD 2020-2021 0.5 ML SYRG",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "DEX50SY",
            med_name: "DEXTROSE (50%) 50ML SYRG",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSLANTI",
            med_name: "INSULIN LANTUS (GLARGINE) 1 /0.01ml (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "LEV50T",
            med_name: "LEVOTHYROXINE SODIUM 50 MCG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "LEV50T",
            med_name: "LEVOTHYROXINE SODIUM 50 MCG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "ACCTEST",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "INSREGI",
            med_name: "InsuLIN REG  1unit/0.01ml Soln (100units/ml)",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "FUR20I",
            med_name: "FUROSEMIDE 20 MG/2 ML VIAL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "FUR20I",
            med_name: "FUROSEMIDE 20 MG/2 ML VIAL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SEV800T",
            med_name: "SEVELAMER  800 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "DEX50SY",
            med_name: "DEXTROSE (50%) 50ML SYRG",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "CAL465AE",
            med_name: "CALCIUM GLUC 4.65meq/50ml D5AE 50 ML",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "FUR100I",
            med_name: "FUROSEMIDE 100 MG/10ML  VIAL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "FUR20I",
            med_name: "FUROSEMIDE 20 MG/2 ML VIAL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SEV800T",
            med_name: "SEVELAMER  800 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SEV800T",
            med_name: "SEVELAMER  800 MG TAB",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "SODB50I",
            med_name: "SODIUM BICARBONATE 8.4 % INJ 50ML VIAL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "HYD20I",
            med_name: "hydrALAZINE HCL 20 MG/ML VL",
            med_other_name: null,
            med_start_date: null,
            med_end_date: null,
            med_dosage: null,
            med_frequency: null,
            med_route: null,
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
          {
            med_code: "",
            med_name: "ACCU-CHEK COMFORT CURVE STRIP",
            med_other_name: null,
            med_start_date: "2020-11-19T17:35:00",
            med_end_date: null,
            med_dosage: "SCH STRIP",
            med_frequency: null,
            med_route: "VI",
            med_reason: null,
            med_category: null,
            med_status: null,
            med_intent: null,
            med_reference: null,
          },
        ],
        con_results: [
          {
            code_coding: "Hypothyroidism, unspecified",
            verification_status_coding: null,
            recorded_date: null,
            source_id: null,
            category: null,
            clinical_status_coding: null,
            onset_date_time: null,
          },
        ],
        dig_results: [],
        obs_results: [
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-1",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "123",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-2",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "141",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-3",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "72",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-4",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "140",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-5",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "123",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-6",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "72",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-7",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "74",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-8",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "61",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-9",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "119",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-10",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "76",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-11",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "114",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-12",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "57",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-13",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "70",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-14",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "139",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-15",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "70",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-16",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "70",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-17",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "155",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-18",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "115",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BPD",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_DIAS",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-19",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "67",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      display: "VS.BP",
                    },
                  ],
                },
              },
            ],
            code_coding: "BP_SYST",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605-20",
            category: "vital-signs",
            status: null,
            value_quantity_unit: null,
            value_quantity_code: null,
            value_quantity_value: "142",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "39156-5",
                      system: "http://loinc.org",
                      display: "Body mass index (BMI)",
                    },
                  ],
                },
                valueQuantity: {
                  code: "kg/m2",
                  unit: "kg/m2",
                  value: "30.0",
                  system: "http://unitsofmeasure.org",
                },
              },
              {
                code: {
                  coding: [
                    {
                      code: "8302-2",
                      system: "http://loinc.org",
                      display: "Body height",
                    },
                  ],
                },
                valueQuantity: {
                  code: "cm",
                  unit: "cm",
                  value: "172.72",
                  system: "http://unitsofmeasure.org",
                },
              },
              {
                code: {
                  coding: [
                    {
                      code: "29463-7",
                      system: "http://loinc.org",
                      display: "Body weight",
                    },
                  ],
                },
                valueQuantity: {
                  code: "kg",
                  unit: "kg",
                  value: "92.4",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Body mass index (BMI)",
            effective_date_time: null,
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605|21",
            category: "vital-signs",
            status: null,
            value_quantity_unit: "kg/m2",
            value_quantity_code: "kg/m2",
            value_quantity_value: "30.0",
            value_codeable_concept_coding: null,
          },
        ],
        lab_results: [
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "3094-0",
                      system: "http://loinc.org",
                      display: "Blood Urea Nitrogen",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "83",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Blood Urea Nitrogen",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_1",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "83",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "718-7",
                      system: "http://loinc.org",
                      display: "Hemoglobin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "10.2",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hemoglobin",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_2",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "10.2",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "3094-0",
                      system: "http://loinc.org",
                      display: "Blood Urea Nitrogen",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "79.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Blood Urea Nitrogen",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_3",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "79.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "789-8",
                      system: "http://loinc.org",
                      display: "Red Blood Cells",
                    },
                  ],
                },
                valueQuantity: {
                  code: "10^6/uL",
                  unit: "10^6/uL",
                  value: "3.61",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Red Blood Cells",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_4",
            category: "laboratory",
            status: null,
            value_quantity_unit: "10^6/uL",
            value_quantity_code: "10^6/uL",
            value_quantity_value: "3.61",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2777-1",
                      system: "http://loinc.org",
                      display: "Phosphorus",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "6.2",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Phosphorus",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_5",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "6.2",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "17861-6",
                      system: "http://loinc.org",
                      display: "Calcium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "8.1",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Calcium",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_6",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "8.1",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "53319-0",
                      system: "http://loinc.org",
                      display: "Urine Amorphous Crystal",
                    },
                  ],
                },
                valueQuantity: {
                  code: "/hpf",
                  unit: "/hpf",
                  value: "FEW",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Urine Amorphous Crystal",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_7",
            category: "laboratory",
            status: null,
            value_quantity_unit: "/hpf",
            value_quantity_code: "/hpf",
            value_quantity_value: "FEW",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "789-8",
                      system: "http://loinc.org",
                      display: "Red Blood Cells",
                    },
                  ],
                },
                valueQuantity: {
                  code: "10^6/uL",
                  unit: "10^6/uL",
                  value: "3.77",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Red Blood Cells",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_8",
            category: "laboratory",
            status: null,
            value_quantity_unit: "10^6/uL",
            value_quantity_code: "10^6/uL",
            value_quantity_value: "3.77",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2885-2",
                      system: "http://loinc.org",
                      display: "Total Protein",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "6.1",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Total Protein",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_9",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "6.1",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "4544-3",
                      system: "http://loinc.org",
                      display: "Hematocrit",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "32.9",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hematocrit",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_10",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "32.9",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "3094-0",
                      system: "http://loinc.org",
                      display: "Blood Urea Nitrogen",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "80.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Blood Urea Nitrogen",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_11",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "80.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2955-3",
                      system: "http://loinc.org",
                      display: "Sodium Urine",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "94.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Sodium Urine",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_12",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "94.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1751-7",
                      system: "http://loinc.org",
                      display: "Albumin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "2.7",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Albumin",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_13",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "2.7",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2823-3",
                      system: "http://loinc.org",
                      display: "Potassium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "5.4",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Potassium",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_14",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "5.4",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2823-3",
                      system: "http://loinc.org",
                      display: "Potassium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "4.2",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Potassium",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_15",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "4.2",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1975-2",
                      system: "http://loinc.org",
                      display: "Bilirubin, Total",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "0.5",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Bilirubin, Total",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_16",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "0.5",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1751-7",
                      system: "http://loinc.org",
                      display: "Albumin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "2.6",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Albumin",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_17",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "2.6",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "6768-6",
                      system: "http://loinc.org",
                      display: "Alkaline Phosphatase",
                    },
                  ],
                },
                valueQuantity: {
                  code: "U/L",
                  unit: "U/L",
                  value: "96",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Alkaline Phosphatase",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_18",
            category: "laboratory",
            status: null,
            value_quantity_unit: "U/L",
            value_quantity_code: "U/L",
            value_quantity_value: "96",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "3084-1",
                      system: "http://loinc.org",
                      display: "Uric Acid",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "3.5",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Uric Acid",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_19",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "3.5",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "34200-6",
                      system: "http://loinc.org",
                      display: "Nucleated Red Blood Cells %",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "0.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Nucleated Red Blood Cells %",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_20",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "0.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2951-2",
                      system: "http://loinc.org",
                      display: "Sodium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "136.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Sodium",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_21",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "136.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "34200-6",
                      system: "http://loinc.org",
                      display: "Nucleated Red Blood Cells %",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "0.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Nucleated Red Blood Cells %",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_22",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "0.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "718-7",
                      system: "http://loinc.org",
                      display: "Hemoglobin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "10.6",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hemoglobin",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_23",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "10.6",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2951-2",
                      system: "http://loinc.org",
                      display: "Sodium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "140",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Sodium",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_24",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "140",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "6768-6",
                      system: "http://loinc.org",
                      display: "Alkaline Phosphatase",
                    },
                  ],
                },
                valueQuantity: {
                  code: "U/L",
                  unit: "U/L",
                  value: "93.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Alkaline Phosphatase",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_25",
            category: "laboratory",
            status: null,
            value_quantity_unit: "U/L",
            value_quantity_code: "U/L",
            value_quantity_value: "93.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2885-2",
                      system: "http://loinc.org",
                      display: "Total Protein",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "5.9",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Total Protein",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_26",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "5.9",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2885-2",
                      system: "http://loinc.org",
                      display: "Total Protein",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "6.1",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Total Protein",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_27",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "6.1",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "34200-6",
                      system: "http://loinc.org",
                      display: "Nucleated Red Blood Cells %",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "0.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Nucleated Red Blood Cells %",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_28",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "0.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1751-7",
                      system: "http://loinc.org",
                      display: "Albumin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "2.7",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Albumin",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_29",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "2.7",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2160-0",
                      system: "http://loinc.org",
                      display: "Creatinine",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "4.44",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Creatinine",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_30",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "4.44",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2951-2",
                      system: "http://loinc.org",
                      display: "Sodium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "144.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Sodium",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_31",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "144.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2160-0",
                      system: "http://loinc.org",
                      display: "Creatinine",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "4.55",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Creatinine",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_32",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "4.55",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2075-0",
                      system: "http://loinc.org",
                      display: "Chloride",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "120.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Chloride",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_33",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "120.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1975-2",
                      system: "http://loinc.org",
                      display: "Bilirubin, Total",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "0.4",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Bilirubin, Total",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_34",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "0.4",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "789-8",
                      system: "http://loinc.org",
                      display: "Red Blood Cells",
                    },
                  ],
                },
                valueQuantity: {
                  code: "10^6/uL",
                  unit: "10^6/uL",
                  value: "3.77",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Red Blood Cells",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_35",
            category: "laboratory",
            status: null,
            value_quantity_unit: "10^6/uL",
            value_quantity_code: "10^6/uL",
            value_quantity_value: "3.77",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2345-7",
                      system: "http://loinc.org",
                      display: "Glucose",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "243",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Glucose",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_36",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "243",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "17861-6",
                      system: "http://loinc.org",
                      display: "Calcium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "8.5",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Calcium",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_37",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "8.5",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2823-3",
                      system: "http://loinc.org",
                      display: "Potassium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "5.7",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Potassium",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_38",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "5.7",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "718-7",
                      system: "http://loinc.org",
                      display: "Hemoglobin",
                    },
                  ],
                },
                valueQuantity: {
                  code: "g/dL",
                  unit: "g/dL",
                  value: "10.6",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hemoglobin",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_39",
            category: "laboratory",
            status: null,
            value_quantity_unit: "g/dL",
            value_quantity_code: "g/dL",
            value_quantity_value: "10.6",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2160-0",
                      system: "http://loinc.org",
                      display: "Creatinine",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "4.57",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Creatinine",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_40",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "4.57",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2345-7",
                      system: "http://loinc.org",
                      display: "Glucose",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "142.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Glucose",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_41",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "142.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "6768-6",
                      system: "http://loinc.org",
                      display: "Alkaline Phosphatase",
                    },
                  ],
                },
                valueQuantity: {
                  code: "U/L",
                  unit: "U/L",
                  value: "85.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Alkaline Phosphatase",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_42",
            category: "laboratory",
            status: null,
            value_quantity_unit: "U/L",
            value_quantity_code: "U/L",
            value_quantity_value: "85.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2345-7",
                      system: "http://loinc.org",
                      display: "Glucose",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "119.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Glucose",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_43",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "119.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "1975-2",
                      system: "http://loinc.org",
                      display: "Bilirubin, Total",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "0.6",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Bilirubin, Total",
            effective_date_time: "2020-11-19",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_44",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "0.6",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "17861-6",
                      system: "http://loinc.org",
                      display: "Calcium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "8.3",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Calcium",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_45",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "8.3",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "4544-3",
                      system: "http://loinc.org",
                      display: "Hematocrit",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "31.5",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hematocrit",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_46",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "31.5",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2888-6",
                      system: "http://loinc.org",
                      display: "Protein, Urine",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "162.7",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Protein, Urine",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_47",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "162.7",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2075-0",
                      system: "http://loinc.org",
                      display: "Chloride",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "110.0",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Chloride",
            effective_date_time: "2020-11-20",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_48",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "110.0",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "2075-0",
                      system: "http://loinc.org",
                      display: "Chloride",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mmol/L",
                  unit: "mmol/L",
                  value: "119",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Chloride",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_49",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mmol/L",
            value_quantity_code: "mmol/L",
            value_quantity_value: "119",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "4544-3",
                      system: "http://loinc.org",
                      display: "Hematocrit",
                    },
                  ],
                },
                valueQuantity: {
                  code: "%",
                  unit: "%",
                  value: "33.3",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Hematocrit",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_50",
            category: "laboratory",
            status: null,
            value_quantity_unit: "%",
            value_quantity_code: "%",
            value_quantity_value: "33.3",
            value_codeable_concept_coding: null,
          },
          {
            component: [
              {
                code: {
                  coding: [
                    {
                      code: "19123-9",
                      system: "http://loinc.org",
                      display: "Magnesium",
                    },
                  ],
                },
                valueQuantity: {
                  code: "mg/dL",
                  unit: "mg/dL",
                  value: "1.9",
                  system: "http://unitsofmeasure.org",
                },
              },
            ],
            code_coding: "Magnesium",
            effective_date_time: "2020-11-18",
            source_id:
              "ab6171e38099efcac050377ceaf5d09d58471db084b9f72950c3b46d568f9605_51",
            category: "laboratory",
            status: null,
            value_quantity_unit: "mg/dL",
            value_quantity_code: "mg/dL",
            value_quantity_value: "1.9",
            value_codeable_concept_coding: null,
          },
        ],
        care_plan_results: [],
        doc_results: [],
        procedure_results: [],
        allergy_results: [],
      };
      if (info === "demographic") {
        setDemographicData(mockupData);
      } else if (info === "data") {
        setNotesData(mockupData);
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to fetch volunteer info");
    }
  };

  const smartmatchStageStatusUpdateApi = async (
    stageId: string,
    stageStatusId: string
  ) => {
    if (!orgId || !nctId || !volunteerId) {
      showErrorToast("Missing required parameters");
      return;
    }

    setLoaded(false);
    let payload: any = {
      org_id: orgId as string,
      nct_id: nctId as string,
      job_id: jobId,
      volunteer_id: volunteerId as string,
      stage_id: stageId,
      stage_status_id: stageStatusId,
      version_id: eligibilityVersionId,
    };

    if (!stageStatusId) {
      payload = { ...payload, reset_stage_status: true };
    }

    try {
      const responseData = await smartmatchStageStatusUpdate(payload);
      showSuccessToast(responseData?.message || "Status updated successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update status");
    } finally {
      setLoaded(true);
    }
  };

  // Event handlers
  const handleExpandRow = (criteriaId: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [criteriaId]: !prev[criteriaId],
    }));
  };

  const handleProfileModalOpen = async () => {
    await volunteerInfoApi("demographic", {});
    setProfileOpen(true);
  };

  const handleChangeVerifiedCheckbox = (key: string, value: string) => {
    setVerifiedStatus({ ...verifiedStatus, [key]: value });
  };

  const handleChangeNotes = (key: string, value: string) => {
    setNotes({ ...notes, [key]: value });
  };

  const handleChangeRating = (key: string, newRating: number) => {
    const ratingValue = newRating ? parseInt(newRating.toString(), 10) : 0;
    setRatings({ ...ratings, [key]: ratingValue });
  };

  const handleOpenFeedbackModal = (key: string) => {
    setFeedbackKey(key);
    setFeedbackOpen(true);
  };

  const handleOpenQueryInfoModal = (item: any) => {
    setQueryInfo(item);
    setQueryInfoOpen(true);
  };

  const handleOpenWeightInfoModal = () => {
    setWeightInfoOpen(true);
  };

  const getWeight = (criteriaWeight: number) => {
    return weightOptions.find(
      (option) => option.id === criteriaWeight.toString()
    );
  };

  const handleChangeSave = async () => {
    if (!orgId || !nctId || !volunteerId) {
      showErrorToast("Missing required parameters");
      return;
    }

    setIsSaving(true);

    const gender = {
      verified: verifiedStatus["gender"],
      notes: notes["gender"] || "",
    };
    const maxAge = {
      verified: verifiedStatus["maximum_age"],
      notes: notes["maximum_age"] || "",
    };
    const minAge = {
      verified: verifiedStatus["minimum_age"],
      notes: notes["minimum_age"] || "",
    };

    const inclusionCriteria: any[] = [];
    const exclusionCriteria: any[] = [];

    Object.entries(notes).forEach(([key, value]) => {
      if (key.includes("inclusion")) {
        const criteria_id = key.split("-")[1];
        inclusionCriteria.push({
          criteria_id: parseInt(criteria_id),
          verified: verifiedStatus[key],
          notes: value || "",
          rating: ratings[key] || 0,
          feedback: feedbacks[key] || "",
        });
      } else if (key.includes("exclusion")) {
        const criteria_id = key.split("-")[1];
        exclusionCriteria.push({
          criteria_id: parseInt(criteria_id),
          verified: verifiedStatus[key],
          notes: value || "",
          rating: ratings[key] || 0,
          feedback: feedbacks[key] || "",
        });
      }
    });

    const updatedData = {
      org_id: orgId as string,
      nct_id: nctId as string,
      job_id: jobId,
      volunteer_id: volunteerId as string,
      version_id: eligibilityVersionId,
      smart_match_details: {
        gender,
        maximum_age: maxAge,
        minimum_age: minAge,
        exclusion: exclusionCriteria,
        inclusion: inclusionCriteria,
      },
    };

    try {
      const responseData = await smartmatchDetail(updatedData);
      setSmartmatchDetailData(responseData);
      if ("smart_match_score" in responseData) {
        setSmartMatchScore(responseData?.smart_match_score);
      }
      showSuccessToast("Data saved successfully");
    } catch (err: any) {
      showErrorToast(err.message || "Failed to save data");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeSaveAndNext = async () => {
    if (!orgId || !nctId || !volunteerId) {
      showErrorToast("Missing required parameters");
      return;
    }

    try {
      setIsSavingAndNexting(true);
      await handleChangeSave();

      const payload = {
        org_id: orgId as string,
        job_id: jobId,
        nct_id: nctId as string,
        get_next_volunteer_id: volunteerId as string,
      };

      const response = await smartmatchTrialDashboard(payload);
      router.push(
        `/my-trials/details/${response?.nct_id}/${response?.org_id}/${response?.job_id}/${response?.version_id}/${response?.volunteer_id}`
      );
    } catch (error: any) {
      showErrorToast(error.message || "Failed to save and navigate");
    } finally {
      setIsSavingAndNexting(false);
    }
  };

  // Effects
  useEffect(() => {
    const handleResize = () => {
      setWindowHeight(window.innerHeight);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (nctId && orgId && jobId && eligibilityVersionId && volunteerId) {
        setLoaded(false);
        await smartmatchDetailApi();
        await volunteerInfoApi("data", {
          nct_id: nctId,
          version_id: eligibilityVersionId,
        });
        setLoaded(true);
      } else {
        showErrorToast("Invalid parameters. Cannot fetch SmartMatch details.");
      }
    };
    fetchData();
  }, [nctId, orgId, jobId, eligibilityVersionId, volunteerId]);

  useEffect(() => {
    if (smartmatchDetailData) {
      setSmartMatchScore(smartmatchDetailData?.smart_match_score || 0);
      setCurrentStageStatus(smartmatchDetailData?.stage_status_id || "");
      setStageStatuses(
        smartmatchDetailData?.smart_match_workflow?.smart_match?.stage_status ||
          {}
      );

      // Initialize verified data
      const initVerifiedData: Record<string, string> = {
        gender: smartmatchDetailData?.gender?.verified || "not-verified",
        minimum_age:
          smartmatchDetailData?.minimum_age?.verified || "not-verified",
        maximum_age:
          smartmatchDetailData?.maximum_age?.verified || "not-verified",
      };

      const initNotes: Record<string, string> = {
        gender: smartmatchDetailData?.gender?.notes || "",
        minimum_age: smartmatchDetailData?.minimum_age?.notes || "",
        maximum_age: smartmatchDetailData?.maximum_age?.notes || "",
      };

      const initRatings: Record<string, number> = {};
      const initFeedbacks: Record<string, string> = {};

      smartmatchDetailData?.inclusion?.forEach((item: any) => {
        initVerifiedData[`inclusion-${item?.criteria_id}`] =
          item?.verified || "not-verified";
        initNotes[`inclusion-${item?.criteria_id}`] = item?.notes || "";
        initRatings[`inclusion-${item?.criteria_id}`] = item?.rating || 0;
        initFeedbacks[`inclusion-${item?.criteria_id}`] = item?.feedback || "";
      });

      smartmatchDetailData?.exclusion?.forEach((item: any) => {
        initVerifiedData[`exclusion-${item?.criteria_id}`] =
          item?.verified || "not-verified";
        initNotes[`exclusion-${item?.criteria_id}`] = item?.notes || "";
        initRatings[`exclusion-${item?.criteria_id}`] = item?.rating || 0;
        initFeedbacks[`exclusion-${item?.criteria_id}`] = item?.feedback || "";
      });

      setVerifiedStatus(initVerifiedData);
      setNotes(initNotes);
      setRatings(initRatings);
      setFeedbacks(initFeedbacks);
    }
  }, [smartmatchDetailData]);

  // Close status dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(event.target as Node)
      ) {
        setStatusDropdownOpen(false);
      }
    }
    if (statusDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [statusDropdownOpen]);

  const handleStatusSelect = async (newValue: string) => {
    if (newValue === currentStageStatus) {
      setStatusDropdownOpen(false);
      return;
    }
    setStatusSaving(true);
    try {
      setCurrentStageStatus(newValue);
      await smartmatchStageStatusUpdateApi("smart_match", newValue);
      setStatusDropdownOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update status");
    } finally {
      setStatusSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const breadcrumbLinks = [
    { title: "Pre Screening", to: "/my-protocols" },
    { title: nctId as string },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />
        <div className="min-w-[800px]">
          <div className="grid grid-cols-12 gap-4">
            {/* Header Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex flex-col">
                {smartmatchDetailData?.display_name && (
                  <div className="flex flex-row">
                    <h1 className="text-base font-bold flex items-center whitespace-nowrap overflow-hidden text-ellipsis">
                      {smartmatchDetailData?.display_name}
                    </h1>
                    {smartmatchDetailData?.volunteer_id &&
                      smartmatchDetailData?.org_name && (
                        <span className="text-xs flex items-center ml-1 break-words">
                          (ID:{smartmatchDetailData?.volunteer_id})
                          (Organization:
                          {smartmatchDetailData?.org_name})
                        </span>
                      )}
                  </div>
                )}
                {smartmatchDetailData?.volunteer_age &&
                  smartmatchDetailData?.volunteer_gender && (
                    <div className="flex flex-row items-center">
                      <span className="text-md font-normal">Age: </span>
                      <span className="text-md font-semibold">
                        {smartmatchDetailData?.volunteer_age}
                      </span>
                      <span className="text-md font-normal ml-6">Gender: </span>
                      <span className="text-md font-semibold">
                        {smartmatchDetailData?.volunteer_gender}
                      </span>
                      <Button
                        variant="tertiary"
                        title="Profile"
                        className="ml-6"
                        onClick={handleProfileModalOpen}
                      />
                    </div>
                  )}
              </div>
            </div>

            {/* Score and Status Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex flex-col space-y-3 mt-2">
                <div className="flex flex-col lg:flex-row space-y-1 lg:space-y-0 lg:space-x-1 items-center justify-center">
                  <div className="flex flex-row">
                    <span className="text-sm font-normal">
                      SmartMatch Score: <strong>{smartMatchScore}</strong>
                    </span>
                  </div>
                  <div className="flex flex-row items-center">
                    <span className="text-sm font-normal">Status:</span>
                    <div
                      className="ml-2 min-w-[180px] relative"
                      ref={statusDropdownRef}
                    >
                      <button
                        type="button"
                        className={`w-full flex items-center justify-between px-2 py-1 rounded-lg bg-white focus:ring-2 focus:ring-blue-400 focus:outline-none transition min-h-[38px] ${
                          statusDropdownOpen ? "ring-2 ring-blue-400" : ""
                        }`}
                        onClick={() =>
                          !statusSaving && setStatusDropdownOpen((v) => !v)
                        }
                        disabled={statusSaving}
                        tabIndex={0}
                      >
                        <span>
                          <Chip
                            status={
                              stageStatuses[currentStageStatus]
                                ?.stage_status_type || "not_started"
                            }
                            label={
                              currentStageStatus
                                ? stageStatuses[currentStageStatus]
                                    ?.stage_status_title || "Unknown Status"
                                : "No Status Assigned"
                            }
                          />
                        </span>
                        <span className="ml-2 flex items-center">
                          {statusSaving ? (
                            <LoadingOutlined className="animate-spin" />
                          ) : (
                            <CaretDownOutlined
                              className={`transition-transform ${
                                statusDropdownOpen ? "rotate-180" : ""
                              }`}
                            />
                          )}
                        </span>
                      </button>
                      {statusDropdownOpen && !statusSaving && (
                        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-2 max-h-60 overflow-auto animate-fade-in">
                          <button
                            type="button"
                            className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 focus:bg-gray-100 transition text-left ${
                              currentStageStatus === "" ? "bg-blue-50" : ""
                            }`}
                            onClick={() => handleStatusSelect("")}
                            tabIndex={0}
                          >
                            <Chip status="not_started" label="None" />
                          </button>
                          {Object.entries(stageStatuses).map(
                            ([key, status]: [string, any]) => (
                              <button
                                key={key}
                                type="button"
                                className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 focus:bg-gray-100 transition text-left ${
                                  currentStageStatus === key ? "bg-blue-50" : ""
                                }`}
                                onClick={() => handleStatusSelect(key)}
                                tabIndex={0}
                              >
                                <Chip
                                  status={
                                    status?.stage_status_type || "not_started"
                                  }
                                  label={
                                    status?.stage_status_title ||
                                    "Unknown Status"
                                  }
                                />
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Section */}
            <div className="col-span-12 lg:col-span-4 flex flex-col justify-center">
              <div className="flex space-x-2 justify-end w-full">
                <Button
                  variant="tertiary"
                  title="Save"
                  onClick={handleChangeSave}
                  disabled={isSaving || isSavingAndNexting}
                  endIcon={isSaving ? <LoadingOutlined /> : undefined}
                />
                <Button
                  variant="secondary"
                  title="Save & Next"
                  onClick={handleChangeSaveAndNext}
                  disabled={isSaving || isSavingAndNexting}
                  endIcon={isSavingAndNexting ? <LoadingOutlined /> : undefined}
                />
              </div>
              <div className="flex flex-col space-y-1 justify-end w-full mt-2">
                {smartmatchDetailData?.last_updated_user_name &&
                  smartmatchDetailData?.last_updated_display_date && (
                    <div className="flex flex-row justify-end w-full">
                      <span className="text-xs inline">Last Updated: </span>
                      <span className="text-xs inline">
                        {`${smartmatchDetailData?.last_updated_user_name} ${smartmatchDetailData?.last_updated_display_date}`}
                      </span>
                    </div>
                  )}
              </div>
            </div>

            {/* Main Content Section */}
            <div
              className="col-span-12 lg:col-span-8"
              style={{
                maxHeight: `${windowHeight * 1.2}px`,
                overflowY: "auto",
              }}
            >
              {/* Inclusion Criteria */}
              <div className="mb-4">
                <h2 className="text-md font-bold mb-2">Inclusion Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[4.17%]"></div>
                    <div className="w-[8.33%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Weights
                      </span>
                      <button
                        onClick={handleOpenWeightInfoModal}
                        className="ml-1"
                      >
                        <InfoCircleOutlined />
                      </button>
                    </div>
                    <div className="w-[33.33%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Inclusion Criteria
                      </span>
                    </div>
                    <div className="w-[37.5%] flex items-center">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[16.67%] flex items-center justify-center">
                      <span className="text-sm font-bold text-[#212121]">
                        Evaluation
                      </span>
                    </div>
                  </div>
                </div>

                {smartmatchDetailData?.inclusion ? (
                  smartmatchDetailData.inclusion.map((item: any) => (
                    <MainCard
                      key={item?.criteria_display_id}
                      className="p-[20px] my-1"
                      border={true}
                    >
                      <div className="flex font-normal text-sm">
                        <div className="w-[4.17%] flex items-center">
                          <button
                            onClick={() => handleExpandRow(item?.criteria_id)}
                          >
                            {expandedRows[item?.criteria_id] ? (
                              <DownOutlined className="text-xs" />
                            ) : (
                              <RightOutlined className="text-xs" />
                            )}
                          </button>
                        </div>

                        <div className="w-[8.33%] pt-1 flex items-center">
                          <Chip
                            label={getWeight(item?.criteria_weight)?.label}
                            className="text-xs"
                            style={{
                              backgroundColor: getWeight(item?.criteria_weight)
                                ?.backgroundColor,
                              color: getWeight(item?.criteria_weight)?.color,
                              borderRadius: getWeight(item?.criteria_weight)
                                ?.borderRadius,
                            }}
                          />
                        </div>

                        <div className="w-[33.33%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {item?.criteria_display_id}.{item?.criteria_text}
                            </p>
                            {expandedRows[item?.criteria_id] && (
                              <div className="relative mt-4 pr-4">
                                <button
                                  className="absolute right-3 top-[-10px] z-10"
                                  onClick={() => {
                                    setEditableNotes({
                                      ...editableNotes,
                                      [`inclusion-${item?.criteria_id}`]: true,
                                    });
                                  }}
                                >
                                  <EditOutlined />
                                </button>
                                <TextField
                                  fullWidth
                                  multiple
                                  placeholder="Notes"
                                  rows={2}
                                  value={
                                    notes[`inclusion-${item?.criteria_id}`] ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    handleChangeNotes(
                                      `inclusion-${item?.criteria_id}`,
                                      e.target.value
                                    )
                                  }
                                  className={
                                    editableNotes[
                                      `inclusion-${item?.criteria_id}`
                                    ]
                                      ? "bg-white"
                                      : "bg-transparent"
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="w-[37.5%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {Array.isArray(item?.match_detail)
                                ? item.match_detail.map(
                                    (line: string, idx: number) => (
                                      <React.Fragment key={idx}>
                                        {line}
                                        <br />
                                      </React.Fragment>
                                    )
                                  )
                                : item?.match_detail}
                            </p>
                            <div className="flex justify-between items-center mt-1">
                              <div className="flex">
                                <div className="flex">
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `inclusion-${item?.criteria_id}`,
                                        1
                                      )
                                    }
                                    className={`px-2 py-1 ${
                                      ratings[
                                        `inclusion-${item?.criteria_id}`
                                      ] === 1
                                        ? "bg-green-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={"/images/Portal/Icons/thumbs-up.png"}
                                      alt="thumb-up"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `inclusion-${item?.criteria_id}`,
                                        -1
                                      )
                                    }
                                    className={`ml-2 px-2 py-1 ${
                                      ratings[
                                        `inclusion-${item?.criteria_id}`
                                      ] === -1
                                        ? "bg-red-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/thumbs-down.png"
                                      }
                                      alt="thumb-down"
                                      width={16}
                                      height={16}
                                      className="w-[16px] h-[16px]"
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleOpenFeedbackModal(
                                        `inclusion-${item?.criteria_id}`
                                      )
                                    }
                                    className="ml-2 px-2 py-1"
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/feedback-icon.png"
                                      }
                                      alt="feedback-icon"
                                      width={16}
                                      height={16}
                                      className="w-[16px] h-[16px]"
                                    />
                                  </button>
                                </div>
                              </div>
                              <button
                                onClick={() => handleOpenQueryInfoModal(item)}
                              >
                                <InfoCircleOutlined />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="w-[16.67%] pt-1 flex justify-center items-center">
                          <VerifiedDropdown
                            initialValue={
                              item?.verified &&
                              item?.verified !== "not-verified"
                                ? item?.verified
                                : item?.match
                            }
                            value={
                              verifiedStatus[`inclusion-${item?.criteria_id}`]
                            }
                            onChange={(newValue: string) =>
                              handleChangeVerifiedCheckbox(
                                `inclusion-${item?.criteria_id}`,
                                newValue
                              )
                            }
                            evaluationOptions={evaluationOptions}
                            isExclusion={false}
                          />
                        </div>
                      </div>
                    </MainCard>
                  ))
                ) : (
                  <div className="text-center py-4 text-sm">
                    No Data Available
                  </div>
                )}
              </div>

              {/* Exclusion Criteria */}
              <div className="mt-8">
                <h2 className="text-md font-bold mb-2">Exclusion Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[4.17%]"></div>
                    <div className="w-[8.33%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Weights
                      </span>
                    </div>
                    <div className="w-[33.33%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Exclusion Criteria
                      </span>
                    </div>
                    <div className="w-[37.5%]">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[16.67%]">
                      <span className="text-sm font-bold text-[#212121] text-center">
                        Evaluation
                      </span>
                    </div>
                  </div>
                </div>

                {smartmatchDetailData?.exclusion ? (
                  smartmatchDetailData.exclusion.map((item: any) => (
                    <MainCard
                      key={item?.criteria_display_id}
                      className="p-[20px] my-1"
                      border={true}
                    >
                      <div className="flex font-normal text-sm">
                        <div className="w-[4.17%] flex items-center">
                          <button
                            onClick={() => handleExpandRow(item?.criteria_id)}
                          >
                            {expandedRows[item?.criteria_id] ? (
                              <DownOutlined className="text-xs" />
                            ) : (
                              <RightOutlined className="text-xs" />
                            )}
                          </button>
                        </div>

                        <div className="w-[8.33%] pt-1 flex items-center">
                          <Chip
                            label={getWeight(item?.criteria_weight)?.label}
                            className="text-xs"
                            style={{
                              backgroundColor: getWeight(item?.criteria_weight)
                                ?.backgroundColor,
                              color: getWeight(item?.criteria_weight)?.color,
                              borderRadius: getWeight(item?.criteria_weight)
                                ?.borderRadius,
                            }}
                          />
                        </div>

                        <div className="w-[33.33%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {item?.criteria_display_id}.{item?.criteria_text}
                            </p>
                            {expandedRows[item?.criteria_id] && (
                              <div className="relative mt-4 pr-4">
                                <button
                                  className="absolute right-3 top-[-10px] z-10"
                                  onClick={() => {
                                    setEditableNotes({
                                      ...editableNotes,
                                      [`exclusion-${item?.criteria_id}`]: true,
                                    });
                                  }}
                                >
                                  <EditOutlined />
                                </button>
                                <TextField
                                  fullWidth
                                  multiple
                                  placeholder="Notes"
                                  rows={2}
                                  value={
                                    notes[`exclusion-${item?.criteria_id}`] ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    handleChangeNotes(
                                      `exclusion-${item?.criteria_id}`,
                                      e.target.value
                                    )
                                  }
                                  className={
                                    editableNotes[
                                      `exclusion-${item?.criteria_id}`
                                    ]
                                      ? "bg-white"
                                      : "bg-transparent"
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="w-[37.5%] pt-1">
                          <div>
                            <p
                              className={`${
                                expandedRows[item?.criteria_id]
                                  ? ""
                                  : "line-clamp-3"
                              } pr-2`}
                            >
                              {Array.isArray(item?.match_detail)
                                ? item.match_detail.map(
                                    (line: string, idx: number) => (
                                      <React.Fragment key={idx}>
                                        {line}
                                        <br />
                                      </React.Fragment>
                                    )
                                  )
                                : item?.match_detail}
                            </p>
                            <div className="flex justify-between items-center mt-1">
                              <div className="flex">
                                <div className="flex">
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `exclusion-${item?.criteria_id}`,
                                        1
                                      )
                                    }
                                    className={`px-2 py-1 ${
                                      ratings[
                                        `exclusion-${item?.criteria_id}`
                                      ] === 1
                                        ? "bg-green-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={"/images/Portal/Icons/thumbs-up.png"}
                                      alt="thumb-up"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleChangeRating(
                                        `exclusion-${item?.criteria_id}`,
                                        -1
                                      )
                                    }
                                    className={`ml-2 px-2 py-1 ${
                                      ratings[
                                        `exclusion-${item?.criteria_id}`
                                      ] === -1
                                        ? "bg-red-100"
                                        : ""
                                    }`}
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/thumbs-down.png"
                                      }
                                      alt="thumb-down"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleOpenFeedbackModal(
                                        `exclusion-${item?.criteria_id}`
                                      )
                                    }
                                    className="ml-2 px-2 py-1"
                                  >
                                    <Image
                                      src={
                                        "/images/Portal/Icons/feedback-icon.png"
                                      }
                                      alt="feedback-icon"
                                      width={16}
                                      height={16}
                                    />
                                  </button>
                                </div>
                              </div>
                              <button
                                onClick={() => handleOpenQueryInfoModal(item)}
                              >
                                <InfoCircleOutlined />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="w-[16.67%] pt-1 flex justify-center items-center">
                          <VerifiedDropdown
                            initialValue={
                              item?.verified &&
                              item?.verified !== "not-verified"
                                ? item?.verified
                                : item?.match
                            }
                            value={
                              verifiedStatus[`exclusion-${item?.criteria_id}`]
                            }
                            onChange={(newValue: string) =>
                              handleChangeVerifiedCheckbox(
                                `exclusion-${item?.criteria_id}`,
                                newValue
                              )
                            }
                            evaluationOptions={evaluationOptions}
                            isExclusion={true}
                          />
                        </div>
                      </div>
                    </MainCard>
                  ))
                ) : (
                  <div className="text-center py-4 text-sm">
                    No Data Available
                  </div>
                )}
              </div>

              {/* Basic Criteria */}
              <div className="mt-8">
                <h2 className="text-md font-bold mb-2">Basic Criteria</h2>
                <div className="border-t border-b border-gray-200 py-2 px-5 bg-[#F6F6F6]">
                  <div className="flex">
                    <div className="w-[20.83%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Eligibility Criteria
                      </span>
                    </div>
                    <div className="w-[25%]">
                      <span className="text-sm font-bold text-[#212121]">
                        SmartMatch Details
                      </span>
                    </div>
                    <div className="w-[20.83%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Evaluation
                      </span>
                    </div>
                    <div className="w-[33.34%]">
                      <span className="text-sm font-bold text-[#212121]">
                        Notes
                      </span>
                    </div>
                  </div>
                </div>

                {["gender", "minimum_age", "maximum_age"].map((field) => (
                  <MainCard key={field} className="my-1 p-[20px]" border={true}>
                    <div className="flex">
                      <div className="w-[20.83%] flex items-center">
                        <span className="text-sm font-medium">
                          {field
                            .split("_")
                            .map(
                              (word) =>
                                word.charAt(0).toUpperCase() + word.slice(1)
                            )
                            .join(" ")}
                          : {smartmatchDetailData?.[field]?.criteria_text}
                        </span>
                      </div>

                      <div className="w-[25%] flex items-center">
                        <span className="text-sm">
                          {smartmatchDetailData?.[field]?.match_reference}
                          {smartmatchDetailData?.[field]?.match_reference &&
                            smartmatchDetailData?.[field]?.match_detail &&
                            ": "}
                          {smartmatchDetailData?.[field]?.match_detail}
                        </span>
                      </div>

                      <div className="w-[20.83%] flex items-center">
                        <VerifiedDropdown
                          initialValue={
                            smartmatchDetailData?.[field]?.verified &&
                            smartmatchDetailData?.[field]?.verified !==
                              "not-verified"
                              ? smartmatchDetailData?.[field]?.verified
                              : smartmatchDetailData?.[field]?.match
                          }
                          value={verifiedStatus[field]}
                          onChange={(newValue: string) =>
                            handleChangeVerifiedCheckbox(field, newValue)
                          }
                          evaluationOptions={evaluationOptions}
                          isExclusion={false}
                        />
                      </div>

                      <div className="w-[33.34%]">
                        <div className="relative py-2">
                          <button
                            className="absolute right-[-5px] top-2 z-10"
                            onClick={() => {
                              setEditableNotes({
                                ...editableNotes,
                                [field]: true,
                              });
                            }}
                          >
                            <EditOutlined />
                          </button>
                          <TextField
                            fullWidth
                            multiple
                            label="Notes"
                            rows={2}
                            value={notes[field] || ""}
                            onChange={(e) =>
                              handleChangeNotes(field, e.target.value)
                            }
                            className={
                              editableNotes[field]
                                ? "bg-gray-50"
                                : "bg-transparent"
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </MainCard>
                ))}
              </div>
            </div>

            {/* Patient Information Section */}
            <div className="col-span-12 lg:col-span-4">
              <MainCard
                className="relative w-full p-[5px] flex-1"
                border={true}
              >
                <div className="p-4">
                  <Ehr
                    orgId={orgId as string}
                    selectedVid={volunteerId as string}
                    notesData={notesData}
                  />
                </div>
              </MainCard>
            </div>
          </div>

          {/* Modals */}
          <ProfileModal
            selectedVid={volunteerId as string}
            profileOpen={profileOpen}
            setProfileOpen={setProfileOpen}
            demographicData={demographicData}
          />
          <FeedbackModal
            open={feedbackOpen}
            setOpen={setFeedbackOpen}
            feedbacks={feedbacks}
            setFeedbacks={setFeedbacks}
            feedbackKey={feedbackKey}
          />
          <QueryInfoModal
            open={queryInfoOpen}
            setOpen={setQueryInfoOpen}
            criteria={queryInfo}
          />
          <WeightInfoModal open={weightInfoOpen} setOpen={setWeightInfoOpen} />
        </div>
      </MainCard>
    </div>
  );
};

export default SmartMatchDetailPage;
