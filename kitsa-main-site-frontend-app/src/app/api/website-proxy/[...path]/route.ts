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

    // Forward the authorization header if present
    const authHeader = request.headers.get("Authorization");
    if (authHeader) {
      headers.set("Authorization", authHeader);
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

    const userAgent = request.headers.get("X-User-Agent");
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

    console.log("Headers being sent to backend:", {
      "X-Real-IP": request.headers.get("X-Real-IP"),
      "X-Client-IP": request.headers.get("X-Client-IP"),
      "X-Forwarded-For": request.headers.get("X-Forwarded-For"),
      "X-User-Agent": request.headers.get("X-User-Agent"),
      "X-Forwarded-Proto": request.headers.get("X-Forwarded-Proto"),
      "X-Forwarded-Host": request.headers.get("X-Forwarded-Host"),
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
      return NextResponse.json(
        { error: `Backend returned ${response.status}`, details: errorData },
        { status: response.status }
      );
    }

    // Get the response data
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

    // Forward the authorization header if present
    const authHeader = request.headers.get("Authorization");
    if (authHeader) {
      headers.set("Authorization", authHeader);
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

    const userAgent = request.headers.get("X-User-Agent");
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

    // Get the request body
    const body = await request.json();

    // Create headers for the backend request
    const headers = new Headers({
      Accept: "*/*",
      "Content-Type": "application/json",
      Cookie: request.headers.get("cookie") || "",
    });

    // Forward the authorization header if present
    const authHeader = request.headers.get("Authorization");
    if (authHeader) {
      headers.set("Authorization", authHeader);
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

    const userAgent = request.headers.get("X-User-Agent");
    if (userAgent) {
      headers.set("X-User-Agent", userAgent);
    }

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

    // Forward the authorization header if present
    const authHeader = request.headers.get("Authorization");
    if (authHeader) {
      headers.set("Authorization", authHeader);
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

    const userAgent = request.headers.get("X-User-Agent");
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
