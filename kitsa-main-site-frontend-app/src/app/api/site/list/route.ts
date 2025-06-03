import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Parse the request URL to extract query parameters
    const url = new URL(request.url);
    
    // Extract important parameters
    const nlqQuery = url.searchParams.get("nlq");
    const conditions = url.searchParams.get("conditions");
    const sponsors = url.searchParams.get("sponsors");
    const facility_name = url.searchParams.get("facility_name");
    const nct_id = url.searchParams.get("nct_id");
    const city = url.searchParams.get("city");
    const state = url.searchParams.get("state");
    const zip = url.searchParams.get("zip");
    const west = url.searchParams.get("west");
    const south = url.searchParams.get("south");
    const east = url.searchParams.get("east");
    const north = url.searchParams.get("north");
    const page = url.searchParams.get("page") || "0";
    const limit = url.searchParams.get("limit") || "20";
    const sortBy = url.searchParams.get("sort_by") || "name";
    const sortDir = url.searchParams.get("sort_dir") || "asc";
    const authFromQuery = url.searchParams.get("auth");

    console.log(`Processing site list request with filters:`, {
      nlq: nlqQuery,
      conditions,
      sponsors,
      facility_name,
      nct_id,
      city,
      state,
      zip,
      bounds: west && south && east && north ? `west=${west}, south=${south}, east=${east}, north=${north}` : undefined,
      pagination: `page=${page}, limit=${limit}`,
      sorting: `${sortBy} ${sortDir}`
    });

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Build the backend endpoint URL
    let backendPath = `${backendUrl.replace(/\/+$/, "")}/site/site_list_table`;
    
    // Construct query parameters for the backend request
    const backendParams = new URLSearchParams();
    
    // Add pagination and sorting parameters
    backendParams.append("page", page);
    backendParams.append("limit", limit);
    backendParams.append("sort_by", sortBy);
    backendParams.append("sort_dir", sortDir);
    
    // Add filter parameters if present
    if (nlqQuery) backendParams.append("nlq", nlqQuery);
    if (conditions) backendParams.append("conditions", conditions);
    if (sponsors) backendParams.append("sponsors", sponsors);
    if (facility_name) backendParams.append("facility_name", facility_name);
    if (nct_id) backendParams.append("nct_id", nct_id);
    if (city) backendParams.append("city", city);
    if (state) backendParams.append("state", state);
    if (zip) backendParams.append("zip", zip);
    
    // Add map coordinates if available
    if (west && south && east && north) {
      backendParams.append("west", west);
      backendParams.append("south", south);
      backendParams.append("east", east);
      backendParams.append("north", north);
    }
    
    // Add params to the backend URL
    const paramsString = backendParams.toString();
    if (paramsString) {
      backendPath += `?${paramsString}`;
    }
    
    // Create headers for the backend request
    const headers = new Headers({
      Accept: "application/json",
    });

    // Handle authentication
    if (authFromQuery) {
      headers.set("Authorization", `Bearer ${authFromQuery}`);
      console.log("Using auth token from query parameter");
    } else {
      // Fall back to the Authorization header if present
      const authHeader = request.headers.get("Authorization");
      if (authHeader) {
        headers.set("Authorization", authHeader);
        console.log("Using auth token from Authorization header");
      } else {
        console.log("No auth token found in request");
      }
    }

    console.log(`Requesting data from: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, {
      method: "GET",
      headers,
      cache: "no-store", // Don't cache the response
    });

    // If the response is not OK, return an error
    if (!response.ok) {
      console.error(
        `Error from backend: ${response.status} ${response.statusText}`
      );
      return NextResponse.json(
        { error: `Backend returned ${response.status}` },
        { status: response.status }
      );
    }

    // Parse the JSON response
    const data = await response.json();

    // Apply any additional transformations or processing to the data if needed
    // For example: adding default values, formatting, etc.
    if (data.data && data.data.sites) {
      data.data.sites = data.data.sites.map((site: any) => ({
        ...site,
        // Add formatted location for convenience
        formattedLocation: `${site.city || ''}${site.city && site.state ? ', ' : ''}${site.state || ''}`,
        // Format other fields as needed
      }));
    }

    // Return the processed data
    return NextResponse.json(data);
  } catch (error) {
    console.error("Site list API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch site list data" },
      { status: 500 }
    );
  }
}