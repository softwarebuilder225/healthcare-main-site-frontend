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

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Start building the backend URL
    let backendPath = `${backendUrl.replace(/\/+$/, "")}/site/${targetPath}`;

    // Reconstruct query parameters for the backend request, excluding `auth` and `forceRefresh`
    const backendParams = new URLSearchParams();
    url.searchParams.forEach((value, key) => {
      if (key !== "auth" && key !== "forceRefresh") {
        backendParams.append(key, value);
      }
    });

    // Add params to the backend URL if present
    const paramsString = backendParams.toString();
    if (paramsString) {
      backendPath += `?${paramsString}`;
    }

    // ----- Create headers for the backend request -----
    const headers = new Headers({
      Accept: "*/*",
    });

    // Forward cookie
    const cookie = request.headers.get("cookie");
    if (cookie) {
      headers.set("Cookie", cookie);
    }

    // Handle Authorization: use query `auth` param first, else use original header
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

    console.log(`Proxying request to: ${backendPath}`);

    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      cache: "no-cache", // Customize if you later want to support caching logic
    };

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    if (!response.ok) {
      console.error(
        `Error from backend: ${response.status} ${response.statusText}`
      );
      return NextResponse.json(
        { error: `Backend returned ${response.status}` },
        { status: response.status }
      );
    }

    // Read raw response
    const data = await response.arrayBuffer();

    const responseHeaders = new Headers();

    // Copy necessary headers, skipping problematic ones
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

    // Handle content-type for PBF files
    if (targetPath.endsWith(".pbf")) {
      responseHeaders.set("Content-Type", "application/x-protobuf");
      responseHeaders.delete("Content-Encoding");
    } else {
      responseHeaders.set("Content-Encoding", "identity");
    }

    // Disable caching on all responses
    responseHeaders.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    responseHeaders.set("Pragma", "no-cache");
    responseHeaders.set("Expires", "0");

    // Set content length
    responseHeaders.set("Content-Length", data.byteLength.toString());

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
