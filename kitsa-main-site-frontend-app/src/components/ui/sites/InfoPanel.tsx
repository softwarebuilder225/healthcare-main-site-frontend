import React, { useMemo, useCallback } from "react";
import { X } from "lucide-react";

// Import shared scaling utilities
import {
  getColorForValue,
  determineOptimalScalingMethod,
  applyScaling,
} from "@/app/(site)/s/Mapbox/MapLayerControl/scaling";
import {
  InfoPanelProps,
  DataField,
  CategorizedData,
  ProcessedDataMetrics,
} from "@/types/sites/site-finder";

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
  "_scaling", // Skip scaling method indicators
  "_percentile", // Skip raw percentile fields
];

// Define category patterns as module-level constant
const CATEGORY_PATTERNS: Record<string, string[]> = {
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

// Cancer-related field patterns for health categorization
const CANCER_PATTERNS = [
  "per 100k",
  "cancer",
  "breast",
  "lung",
  "prostate",
  "colon",
  "bladder",
  "brain",
  "cervix",
  "esophagus",
  "kidney",
  "leukemia",
  "liver",
  "skin",
  "oral",
  "ovary",
  "pancreas",
  "stomach",
  "thyroid",
  "uterus",
];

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
  // Memoized utility functions
  const formatValue = useCallback((value: any, key: string = ""): string => {
    if (value === null || value === undefined) return "—"; // Em dash for null values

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
      return numValue.toFixed(1);
    }

    return String(value);
  }, []);

  // Memoized label formatter
  const formatLabel = useCallback((key: string): string => {
    let formattedKey = key.replace(/[_-]/g, " ");

    // Handle per 100k/1k suffix
    let suffix = "";
    if (formattedKey.toLowerCase().includes("per 100k")) {
      suffix = " (per 100k)";
      formattedKey = formattedKey.replace(/per 100k/i, "");
    } else if (formattedKey.toLowerCase().includes("per 1k")) {
      suffix = " (per 1k)";
      formattedKey = formattedKey.replace(/per 1k/i, "");
    }

    // Capitalize and handle abbreviations
    formattedKey = formattedKey
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/\bMoe\b/g, "MOE")
      .replace(/\bGdp\b/g, "GDP")
      .replace(/\bCo2\b/g, "CO₂")
      .replace(/\bBmi\b/g, "BMI")
      .replace(/\bHiv\b/g, "HIV")
      .replace(/\bTo\b/g, "to");

    return formattedKey + suffix;
  }, []);

  // Memoized value type determination
  const determineValueType = useCallback(
    (key: string, value: any): DataField["type"] => {
      const lowerKey = key.toLowerCase();

      if (value === null || value === undefined) return "text";

      if (
        lowerKey.includes("percent") ||
        lowerKey.endsWith("pct") ||
        (typeof value === "string" && value.includes("%"))
      ) {
        return "percentage";
      }

      if (
        lowerKey.includes("per 100k") ||
        lowerKey.includes("per 1k") ||
        lowerKey.includes("rate")
      ) {
        return "rate";
      }

      if (lowerKey.includes("prevalence")) return "percentage";
      if (lowerKey.includes("age") || lowerKey.includes("years"))
        return "years";
      if (
        lowerKey.includes("income") ||
        lowerKey.includes("mortgage") ||
        lowerKey.includes("rent") ||
        lowerKey.includes("gdp")
      ) {
        return "money";
      }

      if (typeof value === "number" || !isNaN(parseFloat(String(value)))) {
        return "number";
      }

      return "text";
    },
    []
  );

  // Optimized field cleaning with memoization
  const processedData = useMemo(() => {
    const cleanedData: Record<string, any> = { ...data };

    // Batch process special field renaming
    const fieldMappings = [
      { from: "women aged", to: "WomenAged15to50" },
      { from: "enrolled in school", to: "EnrolledInSchool" },
      { from: "k 12 enrollment", to: "K12Enrollment" },
    ];

    Object.keys(cleanedData).forEach((key) => {
      const lowerKey = key.toLowerCase();

      for (const mapping of fieldMappings) {
        if (lowerKey.includes(mapping.from)) {
          const value = cleanedData[key];
          delete cleanedData[key];
          cleanedData[mapping.to] = value;
          break;
        }
      }

      // Handle country name field
      if (key === "Country Name") {
        cleanedData["CountryName"] = cleanedData[key];
        delete cleanedData["Country Name"];
      }
    });

    return cleanedData;
  }, [data]);

  // Optimized data processing with metrics
  const processedDataWithMetrics = useMemo<ProcessedDataMetrics>(() => {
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

    // Pre-filter keys to avoid repeated filtering
    const keysToProcess = Object.keys(processedData).filter((key) => {
      const lowerKey = key.toLowerCase();
      return !(
        (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
        lowerKey.includes("per 100k")
      );
    });

    // Process fields in batches
    keysToProcess.forEach((key) => {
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

      // Check skip fields efficiently
      const shouldSkip = SKIP_FIELDS.some(
        (skipField) =>
          lowerKey.includes(skipField.toLowerCase()) ||
          lowerKey === skipField.toLowerCase() ||
          lowerKey === "st"
      );

      if (shouldSkip) return;

      const valueType = determineValueType(key, value);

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

      // Determine progress bar eligibility
      const shouldShowBar =
        valueType === "percentage" ||
        valueType === "rate" ||
        valueType === "percentile" ||
        lowerKey.includes("per 100k") ||
        lowerKey.includes("per 1k") ||
        lowerKey.includes("cancer") ||
        lowerKey.includes("breast") ||
        lowerKey.includes("thyroid") ||
        lowerKey.includes("prostate") ||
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
            lowerKey.includes("commute")));

      if (shouldShowBar) {
        progressBarFields.add(key);
        normalizedFields.add(key);
      }
    });

    // Normalize fields that need it
    normalizedFields.forEach((key) => {
      const field = processedFields[key];
      const value = field.value;
      const numValue = parseFloat(String(value));

      if (isNaN(numValue)) return;

      // Check for existing percentile data
      const existingPercentile = processedData[`${key}_percentile`];
      const existingScalingMethod = processedData[`${key}_scaling`];

      if (
        existingPercentile !== undefined &&
        !isNaN(parseFloat(String(existingPercentile)))
      ) {
        field.percentile = parseFloat(String(existingPercentile));
        field.scalingMethod = existingScalingMethod;
        field.normalized = true;
      } else {
        // Calculate percentile from fullData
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

        if (allValues.length === 0) return;

        const min = Math.min(...allValues);
        const max = Math.max(...allValues);
        const sortedValues = [...allValues].sort((a, b) => a - b);
        const method = determineOptimalScalingMethod(min, max, sortedValues);
        const percentile = applyScaling(
          numValue,
          min,
          max,
          method,
          sortedValues
        );

        field.percentile = Math.min(100, Math.max(0, percentile));
        field.scalingMethod = method;
        field.normalized = true;
        field.min = min;
        field.max = max;
      }
    });

    return {
      fields: processedFields,
      progressBarFields,
      normalizedFields,
    };
  }, [processedData, fullData, determineValueType, formatLabel]);

  // Optimized category helper function
  const getCategoryForField = useCallback(
    (field: string): keyof CategorizedData | null => {
      const lowerField = field.toLowerCase();

      // Skip fields check
      if (
        SKIP_FIELDS.some(
          (skipField) =>
            lowerField.includes(skipField.toLowerCase()) ||
            lowerField === skipField.toLowerCase()
        )
      ) {
        return null;
      }

      // Special cases for health
      if (lowerField.includes("cancer") || lowerField.includes("per 100k")) {
        return "health";
      }

      if (
        lowerField === "death_rate" ||
        lowerField === "death rate" ||
        lowerField === "deaths"
      ) {
        return "health";
      }

      // Check categories efficiently
      for (const [category, patterns] of Object.entries(CATEGORY_PATTERNS)) {
        if (
          patterns.some((pattern) => lowerField.includes(pattern.toLowerCase()))
        ) {
          return category as keyof CategorizedData;
        }
      }

      return "other";
    },
    []
  );

  // Optimized categorization
  const categories = useMemo<CategorizedData>(() => {
    const categorized: CategorizedData = {
      location: [],
      population: [],
      demographics: [],
      health: [],
      environment: [],
      economy: [],
      other: [],
    };

    // Find MOE pairs efficiently
    const moePairs: Record<string, string> = {};
    Object.keys(processedData).forEach((key) => {
      if (key.toLowerCase().includes("moe")) {
        const baseKey = key
          .toLowerCase()
          .replace(/\s+moe\s*$/, "")
          .trim();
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

    // Categorize fields
    Object.keys(processedDataWithMetrics.fields).forEach((key) => {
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

    // Filter health fields
    categorized.health = categorized.health.filter((f) => {
      const lowerKey = f.key.toLowerCase();
      return !(
        (lowerKey.includes("_percentile") || lowerKey.includes("_scaling")) &&
        lowerKey.includes("per 100k")
      );
    });

    return categorized;
  }, [processedData, processedDataWithMetrics, getCategoryForField]);

  // Optimized field renderer
  const renderDataField = useCallback(
    (field: DataField) => {
      const { key, label, value, moe, type, percentile } = field;

      if (value === null || value === undefined) return null;

      const formattedValue = formatValue(value, key);
      const shouldShowBar = processedDataWithMetrics.progressBarFields.has(key);

      if (!shouldShowBar) {
        return (
          <div key={key} className="col-span-2">
            <div className="flex justify-between items-center mb-1">
              <p className="text-sm text-muted-foreground dark:text-border">
                {label}
              </p>
              <div className="flex items-center">
                <p className="font-medium text-foreground dark:text-white">
                  {formattedValue}
                </p>
                {moe && (
                  <span className="text-xs ml-1 text-muted-foreground">
                    ±{formatValue(moe)}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      }

      // Calculate progress bar properties
      let progressWidth: number;
      let progressColor: string;
      let percentileText: string | null = null;

      if (type === "percentage") {
        const percentValue = parseFloat(String(value).replace("%", ""));
        progressWidth = isNaN(percentValue)
          ? 0
          : Math.min(100, Math.max(0, percentValue));
        progressColor = getColorForValue(progressWidth);
      } else if (percentile !== undefined) {
        progressWidth = percentile;
        progressColor = getColorForValue(percentile);
        percentileText = `${percentile.toFixed(1)}%`;
      } else {
        // Fallback calculation
        const numValue = parseFloat(String(value));
        if (isNaN(numValue)) {
          progressWidth = 0;
          progressColor = getColorForValue(0);
        } else {
          let estimatedPercentile = 50;
          if (type === "rate") {
            estimatedPercentile = key.toLowerCase().includes("per 100k")
              ? Math.min(100, (numValue / 100) * 100)
              : Math.min(100, (numValue / 10) * 100);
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

      // Create tooltip
      const fieldInfo = processedDataWithMetrics.fields[key] as Record<
        string,
        any
      >;
      let tooltipText = `Value: ${formattedValue}`;

      if (percentileText) {
        tooltipText += `, Percentile: ${percentileText}`;
      }

      if (fieldInfo?.min !== undefined && fieldInfo?.max !== undefined) {
        tooltipText += `, Range: ${formatValue(
          fieldInfo.min,
          key
        )} - ${formatValue(fieldInfo.max, key)}`;
      }

      return (
        <div key={key} className="col-span-2">
          <div className="flex justify-between items-center mb-1">
            <p className="text-sm text-muted-foreground dark:text-border">{label}</p>
            <div className="flex items-center">
              <p className="font-medium text-foreground dark:text-white">
                {formattedValue}
              </p>
              {moe && (
                <span className="text-xs ml-1 text-muted-foreground">
                  ±{formatValue(moe)}
                </span>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="w-full bg-muted dark:bg-gray-600 rounded-full h-2 mt-1">
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${progressWidth}%`,
                  backgroundColor: progressColor,
                }}
                title={tooltipText}
              />
            </div>
            {percentileText && (
              <div className="text-xs text-muted-foreground mt-0.5 text-right">
                {percentileText}
              </div>
            )}
          </div>
        </div>
      );
    },
    [formatValue, processedDataWithMetrics]
  );

  // Optimized category renderer
  const renderCategory = useCallback(
    (title: string, categoryKey: keyof CategorizedData, colorClass: string) => {
      const fields = categories[categoryKey];
      if (!fields || fields.length === 0) return null;

      // Special handling for location category
      if (categoryKey === "location") {
        const latField = fields.find((f: DataField) =>
          f.key.toLowerCase().includes("latitude")
        );
        const longField = fields.find((f: DataField) =>
          f.key.toLowerCase().includes("longitude")
        );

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
          <div className="mb-5" key={categoryKey}>
            <div className="flex items-center mb-2">
              <i className={`mr-2 ${colorClass}`} />
              <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
            </div>
            <div className="bg-card dark:bg-gray-800 rounded-lg p-2 shadow-sm">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {otherFields.map((field: DataField) => renderDataField(field))}
                {hasCoordinates && latField && longField && (
                  <div key="coordinates" className="col-span-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2">
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground dark:text-border">
                          {latField.label}
                        </p>
                        <p className="font-medium text-foreground dark:text-white">
                          {formatValue(latField.value, latField.key)}
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground dark:text-border">
                          {longField.label}
                        </p>
                        <p className="font-medium text-foreground dark:text-white">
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

      // Special handling for health category
      if (categoryKey === "health") {
        const filteredFields = fields.filter((f: DataField) => {
          const lowerKey = f.key.toLowerCase();
          return !(
            (lowerKey.includes("_percentile") ||
              lowerKey.includes("_scaling")) &&
            lowerKey.includes("per 100k")
          );
        });

        const cancerFields = filteredFields
          .filter((f: DataField) => {
            const lowerKey = f.key.toLowerCase();
            return CANCER_PATTERNS.some((pattern) =>
              lowerKey.includes(pattern)
            );
          })
          .sort((a: DataField, b: DataField) => a.key.localeCompare(b.key));

        const otherHealthFields = filteredFields.filter((f: DataField) => {
          const lowerKey = f.key.toLowerCase();
          return !CANCER_PATTERNS.some((pattern) => lowerKey.includes(pattern));
        });

        return (
          <div className="mb-5" key={categoryKey}>
            <div className="flex items-center mb-2">
              <i className={`mr-2 ${colorClass}`} />
              <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
            </div>
            <div className="bg-card dark:bg-gray-800 rounded-lg p-2 shadow-sm">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {cancerFields.map((field: DataField) => renderDataField(field))}
                {otherHealthFields.map((field: DataField) =>
                  renderDataField(field)
                )}
              </div>
            </div>
          </div>
        );
      }

      // Standard category rendering
      return (
        <div className="mb-5" key={categoryKey}>
          <div className="flex items-center mb-2">
            <i className={`mr-2 ${colorClass}`} />
            <h3 className={`text-lg font-semibold ${colorClass}`}>{title}</h3>
          </div>
          <div className="bg-card dark:bg-gray-800 rounded-lg p-2 shadow-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {fields.map((field: DataField) => renderDataField(field))}
            </div>
          </div>
        </div>
      );
    },
    [categories, renderDataField, formatValue]
  );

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
          <h2 className="text-xl font-bold text-foreground">{title}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-foreground hover:text-gray-200 focus:outline-none rounded-full hover:bg-primary p-1"
          aria-label="Close"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Main content area with scrolling */}
      <div className="bg-card dark:bg-gray-800 p-5 overflow-y-auto flex-grow">
        {renderCategory(
          "Location",
          "location",
          "text-indigo-600 dark:text-indigo-400"
        )}
        {renderCategory(
          "Population",
          "population",
          "text-primary dark:text-primary"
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
          "text-muted-foreground dark:text-muted-foreground"
        )}
      </div>
    </div>
  );
};

export default InfoPanel;
