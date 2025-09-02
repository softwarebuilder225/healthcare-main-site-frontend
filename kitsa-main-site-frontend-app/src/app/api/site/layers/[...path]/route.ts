import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  try {
    // Get the full path from the params
    const pathSegments = params.path;
    const targetPath = pathSegments.join("/");

    // Ensure this is a .pbf request
    if (!targetPath.endsWith(".pbf")) {
      return NextResponse.json(
        { error: "This endpoint only handles .pbf vector tile requests" },
        { status: 400 }
      );
    }

    // Parse the request URL to extract query parameters
    const url = new URL(request.url);
    const authFromQuery = url.searchParams.get("auth");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Build the backend URL for layers map endpoint
    let backendPath = `${backendUrl.replace(/\/+$/, "")}/layers/map/${targetPath}`;

    console.log('*****************', targetPath, backendPath)

    // Reconstruct query parameters for the backend request
    // Include layer filtering params like l1_id, l1_v_value, l2_id, l2_v_value, l3_id, l3_v_value
    const backendParams = new URLSearchParams();

    // Copy all original query parameters except "auth" and "forceRefresh"
    url.searchParams.forEach((value, key) => {
      if (key !== "auth" && key !== "forceRefresh") {
        backendParams.append(key, value);
      }
    });

    // Add params to the backend URL if we have any
    const paramsString = backendParams.toString();
    if (paramsString) {
      backendPath += `?${paramsString}`;
    }

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "application/x-protobuf",
    });

    // Handle authentication - try query parameter first, then Authorization header
    if (authFromQuery) {
      headers.set("Authorization", `Bearer ${authFromQuery}`);
      console.log("Using auth token from query parameter");
    } else {
      const authHeader = request.headers.get("Authorization");
      if (authHeader) {
        headers.set("Authorization", authHeader);
        console.log("Using auth token from Authorization header");
      } else {
        console.log("No auth token found in request");
      }
    }

    console.log(`Proxying vector tile request to: ${backendPath}`);

    // Create fetch options - ensure no caching
    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      cache: "no-cache",
    };

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      console.error(
        `Error from backend: ${response.status} ${response.statusText}`
      );

      // Try to get error details from the response body
      let errorDetail = `Backend returned ${response.status}`;
      try {
        const errorBody = await response.text();
        if (errorBody) {
          errorDetail += `: ${errorBody}`;
        }
      } catch (e) {
        // Ignore error parsing error body
      }

      return NextResponse.json(
        { error: errorDetail },
        { status: response.status }
      );
    }

    // Get the vector tile data as ArrayBuffer
    const data = await response.arrayBuffer();

    console.log(`Successfully fetched vector tile, size: ${data.byteLength} bytes`);

    // Create response headers for vector tile
    const responseHeaders = new Headers();

    // Copy needed headers from the original response, skipping problematic ones
    const headersToSkip = new Set([
      "content-encoding",
      "content-length",
      "transfer-encoding",
    ]);

    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!headersToSkip.has(lowerKey)) {
        responseHeaders.set(key, value);
      }
    });

    // Set correct headers for vector tiles
    responseHeaders.set("Content-Type", "application/x-protobuf");
    responseHeaders.set("Content-Length", data.byteLength.toString());

    // Disable caching completely - requests should be sent every time
    responseHeaders.set("Cache-Control", "no-cache, no-store, must-revalidate");
    responseHeaders.set("Pragma", "no-cache");
    responseHeaders.set("Expires", "0");

    // Add CORS headers if needed
    responseHeaders.set("Access-Control-Allow-Origin", "*");
    responseHeaders.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    responseHeaders.set("Access-Control-Allow-Headers", "Authorization, Content-Type");

    return new NextResponse(data, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    console.error("Vector tile proxy error:", error);
    return NextResponse.json(
      {
        error: "Failed to proxy vector tile request",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}