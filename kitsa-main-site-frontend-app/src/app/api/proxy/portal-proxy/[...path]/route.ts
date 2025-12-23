import { NextRequest, NextResponse } from "next/server";

// Helper function to handle 401 unauthorized errors
function handleUnauthorizedResponse(errorData: any): NextResponse {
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

export async function GET(request: NextRequest) {
  try {
    // Get the path from the URL
    const path = request.nextUrl.pathname.replace(
      "/api/proxy/portal-proxy/",
      ""
    );

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_PORTAL_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Get all query parameters
    const searchParams = request.nextUrl.searchParams;

    // Create the backend URL with query parameters
    const backendPath = `${backendUrl.replace(/\/+$/, "")}/${path}${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      Cookie: request.headers.get("cookie") || "",
    });

    // Create fetch options
    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      cache: "no-cache",
    };

    console.log(`Proxying request to: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error(`Backend error (${response.status}):`, errorData);

      // Handle 401 Unauthorized - clear auth cookies
      if (response.status === 401) {
        return handleUnauthorizedResponse(errorData);
      }

      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}

// Handle POST requests
export async function POST(request: NextRequest) {
  try {
    // Get the path from the URL
    const path = request.nextUrl.pathname.replace(
      "/api/proxy/portal-proxy/",
      ""
    );

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_PORTAL_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Get all query parameters
    const searchParams = request.nextUrl.searchParams;

    // Create the backend URL with query parameters
    const backendPath = `${backendUrl.replace(/\/+$/, "")}/${path}${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;

    // Get the request body
    const body = await request.json();

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      "Content-Type": "application/json",
      Cookie: request.headers.get("cookie") || "",
    });

    // Create fetch options
    const fetchOptions: RequestInit = {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-cache",
    };

    console.log(`Proxying request to: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error(`Backend error (${response.status}):`, errorData);

      // Handle 401 Unauthorized - clear auth cookies
      if (response.status === 401) {
        return handleUnauthorizedResponse(errorData);
      }

      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}

// Handle PUT requests
export async function PUT(request: NextRequest) {
  try {
    // Get the path from the URL
    const path = request.nextUrl.pathname.replace(
      "/api/proxy/portal-proxy/",
      ""
    );

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_PORTAL_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Get all query parameters
    const searchParams = request.nextUrl.searchParams;

    // Create the backend URL with query parameters
    const backendPath = `${backendUrl.replace(/\/+$/, "")}/${path}${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;

    // Get the request body
    const body = await request.json();

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      "Content-Type": "application/json",
      Cookie: request.headers.get("cookie") || "",
    });

    // Create fetch options
    const fetchOptions: RequestInit = {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
      cache: "no-cache",
    };

    console.log(`Proxying request to: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error(`Backend error (${response.status}):`, errorData);

      // Handle 401 Unauthorized - clear auth cookies
      if (response.status === 401) {
        return handleUnauthorizedResponse(errorData);
      }

      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}

// Handle DELETE requests
export async function DELETE(request: NextRequest) {
  try {
    // Get the path from the URL
    const path = request.nextUrl.pathname.replace(
      "/api/proxy/portal-proxy/",
      ""
    );

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_PORTAL_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Get all query parameters
    const searchParams = request.nextUrl.searchParams;

    // Create the backend URL with query parameters
    const backendPath = `${backendUrl.replace(/\/+$/, "")}/${path}${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      Cookie: request.headers.get("cookie") || "",
    });

    // Create fetch options
    const fetchOptions: RequestInit = {
      method: "DELETE",
      headers,
      cache: "no-cache",
    };

    console.log(`Proxying request to: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error(`Backend error (${response.status}):`, errorData);

      // Handle 401 Unauthorized - clear auth cookies
      if (response.status === 401) {
        return handleUnauthorizedResponse(errorData);
      }

      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}
