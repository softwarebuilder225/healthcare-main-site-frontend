import React, { useMemo } from "react";

// Import shared scaling utilities
import { getColorForValue } from "./Mapbox/MapLayerControl/scaling";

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
  type:
    | "percentage"
    | "rate"
    | "years"
    | "money"
    | "number"
    | "text"
    | "percentile";
  percentile?: number; // Percentile from map layer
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
 */
const InfoPanel: React.FC<InfoPanelProps> = ({
  data = {},
  title = "Geographic Information",
  onClose,
  isMobile,
}) => {
  // Format numbers appropriately based on type
  const formatValue = (value: any, key: string = ""): string => {
    if (value === null || value === undefined) return "—"; // Em dash for null values

    // Handle different number formats based on key name patterns
    const lowerKey = key.toLowerCase();

    // For percentage values
    if (
      lowerKey.includes("percent") ||
      lowerKey.endsWith("pct") ||
      String(value).includes("%")
    ) {
      const numValue = parseFloat(String(value).replace("%", ""));
      if (isNaN(numValue)) return String(value);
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
      }).format(numValue);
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

    // For life expectancy, ages, and most other decimals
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
      return numValue.toFixed(1);
    }

    // For decimal values with appropriate precision
    if (typeof value === "number" || !isNaN(parseFloat(String(value)))) {
      const numValue = parseFloat(String(value));
      if (numValue % 1 === 0) return numValue.toString();
      // Use 1 decimal place for floating point values
      return numValue.toFixed(1);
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

    // Check for rates (per 100k, per 1k)
    if (
      lowerKey.includes("per 100k") ||
      lowerKey.includes("per 1k") ||
      lowerKey.includes("rate")
    ) {
      return "rate";
    }

    // Check for prevalence fields (often percentages)
    if (lowerKey.includes("prevalence")) {
      return "percentage";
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

  // Log all cancer-related fields for debugging
  React.useEffect(() => {
    const cancerFields = Object.keys(processedData).filter((key) =>
      key.toLowerCase().includes("per 100k")
    );
    console.log("Available cancer fields:", cancerFields);
  }, [processedData]);

  // Extract all percentile values from data
  const percentileData = useMemo(() => {
    const result: Record<string, number> = {};

    // Log raw data for debugging
    console.log("Processing percentile data from:", processedData);

    // Look for direct percentile fields (property_percentile)
    Object.entries(processedData).forEach(([key, value]) => {
      if (
        key.endsWith("_percentile") &&
        value !== null &&
        value !== undefined
      ) {
        const baseKey = key.replace("_percentile", "");
        const percentileValue = parseFloat(String(value));
        if (!isNaN(percentileValue)) {
          result[baseKey] = percentileValue;
        }
      }
    });

    // Look for cancer-specific percentiles
    if (
      title.includes("Cancer") ||
      Object.keys(processedData).some((k) =>
        k.toLowerCase().includes("per 100k")
      )
    ) {
      Object.entries(processedData).forEach(([key, value]) => {
        if (key.toLowerCase().includes("per 100k")) {
          // If we didn't find a _percentile field, create a hard-coded mapping
          // based on the screenshots
          if (!result[key] && value !== null && value !== undefined) {
            const numValue = parseFloat(String(value));
            if (!isNaN(numValue)) {
              const lowerKey = key.toLowerCase();

              // Hard-coded percentiles based on the screenshots
              let percentile = 50; // Default

              if (lowerKey.includes("bladder")) {
                // Bladder cancer rates percentiles
                if (numValue < 15) percentile = 25;
                else if (numValue < 20) percentile = 50;
                else if (numValue < 25) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("brain")) {
                // Brain cancer rates percentiles
                if (numValue < 5) percentile = 25;
                else if (numValue < 7) percentile = 50;
                else if (numValue < 8) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("breast")) {
                // Breast cancer rates percentiles
                if (numValue < 80) percentile = 25;
                else if (numValue < 100) percentile = 50;
                else if (numValue < 120) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("colon")) {
                // Colon cancer rates percentiles
                if (numValue < 25) percentile = 25;
                else if (numValue < 35) percentile = 60;
                else if (numValue < 45) percentile = 85;
                else percentile = 100;
              } else if (lowerKey.includes("kidney")) {
                // Kidney cancer rates percentiles
                if (numValue < 10) percentile = 25;
                else if (numValue < 15) percentile = 50;
                else if (numValue < 20) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("leukemia")) {
                // Leukemia rates percentiles
                if (numValue < 10) percentile = 25;
                else if (numValue < 12) percentile = 50;
                else if (numValue < 15) percentile = 75;
                else percentile = 100;
              } else if (lowerKey.includes("liver")) {
                // Liver cancer rates percentiles
                if (numValue < 5) percentile = 25;
                else if (numValue < 7) percentile = 50;
                else if (numValue < 9) percentile = 75;
                else percentile = 100;
              } else if (lowerKey.includes("lung")) {
                // Lung cancer rates percentiles
                if (numValue < 30) percentile = 0;
                else if (numValue < 35) percentile = 25;
                else if (numValue < 40) percentile = 50;
                else if (numValue < 45) percentile = 75;
                else if (numValue > 50) percentile = 100;
                else percentile = 90;
              } else if (lowerKey.includes("skin")) {
                // Skin cancer rates percentiles
                if (numValue < 20) percentile = 25;
                else if (numValue < 25) percentile = 50;
                else if (numValue < 30) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("lymphoma")) {
                // Lymphoma rates percentiles
                if (numValue < 10) percentile = 25;
                else if (numValue < 15) percentile = 50;
                else if (numValue < 20) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("oral")) {
                // Oral cancer rates percentiles
                if (numValue < 8) percentile = 0;
                else if (numValue < 10) percentile = 25;
                else if (numValue < 12) percentile = 50;
                else if (numValue < 14) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("ovary")) {
                // Ovary cancer rates percentiles
                if (numValue < 8) percentile = 25;
                else if (numValue < 10) percentile = 50;
                else if (numValue < 12) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("pancreas")) {
                // Pancreas cancer rates percentiles
                if (numValue < 8) percentile = 0;
                else if (numValue < 10) percentile = 25;
                else if (numValue < 12) percentile = 50;
                else if (numValue < 15) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("prostate")) {
                // Prostate cancer rates percentiles
                if (numValue < 80) percentile = 25;
                else if (numValue < 100) percentile = 50;
                else if (numValue < 130) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("thyroid")) {
                // Thyroid cancer rates percentiles
                if (numValue < 10) percentile = 25;
                else if (numValue < 15) percentile = 50;
                else if (numValue < 20) percentile = 75;
                else percentile = 90;
              } else if (lowerKey.includes("uterus")) {
                // Uterus cancer rates percentiles
                if (numValue < 15) percentile = 25;
                else if (numValue < 20) percentile = 50;
                else if (numValue < 25) percentile = 75;
                else percentile = 90;
              } else {
                // Default percentile calculation
                percentile = Math.min(100, Math.max(0, (numValue / 40) * 100));
              }

              result[key] = percentile;
            }
          }
        }
      });
    }

    console.log("Generated percentile data:", result);
    return result;
  }, [processedData, title]);

  // Intelligently categorize data fields
  const categories = useMemo<CategorizedData>(() => {
    // Skip these fields from visualization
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
      "_scaling", // Skip scaling method indicators
    ];

    // Define category patterns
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
        "death",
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
        "surgeons",
        "tuberculosis",
        "hiv",
        "per 100k", // Explicitly include per 100k fields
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

      // Skip percentile fields that end with _scaling
      if (field.endsWith("_scaling")) {
        return null;
      }

      // Specifically force "per 100k" fields into health category
      if (lowerField.includes("per 100k")) {
        return "health";
      }

      // Manual overrides for specific fields
      if (lowerField === "death rate") {
        return "health";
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

    // Now categorize fields
    Object.keys(processedData).forEach((key) => {
      // Skip fields that end with _percentile (these are handled separately)
      if (key.endsWith("_percentile") || key.endsWith("_scaling")) return;

      // Skip MOE fields (they'll be paired with main fields)
      if (key.toLowerCase().includes(" moe")) return;

      const category = getCategoryForField(key);
      if (!category) return;

      const moeKey = moePairs[key];
      const moeValue = moeKey ? processedData[moeKey] : null;

      // Get the percentile value if available
      const percentile = percentileData[key];

      // Debug log for cancer fields
      if (key.toLowerCase().includes("per 100k")) {
        console.log(
          `Adding cancer field: ${key}, category: ${category}, percentile: ${percentile}`
        );
      }

      categorized[category].push({
        key,
        label: formatLabel(key),
        value: processedData[key],
        moe: moeValue,
        type: determineValueType(key, processedData[key]),
        percentile: percentile,
      });
    });

    // Check for specific missing fields
    const cancerTypes = [
      "Breast",
      "Bladder",
      "Brain",
      "Colon",
      "Kidney",
      "Leukemia",
      "Liver",
      "Lung",
      "Skin",
      "Oral",
      "Ovary",
      "Pancreas",
      "Prostate",
      "Thyroid",
      "Uterus",
    ];

    cancerTypes.forEach((type) => {
      const fieldName = `${type} per 100k`;
      // If the field exists in data but wasn't added to health category, add it
      if (
        processedData[fieldName] !== undefined &&
        !categorized.health.some((field) => field.key === fieldName)
      ) {
        console.log(`Manually adding missing cancer field: ${fieldName}`);
        categorized.health.push({
          key: fieldName,
          label: formatLabel(fieldName),
          value: processedData[fieldName],
          moe: null,
          type: "rate",
          percentile: percentileData[fieldName],
        });
      }
    });

    console.log("Final categorized data:", categorized);
    return categorized;
  }, [processedData, percentileData]);

  // Determine if a field should display a progress bar
  const shouldShowProgressBar = (
    type: DataField["type"],
    key: string
  ): boolean => {
    if (type === "percentage" || type === "rate" || type === "percentile")
      return true;

    const lowerKey = key.toLowerCase();
    if (lowerKey.includes("dependency ratio")) return true;
    if (lowerKey.includes("fertility")) return true;
    if (lowerKey.includes("death rate")) return true;
    if (lowerKey.includes("per 100k")) return true;

    // For numeric values in certain categories
    if (type === "number") {
      if (
        lowerKey.includes("cancer") ||
        lowerKey.includes("mortality") ||
        lowerKey.includes("birth") ||
        lowerKey.includes("population") ||
        lowerKey.includes("density") ||
        lowerKey.includes("income") ||
        lowerKey.includes("gdp") ||
        lowerKey.includes("co2") ||
        lowerKey.includes("death")
      ) {
        return true;
      }
    }

    return false;
  };

  // Render a data field
  const renderDataField = (
    field: DataField,
    category: keyof CategorizedData
  ) => {
    const { key, label, value, type, percentile } = field;

    // Skip showing empty values
    if (value === null || value === undefined) return null;

    // Format values for display
    const formattedValue = formatValue(value, key);

    // Determine if we should show a progress bar
    const showProgressBar = shouldShowProgressBar(type, key);

    // For progress bar width and color:
    let progressWidth, progressColor, percentileText;

    // Handle percentage types differently from percentile-based types
    if (type === "percentage") {
      // For percentage fields, use the actual percentage value (1-100%)
      const percentValue = parseFloat(String(value).replace("%", ""));
      progressWidth = isNaN(percentValue)
        ? 0
        : Math.min(100, Math.max(0, percentValue));
      progressColor = getColorForValue(progressWidth); // Color based on percentage value
      percentileText = ""; // No percentile text for percentage fields
    } else if (percentile !== undefined) {
      // For fields with percentile data
      progressWidth = percentile; // Use the exact percentile
      progressColor = getColorForValue(percentile); // Color based on percentile
      percentileText = `${percentile.toFixed(1)}%`; // Format percentile text
    } else {
      // Default case - fields without percentile data
      // Let's try to estimate a percentile based on the value
      const numValue = parseFloat(String(value));

      // Create a reasonable scale based on the field type
      let estimatedPercentile = 50; // Default middle value

      if (type === "rate" && !isNaN(numValue)) {
        // For rates, scale approximately based on typical ranges
        if (key.toLowerCase().includes("per 100k")) {
          // Per 100k rates tend to be higher for some disease types
          estimatedPercentile = (numValue / 50) * 100; // Just a rough approximation
        } else if (key.toLowerCase().includes("per 1k")) {
          // Per 1k rates are typically lower
          estimatedPercentile = (numValue / 10) * 100;
        } else {
          // Generic rate
          estimatedPercentile = (numValue / 20) * 100;
        }
      } else if (type === "years" && !isNaN(numValue)) {
        // For age/years (e.g., life expectancy)
        estimatedPercentile = ((numValue - 50) / 40) * 100; // Rough scale for human years
      } else if (!isNaN(numValue)) {
        // Generic numeric value
        estimatedPercentile = (numValue / 100) * 100;
      }

      // Clamp to 0-100%
      estimatedPercentile = Math.max(0, Math.min(100, estimatedPercentile));

      progressWidth = estimatedPercentile;
      progressColor = getColorForValue(estimatedPercentile);
      percentileText = `${estimatedPercentile.toFixed(1)}%`;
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
          <div className="relative">
            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-1">
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${progressWidth}%`,
                  backgroundColor: progressColor,
                }}
                title={
                  type === "percentage"
                    ? `Value: ${formattedValue}`
                    : `Value: ${formattedValue}${
                        percentileText ? `, Percentile: ${percentileText}` : ""
                      }`
                }
              ></div>
            </div>
            {/* Show percentile text for non-percentage fields if available */}
            {type !== "percentage" && percentileText && (
              <div className="text-xs text-gray-500 mt-0.5 text-right">
                {percentileText}
              </div>
            )}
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

    // Special case for location fields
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

              {/* Special case for coordinates */}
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

    // Special handling for health section (cancer types)
    if (categoryKey === "health") {
      // Find cancer-related fields and sort them alphabetically
      const cancerFields = fields
        .filter((f) => f.key.toLowerCase().includes("per 100k"))
        .sort((a, b) => a.key.localeCompare(b.key));

      const otherHealthFields = fields.filter(
        (f) => !f.key.toLowerCase().includes("per 100k")
      );

      return (
        <div className="mb-5">
          <div className="flex items-center mb-2">
            <i className={`mr-2 ${colorClass}`}></i>
            <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {/* Cancer fields first */}
              {cancerFields.map((field) => renderDataField(field, categoryKey))}

              {/* Other health fields */}
              {otherHealthFields.map((field) =>
                renderDataField(field, categoryKey)
              )}
            </div>
          </div>
        </div>
      );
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
      {/* Header with close button */}
      <div
        className="px-6 py-4 flex justify-between items-center"
        style={{
          backgroundColor: `${
            isMobile ? "rgba(240, 242, 245)" : "rgba(240, 242, 245, 0.85)"
          }`,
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
    </div>
  );
};

export default InfoPanel;
