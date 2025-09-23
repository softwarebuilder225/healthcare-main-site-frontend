import { NextRequest, NextResponse } from "next/server";

// Helper function to forward headers
function forwardHeaders(request: NextRequest): Headers {
  const headers = new Headers({
    Accept: "*/*",
    Cookie: request.headers.get("cookie") || "",
  });

  // Forward ALL headers from client to backend, excluding only problematic ones
  const headersToExclude = new Set([
    'host', // Will be set by fetch automatically to backend host
    'content-length', // Not needed for most requests
    'connection', // HTTP transport level
    'upgrade', // HTTP transport level
    'accept', // We're setting this explicitly above
    'cookie', // We're setting this explicitly above
  ]);

  request.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (!headersToExclude.has(lowerKey)) {
      // Forward User-Agent as X-User-Agent to avoid conflicts
      const targetHeader = lowerKey === "user-agent" ? "X-User-Agent" : key;
      headers.set(targetHeader, value);
    }
  });

  return headers;
}

// Helper function to build backend URL
function buildBackendUrl(request: NextRequest): string {
  const path = request.nextUrl.pathname.replace("/api/website-proxy/", "");
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

  if (!backendUrl) {
    throw new Error("Backend API URL not configured");
  }

  const searchParams = request.nextUrl.searchParams;
  return `${backendUrl.replace(/\/+$/, "")}/${path}${
    searchParams.toString() ? `?${searchParams.toString()}` : ""
  }`;
}

// Helper function to handle request body based on content type
async function prepareRequestBody(
  request: NextRequest,
  headers: Headers
): Promise<any> {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    headers.set("Content-Type", "application/json");
    const body = await request.json();
    return JSON.stringify(body);
  }

  if (contentType.includes("multipart/form-data")) {
    // Don't set Content-Type for FormData - let fetch handle it with boundary
    return await request.formData();
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    headers.set("Content-Type", "application/x-www-form-urlencoded");
    return await request.text();
  }

  if (contentType.includes("text/")) {
    headers.set("Content-Type", contentType);
    return await request.text();
  }

  if (contentType) {
    headers.set("Content-Type", contentType);
    return await request.arrayBuffer();
  }

  // No content-type specified, try to parse as JSON first, then fallback
  try {
    headers.set("Content-Type", "application/json");
    const body = await request.json();
    return JSON.stringify(body);
  } catch {
    // If JSON parsing fails, treat as text
    return await request.text();
  }
}

// Helper function to handle response based on content type
async function handleResponse(response: Response): Promise<NextResponse> {
  const contentType = response.headers.get("content-type") || "";

  let data: any;
  let clientResponse: NextResponse;

  try {
    if (contentType.includes("application/json")) {
      data = await response.json();
      clientResponse = NextResponse.json(data);
    } else if (contentType.includes("text/")) {
      data = await response.text();
      clientResponse = new NextResponse(data, {
        headers: { "Content-Type": contentType },
      });
    } else {
      // Handle binary data (images, files, etc.)
      const arrayBuffer = await response.arrayBuffer();
      clientResponse = new NextResponse(arrayBuffer, {
        headers: { "Content-Type": contentType },
      });
    }
  } catch (error) {
    // Fallback to text if parsing fails
    data = await response.text();
    clientResponse = new NextResponse(data);
  }

  // Forward ALL headers from backend, excluding only problematic ones
  const headersToExclude = new Set([
    'content-length', // Let Next.js handle this
    'transfer-encoding', // Let Next.js handle this
    'connection', // Let Next.js handle this
    'keep-alive', // Let Next.js handle this
    'upgrade', // Let Next.js handle this
  ]);
  
  response.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (!headersToExclude.has(lowerKey)) {
      clientResponse.headers.set(key, value);
    }
  });

  return clientResponse;
}

// Generic proxy handler
async function proxyRequest(
  request: NextRequest,
  method: string
): Promise<NextResponse> {
  try {
    const backendPath = buildBackendUrl(request);
    const headers = forwardHeaders(request);

    const fetchOptions: RequestInit = {
      method,
      headers,
      cache: "no-cache",
    };

    // Add body for methods that support it
    if (method !== "GET" && method !== "DELETE") {
      fetchOptions.body = await prepareRequestBody(request, headers);
    }

    console.log(`Proxying ${method} request to: ${backendPath}`);

    const response = await fetch(backendPath, fetchOptions);

    if (!response.ok) {
      let errorData: any = null;
      const contentType = response.headers.get("content-type") || "";

      try {
        if (contentType.includes("application/json")) {
          errorData = await response.json();
        } else {
          errorData = await response.text();
        }
      } catch {
        errorData = `HTTP ${response.status} ${response.statusText}`;
      }

      console.error(`Backend error (${response.status}):`, errorData);
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    return await handleResponse(response);
  } catch (error) {
    console.error("Proxy error:", error);

    if (
      error instanceof Error &&
      error.message === "Backend API URL not configured"
    ) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to proxy request",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// HTTP method handlers
export async function GET(request: NextRequest) {
  return proxyRequest(request, "GET");
}

export async function POST(request: NextRequest) {
  return proxyRequest(request, "POST");
}

export async function PUT(request: NextRequest) {
  return proxyRequest(request, "PUT");
}

export async function PATCH(request: NextRequest) {
  return proxyRequest(request, "PATCH");
}

export async function DELETE(request: NextRequest) {
  return proxyRequest(request, "DELETE");
}

export async function OPTIONS(request: NextRequest) {
  return proxyRequest(request, "OPTIONS");
}

export async function HEAD(request: NextRequest) {
  return proxyRequest(request, "HEAD");
}
