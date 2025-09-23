import { useMemo } from "react";
import { Layer } from "@/types/sites/site-finder";

/**
 * Custom hook that returns layer metadata without loading the actual GeoJSON data
 * Data will be loaded on-demand when the layer is selected
 */
const useCustomLayers = (): Layer[] =>
  useMemo(
    () => [
      {
        id: "2015-2019-acs-counties",
        name: "US County-Level Demographic",
        type: "fill",
        dataPath: "/data/2015-2019-acs-counties.json",
      },
      {
        id: "2016-2020-county-cancer-profile",
        name: "County Cancer Profile",
        type: "fill",
        dataPath: "/data/2016-2020-county-cancer-profiles.json",
      },
    ],
    []
  );

export default useCustomLayers;
