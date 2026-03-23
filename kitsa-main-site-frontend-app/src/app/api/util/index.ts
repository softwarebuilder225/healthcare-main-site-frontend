import { AxiosResponse } from "axios";

// ============================================================================
// HELPER FUNCTIONS FOR CONSISTENT API RESPONSE HANDLING
// ============================================================================

/**
 * Handles API response validation and error checking
 *
 * Validation order:
 * 1. First checks HTTP status code (must be 200, or custom if specified)
 * 2. Then checks response data status — two modes:
 *    a. Success mode (default): throws if status !== "success"
 *    b. Error mode (errorStatus set): throws if status === errorStatus value
 *
 * Options:
 * - checkSuccess: Check for "success" status in response data (default: true)
 * - checkHttpStatus: Custom HTTP status code to check (default: 200)
 * - skipHttpStatusCheck: Skip HTTP status validation
 * - skipDataStatusCheck: Skip all response data status validation
 * - errorStatus: When set, throws if responseData.status === this value
 *                (overrides checkSuccess; use for backends that signal errors
 *                 with status: "error" or status: "FAILED" instead of
 *                 omitting status: "success")
 * - defaultErrorMessage: Custom error message if validation fails
 */
export function handleApiResponse<T = any>(
  response: AxiosResponse,
  options: {
    checkSuccess?: boolean;
    checkHttpStatus?: number;
    skipHttpStatusCheck?: boolean;
    skipDataStatusCheck?: boolean;
    errorStatus?: string;
    defaultErrorMessage?: string;
  } = {}
): T {
  const {
    checkSuccess = true,
    checkHttpStatus = 200,
    skipHttpStatusCheck = false,
    skipDataStatusCheck = false,
    errorStatus,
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

  // Step 2: Check response data status
  if (!skipDataStatusCheck) {
    if (errorStatus !== undefined) {
      // Error mode: throw when status matches the known error value
      if (responseData?.status === errorStatus) {
        throw new Error(
          responseData?.message || defaultErrorMessage || "Request failed"
        );
      }
    } else if (checkSuccess) {
      // Success mode: throw when status is not "success"
      if (responseData?.status !== "success") {
        throw new Error(
          responseData?.message || defaultErrorMessage || "Request failed"
        );
      }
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
