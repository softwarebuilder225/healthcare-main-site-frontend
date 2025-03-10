import PreScreeningMain from "./PreScreening/Main";
import PreScreeningPatientRecruitment from "./PreScreening/PatientRecruitment";
import PreScreeningDayZero from "./PreScreening/DayZero";

import ARKClinicalTrial from "./SiteStartup/Main";
import ARKPatientCare from "./SiteStartup/ARKHelp";
import ARKHelp from "./SiteStartup/IntegratePatientCare";
import ARKOurExpertise from "./SiteStartup/OurExpertise";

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
