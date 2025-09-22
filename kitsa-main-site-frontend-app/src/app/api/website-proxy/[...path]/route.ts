import Header from "@/components/layout/header";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Get the path from the URL
    const path = request.nextUrl.pathname.replace("/api/website-proxy/", "");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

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

    // Forward device fingerprinting headers to backend
    const realIp = request.headers.get("X-Real-IP");
    if (realIp) {
      headers.set("X-Real-IP", realIp);
    }

    const clientIp = request.headers.get("X-Client-IP");
    if (clientIp) {
      headers.set("X-Client-IP", clientIp);
    }

    const forwardedFor = request.headers.get("X-Forwarded-For");
    if (forwardedFor) {
      headers.set("X-Forwarded-For", forwardedFor);
    }

    const userAgent = request.headers.get("User-Agent");
    if (userAgent) {
      headers.set("X-User-Agent", userAgent);
    }

    const forwardedProto = request.headers.get("X-Forwarded-Proto");
    if (forwardedProto) {
      headers.set("X-Forwarded-Proto", forwardedProto);
    }

    const forwardedHost = request.headers.get("X-Forwarded-Host");
    if (forwardedHost) {
      headers.set("X-Forwarded-Host", forwardedHost);
    }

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
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Check content type to handle binary responses (images, files)
    const contentType = response.headers.get('content-type') || '';
    
    if (contentType.startsWith('image/') || contentType.startsWith('application/octet-stream')) {
      // Handle binary responses - stream directly without JSON parsing
      const clientResponse = new NextResponse(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': response.headers.get('cache-control') || 'private, max-age=3600',
        }
      });
      
      const setCookie = response.headers.get("set-cookie");
      if (setCookie) {
        clientResponse.headers.set("set-cookie", setCookie);
      }
      
      return clientResponse;
    }

    // Handle JSON responses (API endpoints)
    const data = await response.json();

    // Return the response
    const clientResponse = NextResponse.json(data);

    // Forward set-cookie headers for GET requests too
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      clientResponse.headers.set("set-cookie", setCookie);
    }

    return clientResponse;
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
    const path = request.nextUrl.pathname.replace("/api/website-proxy/", "");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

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

    // Forward device fingerprinting headers to backend
    const realIp = request.headers.get("X-Real-IP");
    if (realIp) {
      headers.set("X-Real-IP", realIp);
    }

    const clientIp = request.headers.get("X-Client-IP");
    if (clientIp) {
      headers.set("X-Client-IP", clientIp);
    }

    const forwardedFor = request.headers.get("X-Forwarded-For");
    if (forwardedFor) {
      headers.set("X-Forwarded-For", forwardedFor);
    }

    const forwardedProto = request.headers.get("X-Forwarded-Proto");
    if (forwardedProto) {
      headers.set("X-Forwarded-Proto", forwardedProto);
    }

    const forwardedHost = request.headers.get("X-Forwarded-Host");
    if (forwardedHost) {
      headers.set("X-Forwarded-Host", forwardedHost);
    }

    const userAgent = request.headers.get("User-Agent");
    if (userAgent) {
      headers.set("X-User-Agent", userAgent);
    }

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
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    const clientResponse = NextResponse.json(data);

    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      clientResponse.headers.set("set-cookie", setCookie);
    }

    return clientResponse;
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
    const path = request.nextUrl.pathname.replace("/api/website-proxy/", "");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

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

    const contentType = request.headers.get("content-type") || "";

    let body: any;
    const headers = new Headers({
      Accept: "*/*",
      Cookie: request.headers.get("cookie") || "",
    });

    // Handle different content types
    if (contentType.includes("application/json")) {
      // JSON content
      body = await request.json();
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(body);
    } else if (contentType.includes("multipart/form-data")) {
      // Form data with files
      const formData = await request.formData();
      body = formData; // Keep as FormData for fetch
      // Don't set Content-Type header - let fetch set it with boundary
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      // URL-encoded form data
      body = await request.text(); // Get raw form data as string
      headers.set("Content-Type", "application/x-www-form-urlencoded");
    } else if (contentType.includes("text/")) {
      // Plain text
      body = await request.text();
      headers.set("Content-Type", contentType);
    } else {
      // Binary data (images, files, etc.)
      body = await request.arrayBuffer();
      headers.set("Content-Type", contentType);
    }

    // Forward device fingerprinting headers to backend
    const realIp = request.headers.get("X-Real-IP");
    if (realIp) {
      headers.set("X-Real-IP", realIp);
    }

    const clientIp = request.headers.get("X-Client-IP");
    if (clientIp) {
      headers.set("X-Client-IP", clientIp);
    }

    const forwardedFor = request.headers.get("X-Forwarded-For");
    if (forwardedFor) {
      headers.set("X-Forwarded-For", forwardedFor);
    }

    const forwardedProto = request.headers.get("X-Forwarded-Proto");
    if (forwardedProto) {
      headers.set("X-Forwarded-Proto", forwardedProto);
    }

    const forwardedHost = request.headers.get("X-Forwarded-Host");
    if (forwardedHost) {
      headers.set("X-Forwarded-Host", forwardedHost);
    }

    const userAgent = request.headers.get("User-Agent");
    if (userAgent) {
      headers.set("X-User-Agent", userAgent);
    }

    // Create fetch options
    const fetchOptions: RequestInit = {
      method: "PUT",
      headers,
      body: body,
      cache: "no-cache",
    };

    console.log(`Proxying request to: ${backendPath}`);

    // Make the fetch request to the backend
    const response = await fetch(backendPath, fetchOptions);

    // If the response is not OK, return an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error(`Backend error (${response.status}):`, errorData);
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    const clientResponse = NextResponse.json(data);

    // Forward set-cookie headers for PUT requests too
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      clientResponse.headers.set("set-cookie", setCookie);
    }

    return clientResponse;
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
    const path = request.nextUrl.pathname.replace("/api/website-proxy/", "");

    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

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

    // Forward device fingerprinting headers to backend
    const realIp = request.headers.get("X-Real-IP");
    if (realIp) {
      headers.set("X-Real-IP", realIp);
    }

    const clientIp = request.headers.get("X-Client-IP");
    if (clientIp) {
      headers.set("X-Client-IP", clientIp);
    }

    const forwardedFor = request.headers.get("X-Forwarded-For");
    if (forwardedFor) {
      headers.set("X-Forwarded-For", forwardedFor);
    }

    const forwardedProto = request.headers.get("X-Forwarded-Proto");
    if (forwardedProto) {
      headers.set("X-Forwarded-Proto", forwardedProto);
    }

    const forwardedHost = request.headers.get("X-Forwarded-Host");
    if (forwardedHost) {
      headers.set("X-Forwarded-Host", forwardedHost);
    }

    const userAgent = request.headers.get("User-Agent");
    if (userAgent) {
      headers.set("X-User-Agent", userAgent);
    }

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
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
    const data = await response.json();

    // Return the response
    const clientResponse = NextResponse.json(data);

    // Forward set-cookie headers for DELETE requests too
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      clientResponse.headers.set("set-cookie", setCookie);
    }

    return clientResponse;
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request" },
      { status: 500 }
    );
  }
}
