
import { LayerData } from "@/types/sitefinder";

const formatString = (str: string): string => {
  // Replace underscores with spaces
  let formattedStr = str.replace(/[_-]/g, " ");
  // Capitalize first letter of each word
  formattedStr = formattedStr.replace(/\b\w/g, (c) => c.toUpperCase());
  return formattedStr;
};

const drawerContent = (data: LayerData | undefined) => {
  if (data && typeof data === "object") {
    return Object.entries(data).map(([key, value], index) => {
      if (
        value &&
        ![
          "FactFinder GEOID",
          "GEOID",
          "STATUS",
          "role",
          "nct_id",
          "facility_id",
        ].includes(key)
      ) {
        return (
          <div key={index} className="flex justify-between flex-wrap mb-2">
            <p className="text-base font-normal dark:text-white">
              {formatString(key)}:
            </p>
            <p className="text-base dark:text-white">{value}</p>
          </div>
        );
      }
      return null;
    });
  }
  return null;
};

export default drawerContent;
