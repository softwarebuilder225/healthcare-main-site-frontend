import React, { useMemo } from "react";

/**
 * Interface for the InfoPanel component props
 */
interface InfoPanelProps {
  data: Record<string, any>;
  title?: string;
  onClose: () => void;
  isMobile: boolean;
}

/**
 * Interface for a data field with additional metadata
 */
interface DataField {
  key: string;
  label: string;
  value: any;
  moe: any | null;
  type: "percentage" | "rate" | "years" | "money" | "number" | "text";
}

/**
 * Interface for categorized data
 */
interface CategorizedData {
  location: DataField[];
  population: DataField[];
  demographics: DataField[];
  health: DataField[];
  environment: DataField[];
  economy: DataField[];
  other: DataField[];
}

/**
 * Enhanced Information Panel Component
 * Handles multiple types of geographic data with intelligent categorization and visualization
 * With improved formatting for numbers and layout fixes
 */
const InfoPanel: React.FC<InfoPanelProps> = ({
  data = {},
  title = "Geographic Information",
  onClose,
  isMobile
}) => {
  // Format numbers appropriately based on type
  const formatValue = (value: any, key: string = ""): string => {
    if (value === null || value === undefined) return "—"; // Em dash for null values

    // Handle different number formats based on key name patterns
    const lowerKey = key.toLowerCase();

    // For percentage values
    if (
      lowerKey.includes("percent") ||
      lowerKey.includes("pct") ||
      String(value).includes("%")
    ) {
      const numValue = parseFloat(String(value).replace("%", ""));
      if (isNaN(numValue)) return String(value);

      // Format with 1 decimal place if it has decimals
      return numValue % 1 === 0 ? `${numValue}%` : `${numValue.toFixed(1)}%`;
    }

    // For currency values
    if (
      lowerKey.includes("income") ||
      lowerKey.includes("mortgage") ||
      lowerKey.includes("rent") ||
      lowerKey.includes("gdp") ||
      lowerKey.includes("capita ppp")
    ) {
      const numValue = parseFloat(String(value).replace(/[$,]/g, ""));
      if (isNaN(numValue)) return String(value);
      return new Intl.NumberFormat("en-US", {
        style: lowerKey.includes("per capita") ? "decimal" : "currency",
        currency: "USD",
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      })
        .format(numValue)
        .replace("$", "$");
    }

    // For population and large numbers
    if (
      lowerKey.includes("population") ||
      lowerKey.includes("enrolled") ||
      lowerKey.includes("births") ||
      lowerKey.includes("deaths") ||
      lowerKey.includes("households") ||
      lowerKey.includes("units")
    ) {
      const numValue = parseFloat(String(value).replace(/,/g, ""));
      if (isNaN(numValue)) return String(value);
      return new Intl.NumberFormat("en-US").format(numValue);
    }

    // For coordinates (latitude & longitude)
    if (lowerKey.includes("latitude") || lowerKey.includes("longitude")) {
      const numValue = parseFloat(String(value));
      if (isNaN(numValue)) return String(value);
      return numValue.toFixed(2);
    }

    // For rates per 100k or per 1k
    if (lowerKey.includes("per 100k") || lowerKey.includes("per 1k")) {
      const numValue = parseFloat(String(value));
      if (isNaN(numValue)) return String(value);
      return numValue.toFixed(1);
    }

    // For life expectancy, ages, and most other decimals - limit to 2 decimal places
    if (
      (lowerKey.includes("life") ||
        lowerKey.includes("expect") ||
        lowerKey.includes("age") ||
        lowerKey.includes("years") ||
        lowerKey.includes("bmi") ||
        lowerKey.includes("weight") ||
        lowerKey.includes("fertility") ||
        lowerKey.includes("birth")) &&
      (typeof value === "number" || !isNaN(parseFloat(String(value))))
    ) {
      const numValue = parseFloat(String(value));
      return numValue.toFixed(2);
    }

    // For decimal values with appropriate precision
    if (typeof value === "number" || !isNaN(parseFloat(String(value)))) {
      const numValue = parseFloat(String(value));
      if (numValue % 1 === 0) return numValue.toString();
      // Always use 2 decimals for floating point values
      return numValue.toFixed(2);
    }

    return String(value);
  };

  // Helper to format labels from key names
  const formatLabel = (key: string): string => {
    // Replace underscores/dashes with spaces
    let formattedKey = key.replace(/[_-]/g, " ");

    // Remove per 100k/1k and place it at the end if present
    let suffix = "";
    if (formattedKey.toLowerCase().includes("per 100k")) {
      suffix = " (per 100k)";
      formattedKey = formattedKey.replace(/per 100k/i, "");
    } else if (formattedKey.toLowerCase().includes("per 1k")) {
      suffix = " (per 1k)";
      formattedKey = formattedKey.replace(/per 1k/i, "");
    }

    // Capitalize first letter of each word
    formattedKey = formattedKey.replace(/\b\w/g, (c) => c.toUpperCase());

    // Ensure "MOE" is all caps if present
    formattedKey = formattedKey.replace(/\bMoe\b/g, "MOE");

    // Ensure common abbreviations are properly cased
    formattedKey = formattedKey.replace(/\bGdp\b/g, "GDP");
    formattedKey = formattedKey.replace(/\bCo2\b/g, "CO₂");
    formattedKey = formattedKey.replace(/\bBmi\b/g, "BMI");
    formattedKey = formattedKey.replace(/\bHiv\b/g, "HIV");

    // Handle "to" in phrases like "Aged 15 To 50"
    formattedKey = formattedKey.replace(/\bTo\b/g, "to");

    return formattedKey + suffix;
  };

  // Determine type of value for visualization
  const determineValueType = (key: string, value: any): DataField["type"] => {
    const lowerKey = key.toLowerCase();

    // Handle null/undefined values
    if (value === null || value === undefined) return "text";

    // Check for percentage values
    if (
      lowerKey.includes("percent") ||
      lowerKey.endsWith("pct") ||
      (typeof value === "string" && value.includes("%"))
    ) {
      return "percentage";
    }

    // Check for per 100k rates (diseases, etc.)
    if (lowerKey.includes("per 100k")) {
      return "rate";
    }

    // Check for per 1k rates
    if (lowerKey.includes("per 1k")) {
      return "rate";
    }

    // Check for years (age, etc.)
    if (lowerKey.includes("age") || lowerKey.includes("years")) {
      return "years";
    }

    // Check for money values
    if (
      lowerKey.includes("income") ||
      lowerKey.includes("mortgage") ||
      lowerKey.includes("rent") ||
      lowerKey.includes("gdp")
    ) {
      return "money";
    }

    // Default to text for strings, number for numbers
    if (typeof value === "number" || !isNaN(parseFloat(String(value)))) {
      return "number";
    }

    return "text";
  };

  // Clean special fields that need custom handling
  const cleanSpecialFields = (): Record<string, any> => {
    const cleanedData: Record<string, any> = { ...data };

    // Handle multi-word fields that might have awkward breaks
    Object.keys(cleanedData).forEach((key) => {
      if (key.toLowerCase().includes("women aged")) {
        const value = cleanedData[key];
        delete cleanedData[key];
        cleanedData["WomenAged15to50"] = value;
      }

      // Fix enrollment fields that might be formatted oddly
      if (key.toLowerCase().includes("enrolled in school")) {
        const value = cleanedData[key];
        delete cleanedData[key];
        cleanedData["EnrolledInSchool"] = value;
      }

      if (key.toLowerCase().includes("k 12 enrollment")) {
        const value = cleanedData[key];
        delete cleanedData[key];
        cleanedData["K12Enrollment"] = value;
      }

      // Fix country name field
      if (key === "Country Name") {
        cleanedData["CountryName"] = cleanedData[key];
        delete cleanedData["Country Name"];
      }
    });

    return cleanedData;
  };

  // Process data with cleaned special fields
  const processedData = useMemo(() => cleanSpecialFields(), [data]);

  // Intelligently categorize data fields
  const categories = useMemo<CategorizedData>(() => {
    // Skip these fields from visualization, typically ID fields or redundant data
    const skipFields = [
      "factfinder geoid",
      "geoid",
      "status",
      "role",
      "nct_id",
      "facility_id",
      "id",
      "fips code",
      "county code",
      "country code",
      "st",
    ];

    // Define category groups with their recognizable field patterns
    const categoryPatterns: Record<string, string[]> = {
      location: [
        "name",
        "county",
        "state",
        "st",
        "country",
        "fips",
        "latitude",
        "longitude",
        "coordinates",
        "square miles",
        "area",
      ],
      population: [
        "population",
        "density",
        "households",
        "household size",
        "household income",
        "urban",
        "rural",
        "housing",
        "vacant",
        "homeowners",
        "renters",
        "age",
        "dependency",
        "gini",
      ],
      demographics: [
        "foreign born",
        "veteran",
        "disabled",
        "bachelor",
        "graduate",
        "education",
        "unemployment",
        "work",
        "commute",
        "drove",
        "transit",
        "walk",
        "bike",
        "vehicle",
        "broadband",
        "school",
        "enrollment",
        "race",
        "ethnicity",
        "under",
        "65 plus",
        "women",
        "mothers",
        "fertility",
        "womenaged15to50",
      ],
      health: [
        "health",
        "mortality",
        "deaths",
        "birth",
        "cancer",
        "heart",
        "covid",
        "accidents",
        "stroke",
        "alzheimer",
        "diabetes",
        "life expectancy",
        "kidney",
        "liver",
        "lung",
        "suicide",
        "bladder",
        "brain",
        "breast",
        "cervix",
        "childhood",
        "colon",
        "esophagus",
        "leukemia",
        "skin",
        "lymphoma",
        "oral",
        "ovary",
        "pancreas",
        "prostate",
        "stomach",
        "thyroid",
        "uterus",
        "weight",
        "bmi",
        "immunized",
        "vaccination",
        "births",
        "gestational",
        "prenatal",
      ],
      environment: [
        "forest",
        "agricultural",
        "arable",
        "co2",
        "elevation",
        "water",
        "irrigation",
        "land",
        "energy",
        "renewable",
        "fertilizer",
      ],
      economy: [
        "gdp",
        "income",
        "agriculture",
        "industry",
        "mortgage",
        "rent",
        "military",
      ],
    };

    // Structure to store categorized data
    const categorized: CategorizedData = {
      location: [],
      population: [],
      demographics: [],
      health: [],
      environment: [],
      economy: [],
      other: [],
    };

    // Helper to check if a field belongs to a category
    const getCategoryForField = (
      field: string
    ): keyof CategorizedData | null => {
      const lowerField = field.toLowerCase();

      // Skip specified fields
      if (skipFields.some((skipField) => lowerField.includes(skipField))) {
        return null;
      }

      // Check each category for matches
      for (const [category, patterns] of Object.entries(categoryPatterns)) {
        if (patterns.some((pattern) => lowerField.includes(pattern))) {
          return category as keyof CategorizedData;
        }
      }

      return "other";
    };

    // Group data fields by their categories
    const moePairs: Record<string, string> = {}; // Store margin of error pairs

    // First, identify MOE fields
    Object.keys(processedData).forEach((key) => {
      const lowerKey = key.toLowerCase();
      if (lowerKey.includes("moe")) {
        const baseKey = lowerKey.replace(/\s+moe\s*$/, "").trim();

        // Find the matching main field
        const mainKey = Object.keys(processedData).find(
          (k) =>
            k.toLowerCase() === baseKey ||
            k.toLowerCase().replace(/[^a-z0-9]/g, "") ===
              baseKey.replace(/[^a-z0-9]/g, "")
        );

        if (mainKey) {
          moePairs[mainKey] = key;
        }
      }
    });

    // Now categorize fields with their MOE pairs
    Object.keys(processedData).forEach((key) => {
      // Skip MOE fields as they'll be paired with their main fields
      if (key.toLowerCase().includes("moe")) return;

      const category = getCategoryForField(key);
      if (!category) return;

      const moeKey = moePairs[key];
      const moeValue = moeKey ? processedData[moeKey] : null;

      categorized[category].push({
        key,
        label: formatLabel(key),
        value: processedData[key],
        moe: moeValue,
        type: determineValueType(key, processedData[key]),
      });
    });

    return categorized;
  }, [processedData]);

  // Get appropriate progress bar color based on category and key
  const getProgressBarColor = (
    category: keyof CategorizedData,
    key: string
  ): string => {
    const lowerKey = key.toLowerCase();

    // Economic indicators
    if (category === "economy") return "bg-amber-500";

    // Health indicators
    if (category === "health") {
      if (
        lowerKey.includes("cancer") ||
        lowerKey.includes("mortality") ||
        lowerKey.includes("death")
      )
        return "bg-red-500";
      if (lowerKey.includes("birth") || lowerKey.includes("fertility"))
        return "bg-pink-500";
      return "bg-rose-400";
    }

    // Environmental indicators
    if (category === "environment") {
      if (lowerKey.includes("forest")) return "bg-green-600";
      if (lowerKey.includes("water")) return "bg-blue-500";
      if (lowerKey.includes("co2")) return "bg-red-600";
      return "bg-emerald-500";
    }

    // Demographic indicators
    if (category === "demographics") {
      if (lowerKey.includes("foreign")) return "bg-green-500";
      if (lowerKey.includes("veteran")) return "bg-purple-500";
      if (lowerKey.includes("disabled")) return "bg-amber-500";
      if (
        lowerKey.includes("bachelor") ||
        lowerKey.includes("education") ||
        lowerKey.includes("graduate")
      )
        return "bg-indigo-500";
      if (lowerKey.includes("broadband")) return "bg-sky-500";
      return "bg-blue-400";
    }

    // Population indicators
    if (category === "population") {
      if (lowerKey.includes("urban")) return "bg-sky-500";
      if (lowerKey.includes("rural")) return "bg-emerald-500";
      if (lowerKey.includes("density")) return "bg-violet-500";
      if (lowerKey.includes("household")) return "bg-orange-400";
      return "bg-blue-500";
    }

    // Default color
    return "bg-blue-500";
  };

  // Scale value appropriately for progress bar
  const getProgressBarWidth = (
    value: any,
    type: DataField["type"],
    key: string
  ): number => {
    const numValue = parseFloat(String(value).replace(/[%$,]/g, ""));
    if (isNaN(numValue)) return 0;

    // Different scaling based on data type
    if (type === "percentage") {
      // Direct percentage (0-100)
      return Math.min(numValue, 100);
    }

    if (type === "rate") {
      // Scale rates per 100k - common health metrics
      const lowerKey = key.toLowerCase();

      // Different scaling factors based on typical ranges
      if (lowerKey.includes("cancer") || lowerKey.includes("heart")) {
        // Cancer/heart rates can be up to ~200 per 100k
        return Math.min(numValue / 2, 100);
      }

      // Generic scaling for other rates
      return Math.min(numValue / 1.5, 100);
    }

    if (key.toLowerCase().includes("dependency ratio")) {
      // Dependency ratios typically range from 0-100
      return Math.min(numValue, 100);
    }

    // Default scaling - typically don't show progress bars for other types
    return 0;
  };

  // Determine if a field should display a progress bar
  const shouldShowProgressBar = (
    type: DataField["type"],
    key: string
  ): boolean => {
    if (type === "percentage" || type === "rate") return true;

    const lowerKey = key.toLowerCase();
    if (lowerKey.includes("dependency ratio")) return true;
    if (lowerKey.includes("fertility")) return true;

    return false;
  };

  // Render a data field
  const renderDataField = (
    field: DataField,
    category: keyof CategorizedData
  ) => {
    const { key, label, value, type } = field;

    // Skip showing empty values
    if (value === null || value === undefined) return null;

    // Format values for display
    const formattedValue = formatValue(value, key);

    // Determine if we should show a progress bar
    const showProgressBar = shouldShowProgressBar(type, key);
    const progressWidth = showProgressBar
      ? getProgressBarWidth(value, type, key)
      : 0;

    // Handle special formatting cases - these fields get custom layout
    const isSpecialField =
      key.toLowerCase().includes("women aged") ||
      key.toLowerCase().includes("enrolled in school") ||
      key.toLowerCase().includes("k12enrollment") ||
      key.toLowerCase() === "births" ||
      key.toLowerCase().includes("birth rate");

    // For special paired fields (like "Births" and "Birth Rate (per 1k)")
    if (isSpecialField) {
      return (
        <div key={key} className="col-span-2">
          <div className="grid grid-cols-3 gap-1 items-center">
            <p className="text-sm text-gray-600 dark:text-gray-300 col-span-1 truncate">
              {label}
            </p>
            <div className="flex items-center justify-end col-span-1">
              <p className="font-medium text-gray-800 dark:text-white text-right">
                {formattedValue}
              </p>
            </div>
            {showProgressBar && (
              <div className="col-span-3 mt-1">
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                  <div
                    className={`${getProgressBarColor(
                      category,
                      key
                    )} h-2 rounded-full`}
                    style={{ width: `${progressWidth}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div key={key} className={`col-span-2`}>
        <div className="flex justify-between items-center mb-1">
          <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
          <div className="flex items-center">
            <p className="font-medium text-gray-800 dark:text-white">
              {formattedValue}
            </p>
          </div>
        </div>

        {showProgressBar && (
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-1">
            <div
              className={`${getProgressBarColor(
                category,
                key
              )} h-2 rounded-full`}
              style={{ width: `${progressWidth}%` }}
            ></div>
          </div>
        )}
      </div>
    );
  };

  // Render a category section if it has data
  const renderCategory = (
    title: string,
    categoryKey: keyof CategorizedData,
    colorClass: string
  ) => {
    const fields = categories[categoryKey];
    if (!fields || fields.length === 0) return null;

    // Special case for location fields to handle coordinates in a better layout
    if (categoryKey === "location") {
      // Find latitude and longitude fields
      const latField = fields.find((f) =>
        f.key.toLowerCase().includes("latitude")
      );
      const longField = fields.find((f) =>
        f.key.toLowerCase().includes("longitude")
      );

      // Remove them from the fields list if both exist
      let otherFields = fields;
      let hasCoordinates = false;

      if (latField && longField) {
        otherFields = fields.filter(
          (f) =>
            !f.key.toLowerCase().includes("latitude") &&
            !f.key.toLowerCase().includes("longitude")
        );
        hasCoordinates = true;
      }

      return (
        <div className="mb-5">
          <div className="flex items-center mb-2">
            <i className={`mr-2 ${colorClass}`}></i>
            <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {/* Render normal fields */}
              {otherFields.map((field) => renderDataField(field, categoryKey))}

              {/* Special case for coordinates to display in a better layout */}
              {hasCoordinates && latField && longField && (
                <div key="coordinates" className="col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2">
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {latField.label}
                      </p>
                      <p className="font-medium text-gray-800 dark:text-white">
                        {formatValue(latField.value, latField.key)}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {longField.label}
                      </p>
                      <p className="font-medium text-gray-800 dark:text-white">
                        {formatValue(longField.value, longField.key)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // For demographics section - special handling for enrollment fields
    if (categoryKey === "demographics") {
      const enrollmentFields = fields.filter(
        (f) =>
          f.key.toLowerCase().includes("enrollment") ||
          f.key.toLowerCase().includes("school")
      );

      const otherFields = fields.filter(
        (f) =>
          !f.key.toLowerCase().includes("enrollment") &&
          !f.key.toLowerCase().includes("school")
      );

      if (enrollmentFields.length >= 2) {
        // Group enrollment fields together with better layout
        return (
          <div className="mb-5">
            <div className="flex items-center mb-2">
              <i className={`mr-2 ${colorClass}`}></i>
              <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {/* Render other fields */}
                {otherFields.map((field) =>
                  renderDataField(field, categoryKey)
                )}

                {/* Enrollment fields with better layout */}
                {enrollmentFields.length > 0 && (
                  <div className="col-span-2 mt-2">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Education Enrollment
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                      {enrollmentFields.map((field) =>
                        renderDataField(field, categoryKey)
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
    }

    // Standard category rendering for other categories
    return (
      <div className="mb-5">
        <div className="flex items-center mb-2">
          <i className={`mr-2 ${colorClass}`}></i>
          <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {fields.map((field) => renderDataField(field, categoryKey))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-lg shadow-lg overflow-hidden h-full flex flex-col">
      {/* Header with gradient and close button */}
      <div
        className="px-6 py-4 flex justify-between items-center"
        style={{
          backgroundColor: `${isMobile ? "rgba(240, 242, 245)" : "rgba(240, 242, 245, 0.85)"}`,
          backdropFilter: isMobile ? "none" : "blur(2px)",
        }}
      >
        <div>
          <h2 className="text-xl font-bold text-high">{title}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-high hover:text-gray-200 focus:outline-none rounded-full hover:bg-blue-700 p-1"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Main content area with scrolling */}
      <div className="bg-white dark:bg-gray-800 p-5 overflow-y-auto flex-grow">
        {/* Render each category section */}
        {renderCategory(
          "Location",
          "location",
          "text-indigo-600 dark:text-indigo-400"
        )}
        {renderCategory(
          "Population",
          "population",
          "text-blue-600 dark:text-blue-400"
        )}
        {renderCategory(
          "Demographics",
          "demographics",
          "text-emerald-600 dark:text-emerald-400"
        )}
        {renderCategory("Health", "health", "text-rose-600 dark:text-rose-400")}
        {renderCategory(
          "Environment",
          "environment",
          "text-green-600 dark:text-green-400"
        )}
        {renderCategory(
          "Economy",
          "economy",
          "text-amber-600 dark:text-amber-400"
        )}
        {renderCategory(
          "Additional Information",
          "other",
          "text-gray-600 dark:text-gray-400"
        )}
      </div>

      {/* Footer with action buttons */}
      {/* <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 flex justify-end space-x-2">
        <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none">
          Export
        </button>
      </div> */}
    </div>
  );
};

export default InfoPanel;
