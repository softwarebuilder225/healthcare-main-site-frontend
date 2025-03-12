import { useMemo } from "react";

import USStatePopulationData from "@data/us-states-population.json";
import WorldBankIndicatorsData from "@data/2023WorldBankIndicators.json";
import ACSCBSAData from "@data/2015-2019-acs-cbsa.json";
import ACSCountiesData from "@data/2015-2019-acs-counties.json";
import CancerProfileData from "@data/2016-2020-county-cancer-profiles.json";
import NVSSMortalityData from "@data/2021-nvss-mortality.json";
import NVSSNatalityData from "@data/2022-nvss-natality.json";

const useCustomLayers = () =>
  useMemo(
    () => [
      {
        id: "us-states_provinces",
        name: "US States Provinces",
        type: "fill",
        data: USStatePopulationData,
      },
      {
        id: "2023-world-bank-indicators",
        name: "2023 World Bank Indicators",
        type: "fill",
        data: WorldBankIndicatorsData,
      },
      {
        id: "2015-2019-acs-cbsa",
        name: "2015-2019 US CBSA-Level Demographic",
        type: "fill",
        data: ACSCBSAData,
      },
      {
        id: "2015-2019-acs-counties",
        name: "2015-2019 US County-Level Demographic",
        type: "fill",
        data: ACSCountiesData,
      },
      {
        id: "2016-2020-county-cancer-profile",
        name: "2016-2020 County Cancer Profile",
        type: "fill",
        data: CancerProfileData,
      },
      {
        id: "2021-nvss-mortality",
        name: "2021 NVSS Mortality",
        type: "fill",
        data: NVSSMortalityData,
      },
      {
        id: "2022-nvss-natality",
        name: "2022 NVSS Natality",
        type: "fill",
        data: NVSSNatalityData,
      },
    ],
    []
  );

  export default useCustomLayers;
