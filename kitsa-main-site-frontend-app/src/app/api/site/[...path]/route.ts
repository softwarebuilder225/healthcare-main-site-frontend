import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  try {
    // Get the full path from the params
    const pathSegments = params.path;
    const targetPath = pathSegments.join("/");

    // Parse the request URL to extract query parameters
    const url = new URL(request.url);
    const authFromQuery = url.searchParams.get("auth");
    const forceRefresh = url.searchParams.get("forceRefresh"); // Add new parameter
    
    // Extract all filter parameters
    const nlqQuery = url.searchParams.get("nlq");
    const conditions = url.searchParams.get("conditions");
    const sponsors = url.searchParams.get("sponsors");
    const city = url.searchParams.get("city");
    const state = url.searchParams.get("state");
    const zip = url.searchParams.get("zip");
    const studyPhase = url.searchParams.get("study_phase");

    console.log(`Processing request for: ${targetPath}`);
    
    // Log all filter parameters when present
    if (nlqQuery) {
      console.log(`With NLQ query: ${nlqQuery}`);
    }
    if (conditions) {
      console.log(`With conditions filter: ${conditions}`);
    }
    if (sponsors) {
      console.log(`With sponsors filter: ${sponsors}`);
    }
    if (city) {
      console.log(`With city filter: ${city}`);
    }
    if (state) {
      console.log(`With state filter: ${state}`);
    }
    if (zip) {
      console.log(`With ZIP filter: ${zip}`);
    }
    if (studyPhase) {
      console.log(`With study phase filter: ${studyPhase}`);
    }
    if (forceRefresh === "true") {
      console.log("Forced refresh requested");
    }

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Start building the backend URL
    let backendPath = `${backendUrl.replace(/\/+$/, "")}/site/${targetPath}`;
    
    // Reconstruct query parameters for the backend request
    // but exclude the auth parameter which will be sent as a header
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
      // Explicitly request uncompressed content
      Accept: "*/*",
    });

    // First try to get auth from the query parameter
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

    console.log(`Proxying request to: ${backendPath}`);

    // Create fetch options with the headers
    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      // Enable caching for vector tiles, but respect forceRefresh flag
      cache: forceRefresh === "true" ? "no-cache" : "force-cache",
    };

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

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

    // Get the response as a raw ArrayBuffer
    const data = await response.arrayBuffer();

    // Create a headers object for our response
    const responseHeaders = new Headers();

    // Copy needed headers from the original response
    // Explicitly skip content-encoding headers to prevent double-decoding issues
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

    const xFilters = response.headers.get("X-Filters");
    console.log("X-Filters header:", xFilters);
    if (xFilters) {
      responseHeaders.set("X-Filters", xFilters);
    }

    // Make sure to set the content-type correctly for PBF files
    if (targetPath.endsWith(".pbf")) {
      responseHeaders.set("Content-Type", "application/x-protobuf");
      // Don't use Content-Encoding for binary data
      responseHeaders.delete("Content-Encoding");
    } else {
      // Only set identity encoding for non-binary responses
      responseHeaders.set("Content-Encoding", "identity");
    }

    // Set appropriate caching headers based on forceRefresh flag
    if (targetPath.endsWith(".pbf")) {
      if (forceRefresh === "true") {
        // Don't cache when force refreshing
        responseHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        responseHeaders.set("Pragma", "no-cache");
      } else {
        // Enable caching for 1 hour (3600 seconds) in normal mode
        responseHeaders.set("Cache-Control", "public, max-age=3600");
      }
    } else {
      // Don't cache API responses
      responseHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
      responseHeaders.set("Pragma", "no-cache");
      responseHeaders.set("Expires", "0");
    }

    // Set the content length
    responseHeaders.set("Content-Length", data.byteLength.toString());

    // Create the response with the data and headers
    return new NextResponse(data, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}