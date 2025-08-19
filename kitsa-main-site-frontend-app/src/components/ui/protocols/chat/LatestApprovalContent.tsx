"use client";
import React from "react";

export default function LatestApproveContent() {
  return (
    <>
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

        <div className="space-y-4 text-sm leading-relaxed">
          <div>
            <strong className="text-gray-900">INCLUSION CRITERIA:</strong>
          </div>
          <p className="text-gray-900 mb-2">
            Participants are eligible to be included in the study only if all of
            the following criteria apply:
          </p>
          <ul className="list-disc list-inside space-y-1 text-gray-900">
            <li>
              Male or female participants aged 55 to 85 years, inclusive, at the
              time of signing the informed consent form.
            </li>
            <li>
              Capable of providing written informed consent, which includes
              compliance with the requirements and restrictions listed in the
              informed consent form and protocol.
            </li>
            <li>
              Clinical Dementia Rating (CDR) Global Score of 0.5 (mild cognitive
              impairment) or 1.0 (mild dementia) at screening.
            </li>
            <li>
              Mini-Mental State Examination (MMSE) score between 20 and 26,
              inclusive, at screening.
            </li>
            <li>
              Cognitive impairment consistent with Alzheimer&apos;s disease
              pathophysiology, as determined by the investigator.
            </li>
            <li>
              Availability of a reliable and capable study partner who has
              frequent contact with the participant (defined as at least 10
              hours per week), can accompany the participant to all clinic
              visits, can provide accurate information about the
              participant&apos;s cognitive and functional abilities, and is
              willing to participate in the study and provide written informed
              consent.
            </li>
            <li>
              Medically stable based on clinical judgment of the investigator,
              with no clinically significant abnormalities in medical history,
              physical examination, vital signs, or laboratory tests at
              screening that would interfere with study participation.
            </li>
            <li>
              Stable doses of all chronic medications for at least 90 days prior
              to screening, with no anticipated changes during the study period.
            </li>
            <li>
              Willing and able to comply with scheduled visits, treatment plan,
              laboratory tests, and other study procedures.
            </li>
            <li>
              Able to self-inject study medication or have a caregiver who can
              reliably administer subcutaneous injections.
            </li>
          </ul>

          <div>
            <strong className="text-gray-900">EXCLUSION CRITERIA:</strong>
          </div>
          <p className="text-gray-900 mb-2">
            Participants are excluded from the study if any of the following
            criteria apply:
          </p>
          <ul className="list-disc list-inside space-y-1 text-gray-900">
            <li>
              Body Mass Index (BMI) less than 20 kg/m² or greater than 40 kg/m²
              at screening.
            </li>
            <li>
              Unintentional weight loss of greater than 10% of body weight
              within 6 months prior to screening.
            </li>
            <li>
              Type 1 diabetes mellitus or use of insulin for treatment of
              diabetes within 90 days prior to screening.
            </li>
            <li>
              Use of GLP-1 receptor agonists (e.g., exenatide, dulaglutide,
              semaglutide) or DPP-4 inhibitors within 90 days prior to
              screening.
            </li>
            <li>
              History of diabetic ketoacidosis, acute or chronic pancreatitis,
              or gastroparesis.
            </li>
            <li>
              Known severe gastroesophageal reflux disease (GERD) requiring
              daily prescription therapy.
            </li>
            <li>
              History of inflammatory bowel disease or other severe
              gastrointestinal disease that may affect drug absorption.
            </li>
            <li>
              Personal or family history of medullary thyroid carcinoma (MTC) or
              personal history of Multiple Endocrine Neoplasia syndrome type 2
              (MEN 2).
            </li>
            <li>
              Calcitonin level greater than or equal to 50 ng/L at screening.
            </li>
            <li>
              Estimated glomerular filtration rate (eGFR) less than 30
              mL/min/1.73m² at screening, calculated using the CKD-EPI equation.
            </li>
            <li>
              Myocardial infarction, unstable angina, stroke, or transient
              ischemic attack within 6 months prior to screening.
            </li>
            <li>
              New York Heart Association (NYHA) Class III or IV heart failure.
            </li>
            <li>
              Uncontrolled hypertension defined as systolic blood pressure
              greater than 180 mmHg or diastolic blood pressure greater than 105
              mmHg at screening.
            </li>
            <li>
              Diagnosis of significant neurological disease other than
              Alzheimer&apos;s disease that may affect cognition, including but
              not limited to Parkinson&apos;s disease, vascular dementia, normal
              pressure hydrocephalus, progressive supranuclear palsy, or
              Huntington&apos;s disease.
            </li>
            <li>
              Current diagnosis of major depressive disorder with a Geriatric
              Depression Scale (GDS) score greater than 10 at screening.
            </li>
            <li>
              History of suicide attempt within 2 years prior to screening or
              current suicidal ideation with intent.
            </li>
            <li>
              Treatment with anti-amyloid antibodies (e.g., aducanumab,
              lecanemab) within 6 months prior to screening.
            </li>
            <li>
              Participation in another interventional clinical trial within 90
              days prior to screening.
            </li>
            <li>Prior treatment with liraglutide for any indication.</li>
            <li>Hemoglobin less than 10 g/dL at screening.</li>
            <li>
              ALT or AST greater than 3 times the upper limit of normal at
              screening.
            </li>
            <li>
              Total bilirubin greater than 2 times the upper limit of normal at
              screening, unless Gilbert&apos;s syndrome is documented.
            </li>
            <li>
              Women of childbearing potential who are pregnant, breastfeeding,
              or planning to become pregnant during the study period.
            </li>
            <li>
              Known hypersensitivity to liraglutide or any of its components.
            </li>
            <li>
              Active malignancy or history of malignancy within 5 years prior to
              screening, except adequately treated basal cell or squamous cell
              skin cancer or in situ cervical cancer.
            </li>
            <li>
              Any condition that, in the opinion of the investigator, would
              interfere with study participation or pose an unacceptable risk to
              the participant.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
