"use client";

import ARKClinicalTrial from "./ARKClinicalTrials/Main";
import ARKPatientCare from "./ARKClinicalTrials/PatientCare";
import ARKHelp from "./ARKClinicalTrials/Help";
import ARKOurExpertise from "./ARKClinicalTrials/OurExpertise";

function Sites() {
  return (
    <>
      <ARKClinicalTrial />
      <ARKPatientCare />
      <ARKHelp />
      <ARKOurExpertise />
    </>
  );
}

export default Sites;
