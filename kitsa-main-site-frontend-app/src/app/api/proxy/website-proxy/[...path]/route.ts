import { NextRequest, NextResponse } from "next/server";

// Helper function to forward headers
function forwardHeaders(request: NextRequest): Headers {
  const headers = new Headers({
    Accept: "*/*",
    Cookie: request.headers.get("cookie") || "",
  });

  // Forward device fingerprinting and proxy headers
  const headersToForward = [
    "X-Real-IP",
    "X-Client-IP",
    "X-Forwarded-For",
    "X-Forwarded-Proto",
    "X-Forwarded-Host",
    "User-Agent",
  ];

  headersToForward.forEach((headerName) => {
    const value = request.headers.get(headerName);
    if (value) {
      // Forward User-Agent as X-User-Agent to avoid conflicts
      const targetHeader =
        headerName === "User-Agent" ? "X-User-Agent" : headerName;
      headers.set(targetHeader, value);
    }
  });

  return headers;
}

// Helper function to build backend URL
function buildBackendUrl(request: NextRequest): string {
  const path = request.nextUrl.pathname.replace(
    "/api/proxy/website-proxy/",
    ""
  );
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

  // Forward cookies and other important headers
  const headersToForward = ["set-cookie", "cache-control", "expires", "etag"];
  headersToForward.forEach((headerName) => {
    const value = response.headers.get(headerName);
    if (value) {
      clientResponse.headers.set(headerName, value);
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

    // For QR redirect endpoints, don't follow redirects so we can extract the Location header
    const isQRRedirectEndpoint =
      backendPath.includes("/qrs/") ||
      backendPath.includes("/qro/") ||
      backendPath.includes("/qru/");
    if (isQRRedirectEndpoint) {
      fetchOptions.redirect = "manual";
    }

    // Add body for methods that support it
    if (method !== "GET" && method !== "DELETE") {
      fetchOptions.body = await prepareRequestBody(request, headers);
    }

    console.log(`Proxying ${method} request to: ${backendPath}`);

    const response = await fetch(backendPath, fetchOptions);

    // Handle redirect responses for QR redirect endpoints
    if (
      isQRRedirectEndpoint &&
      (response.status === 301 || response.status === 302)
    ) {
      const location = response.headers.get("location");
      if (location) {
        return NextResponse.json(
          {
            status: "success",
            redirect_url: location,
            kitsa_id: backendPath.includes("/qrs/")
              ? backendPath.split("/qrs/")[1]
              : undefined,
            org_uq_id: backendPath.includes("/qro/")
              ? backendPath.split("/qro/")[1]
              : undefined,
            user_uq_id: backendPath.includes("/qru/")
              ? backendPath.split("/qru/")[1]
              : undefined,
          },
          { status: 200 }
        );
      }
    }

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

      // Handle 401 Unauthorized - clear auth cookies
      if (response.status === 401) {
        const errorResponse = NextResponse.json(
          {
            error: "Unauthorized",
            message: "Authentication required",
            details: errorData,
            unauthorized: true, // Flag for client to detect 401
          },
          { status: 401 }
        );

        // Clear authentication cookies
        errorResponse.cookies.delete("kitsa_access_token");
        errorResponse.cookies.delete("kitsa_refresh_token");
        errorResponse.cookies.set("kitsa_access_token", "", {
          expires: new Date(0),
          path: "/",
        });
        errorResponse.cookies.set("kitsa_refresh_token", "", {
          expires: new Date(0),
          path: "/",
        });

        return errorResponse;
      }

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
