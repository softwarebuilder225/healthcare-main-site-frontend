"use client";

import PreScreeningMain from "./PreScreening/Main";
import PreScreeningPatientRecruitment from "./PreScreening/PatientRecruitment";
import PreScreeningDayZero from "./PreScreening/DayZero";

import ARKClinicalTrial from "./ARKClinicalTrials/Main";
import ARKPatientCare from "./ARKClinicalTrials/PatientCare";
import ARKHelp from "./ARKClinicalTrials/Help";
import ARKOurExpertise from "./ARKClinicalTrials/OurExpertise";

function Sites() {
  return (
    <>
      <PreScreeningMain />
      <PreScreeningPatientRecruitment />
      <PreScreeningDayZero />

      <ARKClinicalTrial />
      <ARKHelp />
      <ARKPatientCare />
      <ARKOurExpertise />
    </>
  );
}

export default Sites;
