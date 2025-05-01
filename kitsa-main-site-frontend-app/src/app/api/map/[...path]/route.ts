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

    console.log(targetPath, '8888888888888888', authFromQuery)

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Construct the full URL to the backend - remove the auth param
    const backendUrl1 = `${backendUrl.replace(/\/+$/, "")}/map/${targetPath}`;
    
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

    console.log('headers:::', headers, backendUrl1)

    // Create fetch options with the headers
    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      cache: "no-store", // Don't cache the response
    };

    console.log(`Proxying request to: ${backendUrl1}`);

    // Make the fetch request to the backend
    const response = await fetch(backendUrl1, fetchOptions);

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

    // Make sure to set the content-type correctly for PBF files
    if (targetPath.endsWith(".pbf")) {
      responseHeaders.set("Content-Type", "application/x-protobuf");
      // Don't use Content-Encoding for binary data
      responseHeaders.delete("Content-Encoding");
    } else {
      // Only set identity encoding for non-binary responses
      responseHeaders.set("Content-Encoding", "identity");
    }

    // Add no-cache headers to prevent caching
    responseHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    responseHeaders.set("Pragma", "no-cache");
    responseHeaders.set("Expires", "0");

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
