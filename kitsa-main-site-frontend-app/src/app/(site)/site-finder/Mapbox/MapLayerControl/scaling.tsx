// scaling.ts - Shared data scaling utility for SiteFinder app

import { Feature } from "@/types/sitefinder";

// Constants - Color scale for data visualization
export const COLORS = [
  "#c3ccf1", // Lightest blue - lowest values
  "#7289dc",
  "#48e9ed",
  "#3ef436", // Green - mid-low values
  "#e1e931", // Yellow - middle values
  "#fd8015", // Orange - mid-high values
  "#ff0300", // Red - high values
  "#800026", // Dark red - highest values
];

// Fixed percentage breaks for the normalized values (0-100%)
export const FIXED_BREAKS = [12.5, 25, 37.5, 50, 62.5, 75, 87.5];

// Scaling function types
export type ScalingMethod =
  | "linear"
  | "logarithmic"
  | "squareRoot"
  | "quantile";

// Functions for different scaling approaches
export const scaling = {
  // Linear normalization (0-100%)
  linear: (value: number, min: number, max: number): number => {
    if (max === min) return 50; // If all values are the same, return middle percentage
    return ((value - min) / (max - min)) * 100;
  },

  // Logarithmic scaling (better for data with large ranges)
  logarithmic: (value: number, min: number, max: number): number => {
    // Handle special cases
    if (min <= 0) {
      // Adjust for non-positive values by adding an offset
      const offset = min <= 0 ? Math.abs(min) + 1 : 0;
      min = min + offset;
      max = max + offset;
      value = value + offset;
    }

    // Use natural log (base e)
    const logMin = Math.log(min);
    const logMax = Math.log(max);
    const logValue = Math.log(value);

    // Normalize the log values to 0-100%
    return ((logValue - logMin) / (logMax - logMin)) * 100;
  },

  // Square root scaling (moderate compression of high values)
  squareRoot: (value: number, min: number, max: number): number => {
    // Ensure non-negative values
    const offset = min < 0 ? Math.abs(min) : 0;
    min = min + offset;
    max = max + offset;
    value = value + offset;

    // Apply square root transformation
    const sqrtMin = Math.sqrt(min);
    const sqrtMax = Math.sqrt(max);
    const sqrtValue = Math.sqrt(value);

    // Normalize to 0-100%
    return ((sqrtValue - sqrtMin) / (sqrtMax - sqrtMin)) * 100;
  },

  // Quantile-based scaling (even distribution regardless of original values)
  quantile: (value: number, sortedValues: number[]): number => {
    // Find the index of the closest value in the sorted array
    const index = sortedValues.findIndex((v) => v >= value);
    if (index === -1) return 100; // Value is larger than all values in the array

    // Calculate the percentile
    return (index / (sortedValues.length - 1)) * 100;
  },
};

// Function to determine the best scaling method based on data characteristics
export const determineOptimalScalingMethod = (
  min: number,
  max: number,
  values: number[]
): ScalingMethod => {
  // Calculate the ratio between max and min (after ensuring min is positive)
  const adjustedMin = min <= 0 ? 1 : min;
  const ratio = max / adjustedMin;

  // Calculate statistics to help determine skew
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const median = values[Math.floor(values.length / 2)];
  const meanMedianRatio = mean / median;

  // Check data range and distribution characteristics
  if (ratio > 100) {
    // Very large range - use logarithmic scaling
    return "logarithmic";
  } else if (ratio > 20 || meanMedianRatio > 2) {
    // Moderately large range or positively skewed - use square root scaling
    return "squareRoot";
  } else if (values.length > 50) {
    // For datasets with many values, check for outliers
    const q1Index = Math.floor(values.length * 0.25);
    const q3Index = Math.floor(values.length * 0.75);
    const q1 = values[q1Index];
    const q3 = values[q3Index];
    const iqr = q3 - q1;

    // Check if there are extreme outliers (beyond 3*IQR from Q3)
    if (max > q3 + 3 * iqr) {
      // Data has extreme outliers - consider quantile-based scaling
      return "quantile";
    }
  }

  // Default to linear scaling for well-behaved distributions
  return "linear";
};

// Function to find min and max values in a set of features for a property
export const findMinMaxValues = (
  features: Feature[],
  propertyName: string
): { min: number; max: number } => {
  let min = Infinity;
  let max = -Infinity;

  features.forEach((feature) => {
    if (feature.properties && feature.properties[propertyName] != null) {
      const value = parseFloat(feature.properties[propertyName]);
      if (!isNaN(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  });

  // Handle edge case where no valid values were found
  if (min === Infinity || max === -Infinity) {
    min = 0;
    max = 100;
  }

  return { min, max };
};

// Function to get color based on normalized value
export const getColorForValue = (normalizedValue: number): string => {
  if (normalizedValue <= FIXED_BREAKS[0]) return COLORS[0];
  if (normalizedValue <= FIXED_BREAKS[1]) return COLORS[1];
  if (normalizedValue <= FIXED_BREAKS[2]) return COLORS[2];
  if (normalizedValue <= FIXED_BREAKS[3]) return COLORS[3];
  if (normalizedValue <= FIXED_BREAKS[4]) return COLORS[4];
  if (normalizedValue <= FIXED_BREAKS[5]) return COLORS[5];
  if (normalizedValue <= FIXED_BREAKS[6]) return COLORS[6];
  return COLORS[7];
};

// Function to apply scaling to a data point
export const applyScaling = (
  value: number,
  min: number,
  max: number,
  method: ScalingMethod,
  sortedValues?: number[]
): number => {
  switch (method) {
    case "logarithmic":
      return scaling.logarithmic(value, min, max);
    case "squareRoot":
      return scaling.squareRoot(value, min, max);
    case "quantile":
      if (!sortedValues || sortedValues.length === 0) {
        return scaling.linear(value, min, max);
      }
      return scaling.quantile(value, sortedValues);
    case "linear":
    default:
      return scaling.linear(value, min, max);
  }
};

// A utility for normalizing a list of numeric values
export const normalizeDataset = (
  data: Array<{ [key: string]: any }>,
  propertyName: string,
  outputPropertyName: string = `${propertyName}_normalized`
): Array<{ [key: string]: any }> => {
  // Extract and filter numeric values
  const numericValues = data
    .map((item) => parseFloat(item[propertyName]))
    .filter((val) => !isNaN(val));

  if (numericValues.length === 0) {
    return data;
  }

  // Find min and max
  const min = Math.min(...numericValues);
  const max = Math.max(...numericValues);

  // Sort for possible quantile scaling
  const sortedValues = [...numericValues].sort((a, b) => a - b);

  // Determine best scaling method
  const method = determineOptimalScalingMethod(min, max, sortedValues);

  // Apply scaling to each item
  return data.map((item) => {
    const value = parseFloat(item[propertyName]);
    if (isNaN(value)) {
      return { ...item, [outputPropertyName]: null };
    }

    const normalizedValue = applyScaling(value, min, max, method, sortedValues);
    return {
      ...item,
      [outputPropertyName]: normalizedValue,
      [`${propertyName}_scaling`]: method,
    };
  });
};
