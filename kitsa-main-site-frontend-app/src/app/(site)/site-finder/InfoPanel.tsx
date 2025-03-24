import React, { useMemo } from "react";

// Import shared scaling utilities
import {
  getColorForValue,
  determineOptimalScalingMethod,
  applyScaling,
} from "./Mapbox/MapLayerControl/scaling";

// Define skip fields as module-level constant (outside of component)
const SKIP_FIELDS = [
  "factfinder geoid",
  "factfinder",
  "geoid",
  "fips",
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
  "_percentile", // Skip raw percentile fields
];

/**
 * GeoJSON Feature interface
 */
interface GeoJSONFeature {
  type: string;
  properties?: Record<string, any>;
  geometry?: {
    type: string;
    coordinates: number[] | number[][] | number[][][];
  };
}

/**
 * GeoJSON FeatureCollection interface
 */
interface GeoJSONFeatureCollection {
  type: string;
  features: GeoJSONFeature[];
}

/**
 * Interface for the InfoPanel component props
 */
interface InfoPanelProps {
  fullData: GeoJSONFeatureCollection | Record<string, any>;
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
  scalingMethod?: string; // The scaling method used for this field
  normalized?: boolean;
  min?: number;
  max?: number;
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
 * Interface for processed data metrics
 */
interface ProcessedDataMetrics {
  fields: Record<string, any>;
  progressBarFields: Set<string>;
  normalizedFields: Set<string>;
}

/**
 * Enhanced Information Panel Component
 * Handles multiple types of geographic data with intelligent categorization and visualization
 */
const InfoPanel: React.FC<InfoPanelProps> = ({
  fullData = {},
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
      return numValue.toFixed(4);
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

  // Process data and determine which fields need normalization and progress bars
  const processedDataWithMetrics = useMemo<ProcessedDataMetrics>(() => {
    // Skip if no data or fullData
    if (
      !processedData ||
      Object.keys(processedData).length === 0 ||
      !fullData ||
      !("features" in fullData) ||
      !Array.isArray(fullData.features) ||
      fullData.features.length === 0
    ) {
      return {
        fields: {} as Record<string, any>,
        progressBarFields: new Set<string>(),
        normalizedFields: new Set<string>(),
      };
    }

    const progressBarFields = new Set<string>();
    const normalizedFields = new Set<string>();
    const processedFields: Record<string, DataField> = {};

    // First, let's filter out breast auxiliary fields before processing
    const keysToProcess = Object.keys(processedData).filter((key) => {
      const lowerKey = key.toLowerCase();
      if (
        (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
        lowerKey.includes("per 100k")
      ) {
        return false;
      }
      return true;
    });

    // Rule 1: Identify fields that should have progress bars
    keysToProcess.forEach((key) => {
      // Skip metadata or null fields
      if (
        key.endsWith("_percentile") ||
        key.endsWith("_scaling") ||
        key.endsWith("MOE") ||
        processedData[key] === null ||
        processedData[key] === undefined
      ) {
        return;
      }

      const value = processedData[key];
      const lowerKey = key.toLowerCase();

      // Skip fields that should be filtered out (case-insensitive)
      let shouldSkip = false;
      for (const skipField of SKIP_FIELDS) {
        if (
          lowerKey.includes(skipField.toLowerCase()) ||
          lowerKey === skipField.toLowerCase()
        ) {
          shouldSkip = true;
          break;
        }
      }

      if (shouldSkip) {
        return;
      }

      const valueType = determineValueType(key, value);

      // Store processed field data
      processedFields[key] = {
        key,
        value,
        type: valueType,
        label: formatLabel(key),
        normalized: false,
        percentile: undefined,
        scalingMethod: undefined,
        moe: null,
      };

      // Determine if field should have a progress bar
      let shouldShowBar = false;

      // Show progress bar for percentage/rate types
      if (
        valueType === "percentage" ||
        valueType === "rate" ||
        valueType === "percentile"
      ) {
        shouldShowBar = true;
      }

      // Show progress bar for specific fields - be inclusive with cancer-related fields
      if (
        lowerKey.includes("per 100k") ||
        lowerKey.includes("per 1k") ||
        lowerKey.includes("cancer") ||
        lowerKey.includes("density") ||
        (valueType === "number" &&
          (lowerKey.includes("mortality") ||
            lowerKey.includes("birth") ||
            lowerKey.includes("income") ||
            lowerKey.includes("gdp") ||
            lowerKey.includes("co2") ||
            lowerKey.includes("population") ||
            lowerKey.includes("percent") ||
            lowerKey.includes("household") ||
            lowerKey.includes("age") ||
            lowerKey.includes("gini") ||
            lowerKey.includes("vacant") ||
            lowerKey.includes("commute")))
      ) {
        shouldShowBar = true;
      }

      if (shouldShowBar) {
        progressBarFields.add(key);
        normalizedFields.add(key);
      }
    });

    // Rule 2: Normalize each field that needs it using fullData
    normalizedFields.forEach((key) => {
      const field = processedFields[key];
      const value = field.value;
      const numValue = parseFloat(String(value));

      // Skip non-numeric values
      if (isNaN(numValue)) {
        return;
      }

      // Check if we already have a percentile from the map data
      const existingPercentile =
        processedData[`${key}_percentile`] !== undefined
          ? parseFloat(String(processedData[`${key}_percentile`]))
          : undefined;

      const existingScalingMethod = processedData[`${key}_scaling`];

      if (existingPercentile !== undefined && !isNaN(existingPercentile)) {
        // Field already has percentile data - just update our field record
        field.percentile = existingPercentile;
        field.scalingMethod = existingScalingMethod;
        field.normalized = true;
      } else {
        // Extract all values for this field from fullData
        const allValues = fullData.features
          .map((feature: { properties?: Record<string, any> }) => {
            if (feature.properties && feature.properties[key] !== undefined) {
              return parseFloat(String(feature.properties[key]));
            }
            return null;
          })
          .filter(
            (val: number | null): val is number => val !== null && !isNaN(val)
          );

        if (allValues.length === 0) {
          return;
        }

        // Calculate min/max and sort values
        const min = Math.min(...allValues);
        const max = Math.max(...allValues);
        const sortedValues = [...allValues].sort((a, b) => a - b);

        // Determine the best scaling method
        const method = determineOptimalScalingMethod(min, max, sortedValues);

        // Calculate percentile for this field's value
        const percentile = applyScaling(
          numValue,
          min,
          max,
          method,
          sortedValues
        );

        // Update field with normalized data
        field.percentile = Math.min(100, Math.max(0, percentile));
        field.scalingMethod = method;
        field.normalized = true;
        field.min = min;
        field.max = max;
      }
    });

    // Special handling for breast cancer fields
    // Find separate breast cancer fields that should be consolidated
    const breastField = Object.keys(processedData).find(
      (key) =>
        key.toLowerCase() === "breast (per 100k)" ||
        key.toLowerCase() === "breast per 100k"
    );

    const breastPercentileField = Object.keys(processedData).find(
      (key) =>
        key.toLowerCase().includes("breast") &&
        key.toLowerCase().includes("percentile")
    );

    const breastScalingField = Object.keys(processedData).find(
      (key) =>
        key.toLowerCase().includes("breast") &&
        key.toLowerCase().includes("scaling")
    );

    // If we have breast cancer data split across multiple fields, consolidate them
    if (breastField && (breastPercentileField || breastScalingField)) {
      // Get percentile value from the dedicated percentile field
      let percentileValue: number | undefined = undefined;
      if (breastPercentileField) {
        const rawPercentileValue = processedData[breastPercentileField];
        if (rawPercentileValue !== undefined && rawPercentileValue !== null) {
          percentileValue = parseFloat(
            String(rawPercentileValue).replace("%", "")
          );
          if (isNaN(percentileValue)) percentileValue = undefined;
        }
      }

      // Get scaling method from the dedicated scaling field
      const scalingMethod = breastScalingField
        ? processedData[breastScalingField]
        : undefined;

      // Update the main breast field with the consolidated information
      if (percentileValue !== undefined || scalingMethod !== undefined) {
        // Ensure the field is processed
        if (!processedFields[breastField]) {
          const value = processedData[breastField];
          const valueType = determineValueType(breastField, value);

          processedFields[breastField] = {
            key: breastField,
            value: value,
            type: valueType,
            label: formatLabel(breastField),
            normalized: false,
            percentile: undefined,
            scalingMethod: undefined,
            moe: null,
          };
        }

        // Update with consolidated data
        processedFields[breastField].percentile = percentileValue;
        processedFields[breastField].scalingMethod = scalingMethod;
        processedFields[breastField].normalized = true;

        // Ensure it has progress bar
        progressBarFields.add(breastField);
        normalizedFields.add(breastField);
      }
    }

    return {
      fields: processedFields,
      progressBarFields,
      normalizedFields,
    };
  }, [processedData, fullData]);

  // Intelligently categorize data fields
  const categories = useMemo<CategorizedData>(() => {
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

    // Define category patterns
    const categoryPatterns: Record<string, string[]> = {
      location: [
        "name",
        "county",
        "state",
        "country",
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
        "death",
        "death_rate",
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

    // Helper to check if a field belongs to a category
    const getCategoryForField = (
      field: string
    ): keyof CategorizedData | null => {
      const lowerField = field.toLowerCase();

      // Skip fields that should be filtered out - using case-insensitive comparison
      for (const skipField of SKIP_FIELDS) {
        // Check if field contains or equals any skip field (case-insensitive)
        if (
          lowerField.includes(skipField.toLowerCase()) ||
          lowerField === skipField.toLowerCase()
        ) {
          return null;
        }
      }

      // Special case for cancer-related fields - make sure these are always categorized as health
      if (
        lowerField.includes("cancer") ||
        lowerField.includes("per 100k") ||
        (lowerField.includes("breast") && !lowerField.includes("breast feed"))
      ) {
        return "health";
      }

      // Explicitly categorize certain fields
      if (lowerField.includes("per 100k")) {
        return "health";
      }
      if (
        lowerField === "death_rate" ||
        lowerField === "death rate" ||
        lowerField === "deaths"
      ) {
        return "health";
      }

      // Check each category for matches
      for (const [category, patterns] of Object.entries(categoryPatterns)) {
        if (
          patterns.some((pattern) => lowerField.includes(pattern.toLowerCase()))
        ) {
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

    // Now categorize fields using our processed data, skipping auxiliary breast fields
    Object.keys(processedDataWithMetrics.fields).forEach((key) => {
      const lowerKey = key.toLowerCase();

      // Skip auxiliary breast cancer fields completely (don't even add them to categories)
      if (
        (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
        lowerKey.includes("per 100k")
      ) {
        return;
      }

      const fieldInfo = processedDataWithMetrics.fields[key] as Record<
        string,
        any
      >;
      const category = getCategoryForField(key);
      if (!category) return;

      const moeKey = moePairs[key];
      const moeValue = moeKey ? processedData[moeKey] : null;

      categorized[category].push({
        key,
        label: fieldInfo.label,
        value: fieldInfo.value,
        moe: moeValue,
        type: fieldInfo.type,
        percentile: fieldInfo.percentile,
        scalingMethod: fieldInfo.scalingMethod,
      });
    });

    // Filter out ALL auxiliary breast cancer fields regardless of whether we have a main field
    // This ensures we never show the separate percentile and scaling fields
    categorized.health = categorized.health.filter((f) => {
      const lowerKey = f.key.toLowerCase();
      // Filter out breast percentile and breast scaling fields
      if (
        (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
        lowerKey.includes("per 100k")
      ) {
        return false;
      }
      return true;
    });

    // Check if any special manual addition is needed for breast fields
    const breastFields = Object.keys(processedData).filter(
      (key) =>
        key.toLowerCase().includes("breast") &&
        key.toLowerCase().includes("per 100k") &&
        !key.toLowerCase().includes("_percentile") &&
        !key.toLowerCase().includes("_scaling")
    );

    // If we have breast fields in the data but not in our categories
    if (
      breastFields.length > 0 &&
      !categorized.health.some((f) => f.key.toLowerCase().includes("breast"))
    ) {
      breastFields.forEach((breastField) => {
        if (processedDataWithMetrics.fields[breastField]) {
          const fieldInfo = processedDataWithMetrics.fields[breastField];
          categorized.health.push({
            key: breastField,
            label: fieldInfo.label || formatLabel(breastField),
            value: fieldInfo.value || processedData[breastField],
            moe: null,
            type: fieldInfo.type || "rate",
            percentile: fieldInfo.percentile,
            scalingMethod: fieldInfo.scalingMethod,
          });
        } else if (
          processedData[breastField] !== null &&
          processedData[breastField] !== undefined
        ) {
          // If it wasn't in processedDataWithMetrics but is in processedData
          const valueType = determineValueType(
            breastField,
            processedData[breastField]
          );
          categorized.health.push({
            key: breastField,
            label: formatLabel(breastField),
            value: processedData[breastField],
            moe: null,
            type: valueType,
            percentile: undefined,
            scalingMethod: undefined,
          });
        }
      });
    }
    return categorized;
  }, [processedData, processedDataWithMetrics]);

  // Render a data field with additional filtering for breast auxiliary fields
  const renderDataField = (field: DataField) => {
    const { key, label, value, moe, type, percentile, scalingMethod } = field;

    // Skip showing empty values
    if (value === null || value === undefined) return null;

    // Additional filter to skip breast percentile and scaling fields
    const lowerKey = key.toLowerCase();
    if (
      (lowerKey.includes("breast percentile") ||
        lowerKey.includes("breast scaling")) &&
      lowerKey.includes("per 100k")
    ) {
      return null;
    }

    // Format values for display
    const formattedValue = formatValue(value, key);

    // Check if this field should have a progress bar
    const shouldShowBar = processedDataWithMetrics.progressBarFields.has(key);

    // If it's not a progress bar field, render simple value display
    if (!shouldShowBar) {
      return (
        <div key={key} className="col-span-2">
          <div className="flex justify-between items-center mb-1">
            <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
            <div className="flex items-center">
              <p className="font-medium text-gray-800 dark:text-white">
                {formattedValue}
              </p>
              {moe && (
                <span className="text-xs ml-1 text-gray-500">
                  ±{formatValue(moe)}
                </span>
              )}
            </div>
          </div>
        </div>
      );
    }

    // For progress bar width and color
    let progressWidth: number;
    let progressColor: string;
    let percentileText: string | null = null;

    // Handle percentage types differently from percentile-based types
    if (type === "percentage") {
      // For percentage fields, use the actual percentage value (0-100%)
      const percentValue = parseFloat(String(value).replace("%", ""));
      progressWidth = isNaN(percentValue)
        ? 0
        : Math.min(100, Math.max(0, percentValue));
      progressColor = getColorForValue(progressWidth);
    } else if (percentile !== undefined) {
      // For fields with percentile data from normalized values
      progressWidth = percentile;
      progressColor = getColorForValue(percentile);
      percentileText = `${percentile.toFixed(1)}%`;

      // Add scaling method to tooltip text if available
      if (scalingMethod) {
        percentileText = `${percentile.toFixed(1)}% (${scalingMethod})`;
      }
    } else {
      // Default fallback - should rarely happen with our new logic
      const numValue = parseFloat(String(value));

      if (isNaN(numValue)) {
        progressWidth = 0;
        progressColor = getColorForValue(0);
      } else {
        // Use a simple linear scale as fallback
        let estimatedPercentile = 50;

        if (type === "rate") {
          if (key.toLowerCase().includes("per 100k")) {
            estimatedPercentile = Math.min(100, (numValue / 100) * 100);
          } else {
            estimatedPercentile = Math.min(100, (numValue / 10) * 100);
          }
        } else if (type === "years") {
          estimatedPercentile = Math.min(
            100,
            Math.max(0, ((numValue - 50) / 40) * 100)
          );
        } else {
          estimatedPercentile = Math.min(
            100,
            Math.max(0, (numValue / 100) * 100)
          );
        }

        progressWidth = estimatedPercentile;
        progressColor = getColorForValue(estimatedPercentile);
      }
    }

    // Field information for tooltip (including min/max if available)
    const fieldInfo = processedDataWithMetrics.fields[key] as Record<
      string,
      any
    >;
    let tooltipText =
      type === "percentage"
        ? `Value: ${formattedValue}`
        : `Value: ${formattedValue}`;

    if (percentileText) {
      tooltipText += `, Percentile: ${percentileText}`;
    }

    if (
      fieldInfo &&
      fieldInfo.min !== undefined &&
      fieldInfo.max !== undefined
    ) {
      tooltipText += `, Range: ${formatValue(
        fieldInfo.min,
        key
      )} - ${formatValue(fieldInfo.max, key)}`;
    }

    return (
      <div key={key} className="col-span-2">
        <div className="flex justify-between items-center mb-1">
          <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
          <div className="flex items-center">
            <p className="font-medium text-gray-800 dark:text-white">
              {formattedValue}
            </p>
            {moe && (
              <span className="text-xs ml-1 text-gray-500">
                ±{formatValue(moe)}
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-1">
            <div
              className="h-2 rounded-full"
              style={{
                width: `${progressWidth}%`,
                backgroundColor: progressColor,
              }}
              title={tooltipText}
            ></div>
          </div>
          {/* Show percentile text if available */}
          {percentileText && (
            <div className="text-xs text-gray-500 mt-0.5 text-right">
              {percentileText}
            </div>
          )}
        </div>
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
      const latField = fields.find((f: DataField) =>
        f.key.toLowerCase().includes("latitude")
      );
      const longField = fields.find((f: DataField) =>
        f.key.toLowerCase().includes("longitude")
      );

      // Remove them from the fields list if both exist
      let otherFields = fields;
      let hasCoordinates = false;

      if (latField && longField) {
        otherFields = fields.filter(
          (f: DataField) =>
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
              {otherFields.map((field: DataField) => renderDataField(field))}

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
      // Find cancer-related fields and filter out the breast auxiliary fields first
      const filteredFields = fields.filter((f: DataField) => {
        const lowerKey = f.key.toLowerCase();
        // Explicitly filter out the auxiliary breast cancer fields
        if (
          (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
          lowerKey.includes("per 100k")
        ) {
          return false;
        }
        return true;
      });

      // Now proceed with normal categorization of the filtered fields
      const cancerFields = filteredFields
        .filter((f: DataField) => {
          const lowerKey = f.key.toLowerCase();
          return (
            lowerKey.includes("per 100k") ||
            lowerKey.includes("cancer") ||
            lowerKey.includes("breast") ||
            lowerKey.includes("lung") ||
            lowerKey.includes("prostate") ||
            lowerKey.includes("colon") ||
            lowerKey.includes("bladder") ||
            lowerKey.includes("brain") ||
            lowerKey.includes("cervix") ||
            lowerKey.includes("esophagus") ||
            lowerKey.includes("kidney") ||
            lowerKey.includes("leukemia") ||
            lowerKey.includes("liver") ||
            lowerKey.includes("skin") ||
            lowerKey.includes("oral") ||
            lowerKey.includes("ovary") ||
            lowerKey.includes("pancreas") ||
            lowerKey.includes("stomach") ||
            lowerKey.includes("thyroid") ||
            lowerKey.includes("uterus")
          );
        })
        .sort((a: DataField, b: DataField) => a.key.localeCompare(b.key));

      const otherHealthFields = filteredFields.filter((f: DataField) => {
        const lowerKey = f.key.toLowerCase();
        return !(
          lowerKey.includes("per 100k") ||
          lowerKey.includes("cancer") ||
          lowerKey.includes("breast") ||
          lowerKey.includes("lung") ||
          lowerKey.includes("prostate") ||
          lowerKey.includes("colon") ||
          lowerKey.includes("bladder") ||
          lowerKey.includes("brain") ||
          lowerKey.includes("cervix") ||
          lowerKey.includes("esophagus") ||
          lowerKey.includes("kidney") ||
          lowerKey.includes("leukemia") ||
          lowerKey.includes("liver") ||
          lowerKey.includes("skin") ||
          lowerKey.includes("oral") ||
          lowerKey.includes("ovary") ||
          lowerKey.includes("pancreas") ||
          lowerKey.includes("stomach") ||
          lowerKey.includes("thyroid") ||
          lowerKey.includes("uterus")
        );
      });

      return (
        <div className="mb-5">
          <div className="flex items-center mb-2">
            <i className={`mr-2 ${colorClass}`}></i>
            <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {/* Cancer fields first */}
              {cancerFields.map((field: DataField) => renderDataField(field))}

              {/* Other health fields */}
              {otherHealthFields.map((field: DataField) =>
                renderDataField(field)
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
            {fields.map((field: DataField) => renderDataField(field))}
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
