// src/app/(site)/site-finder/Mapbox/MockupLayers.tsx
import { useMemo } from "react";
import { Layer } from "@/types/sitefinder";

/**
 * Custom hook that returns layer metadata without loading the actual GeoJSON data
 * Data will be loaded on-demand when the layer is selected
 */
const useCustomLayers = (): Layer[] =>
  useMemo(
    () => [
      // {
      //   id: "us-states_provinces",
      //   name: "US States Provinces",
      //   type: "fill",
      //   dataPath: "/data/us-states-population.json",
      // },
      // {
      //   id: "2023-world-bank-indicators",
      //   name: "2023 World Bank Indicators",
      //   type: "fill",
      //   dataPath: "/data/2023WorldBankIndicators.json",
      // },
      // {
      //   id: "2015-2019-acs-cbsa",
      //   name: "2015-2019 US CBSA-Level Demographic",
      //   type: "fill",
      //   dataPath: "/data/2015-2019-acs-cbsa.json",
      // },
      {
        id: "2015-2019-acs-counties",
        name: "2015-2019 US County-Level Demographic",
        type: "fill",
        dataPath: "/data/2015-2019-acs-counties.json",
      },
      {
        id: "2016-2020-county-cancer-profile",
        name: "2016-2020 County Cancer Profile",
        type: "fill",
        dataPath: "/data/2016-2020-county-cancer-profiles.json",
      },
      // {
      //   id: "2021-nvss-mortality",
      //   name: "2021 NVSS Mortality",
      //   type: "fill",
      //   dataPath: "/data/2021-nvss-mortality.json",
      // },
      // {
      //   id: "2022-nvss-natality",
      //   name: "2022 NVSS Natality",
      //   type: "fill",
      //   dataPath: "/data/2022-nvss-natality.json",
      // },
    ],
    []
  );

export default useCustomLayers;
