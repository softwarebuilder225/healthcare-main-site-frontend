import { AxiosResponse } from "axios";

// ============================================================================
// HELPER FUNCTIONS FOR CONSISTENT API RESPONSE HANDLING
// ============================================================================

/**
 * Handles API response validation and error checking
 *
 * Validation order:
 * 1. First checks HTTP status code (must be 200, or custom if specified)
 * 2. Then checks response data status (must be "success")
 *
 * Options:
 * - checkSuccess: Check for "success" status in response data (default: true)
 * - checkHttpStatus: Custom HTTP status code to check (default: 200)
 * - skipHttpStatusCheck: Skip HTTP status validation
 * - skipDataStatusCheck: Skip response data status validation
 * - defaultErrorMessage: Custom error message if validation fails
 */
export function handleApiResponse<T = any>(
  response: AxiosResponse,
  options: {
    checkSuccess?: boolean;
    checkHttpStatus?: number;
    skipHttpStatusCheck?: boolean;
    skipDataStatusCheck?: boolean;
    defaultErrorMessage?: string;
  } = {}
): T {
  const {
    checkSuccess = true, // Default to true - check for "success" status
    checkHttpStatus = 200, // Default to 200
    skipHttpStatusCheck = false,
    skipDataStatusCheck = false,
    defaultErrorMessage,
  } = options;
  const responseData = response.data;

  // Step 1: Check HTTP status code first (must be 200 by default)
  if (!skipHttpStatusCheck) {
    if (response.status !== checkHttpStatus) {
      throw new Error(
        responseData?.exception ||
          responseData?.message ||
          defaultErrorMessage ||
          "Request failed"
      );
    }
  }

  // Step 2: Check response data status (must be "success" by default)
  if (!skipDataStatusCheck) {
    if (checkSuccess && responseData?.status !== "success") {
      throw new Error(
        responseData?.message || defaultErrorMessage || "Request failed"
      );
    }
  }

  return responseData as T;
}

/**
 * Wraps error handling with consistent error messages
 */
export function handleApiError(error: unknown, defaultMessage: string): never {
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(defaultMessage);
}
