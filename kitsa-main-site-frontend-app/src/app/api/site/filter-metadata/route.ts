import { NextResponse } from "next/server";

// Force this route to be dynamic
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Parse the request URL to extract query parameters
    const url = new URL(request.url);
    const authFromQuery = url.searchParams.get("auth");

    // Extract all filter parameters to forward
    const nlqQuery = url.searchParams.get("nlq");
    const conditions = url.searchParams.get("conditions");
    const sponsors = url.searchParams.get("sponsors");
    const facilityName = url.searchParams.get("facility_name");
    const nctID = url.searchParams.get("nct_id");
    const orgId = url.searchParams.get("org_id");
    const siteTags = url.searchParams.get("site_tags");
    const city = url.searchParams.get("city");
    const state = url.searchParams.get("state");
    const zip = url.searchParams.get("zip");
    const country = url.searchParams.get("country");
    const studyPhase = url.searchParams.get("study_phase");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Create a metadata endpoint on the backend
    // We'll use a minimal PBF request just to get headers
    let backendPath = `${backendUrl.replace(
      /\/+$/,
      ""
    )}/site/site_list_map/1/1/1.pbf`;

    // Reconstruct query parameters for the backend request
    const backendParams = new URLSearchParams();

    // Copy all relevant query parameters
    if (nlqQuery) backendParams.append("nlq", nlqQuery);
    if (conditions) backendParams.append("conditions", conditions);
    if (sponsors) backendParams.append("sponsors", sponsors);
    if (facilityName) backendParams.append("facility_name", facilityName);
    if (nctID) backendParams.append("nct_id", nctID);
    if (orgId) backendParams.append("org_id", orgId);
    if (siteTags) backendParams.append("site_tags", siteTags);
    if (city) backendParams.append("city", city);
    if (state) backendParams.append("state", state);
    if (zip) backendParams.append("zip", zip);
    if (country) backendParams.append("country", country);
    if (studyPhase) backendParams.append("study_phase", studyPhase);

    // Add params to the backend URL if we have any
    const paramsString = backendParams.toString();
    if (paramsString) {
      backendPath += `?${paramsString}`;
    }

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      Cookie: request.headers.get("cookie") || "",
    });

    // Forward device fingerprinting / network headers
    const headerList = [
      "X-Real-IP",
      "X-Client-IP",
      "X-Forwarded-For",
      "X-Forwarded-Proto",
      "X-Forwarded-Host",
      "User-Agent",
    ];

    for (const header of headerList) {
      const value = request.headers.get(header);
      if (value) {
        headers.set(header, value);
      }
    }

    // Create fetch options with the headers
    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      cache: "no-cache", // Don't cache metadata requests
    };

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      return NextResponse.json(
        { error: `Backend returned ${response.status}` },
        { status: response.status }
      );
    }

    // Get the X-Filters header
    const xFilters = response.headers.get("X-Filters");

    // Create a response with just the relevant metadata
    const metadata = {
      success: true,
      timestamp: new Date().toISOString(),
    };

    // Create response headers and include X-Filters
    const responseHeaders = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    });

    if (xFilters) {
      responseHeaders.set("X-Filters", xFilters);

      try {
        // Parse the JSON from the header to include in response body
        const filtersData = JSON.parse(xFilters);
        Object.assign(metadata, { filters: filtersData });
      } catch (e) {
        console.error("Error parsing X-Filters header:", e);
      }
    }

    return NextResponse.json(metadata, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Filter metadata error:", error);
    return NextResponse.json(
      { error: "Failed to fetch filter metadata" },
      { status: 500 }
    );
  }
}
