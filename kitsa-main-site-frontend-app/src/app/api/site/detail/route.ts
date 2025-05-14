import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * GET handler for site details API
 * This proxies requests to the backend API and handles authentication
 */
export async function GET(request: NextRequest) {
  try {
    // Get profile_id from query parameters
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profile_id");
    const page = searchParams.get("page") || "0";
    const limit = searchParams.get("limit") || "20";
    const sortBy = searchParams.get("sort_by") || "name";
    const sortDir = searchParams.get("sort_dir") || "asc";

    // Validate required parameters
    if (!profileId) {
      return NextResponse.json(
        {
          status: "error",
          message: "Missing required parameter: profile_id",
        },
        { status: 400 }
      );
    }

    console.log(`Fetching site details for Profile ID: ${profileId}`);

    // Get authorization token from cookies or request header
    const cookieStore = cookies();
    const tokenFromCookie = cookieStore.get("auth-token")?.value;
    const authHeader = request.headers.get("authorization");
    
    // Use token from cookie or header, prioritizing header
    const token = authHeader?.replace("Bearer ", "") || tokenFromCookie;

    // Prepare headers for backend request
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Set up backend API URL from environment variables or use default
    const apiBaseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://api.kitsa.ai";

    // Construct backend URL with all parameters
    const backendParams = new URLSearchParams();
    backendParams.append("profile_id", profileId);
    backendParams.append("trials_page", page);
    backendParams.append("trials_limit", limit);
    backendParams.append("trials_sort_by", sortBy);
    backendParams.append("trials_sort_dir", sortDir);
    
    // Build the complete API URL
    const apiUrl = `${apiBaseUrl}/site/detail?${backendParams.toString()}`;

    console.log(`Proxying request to backend API: ${apiUrl}`);

    // Make request to backend API
    const response = await fetch(apiUrl, {
      method: "GET",
      headers,
      cache: "no-store" // Ensure fresh data
    });

    // Get response data
    const data = await response.json();

    // Check if response is successful
    if (!response.ok) {
      console.error("API error:", data);
      return NextResponse.json(
        {
          status: "error",
          message: data.message || `Failed to fetch site details: ${response.status}`,
        },
        { status: response.status }
      );
    }

    // Return successful response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in site details API route:", error);
    
    // Return error response
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}