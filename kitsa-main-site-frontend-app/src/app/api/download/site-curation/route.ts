import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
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
    const backendPath = `${backendUrl.replace(/\/+$/, "")}/curation/list${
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

    console.log(`Downloading site curation data from: ${backendPath}`);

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

    // Get the binary data (Excel file)
    const buffer = await response.arrayBuffer();
    const contentType =
      response.headers.get("content-type") ||
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const contentDisposition =
      response.headers.get("content-disposition") ||
      "attachment; filename=site_curation_data.xlsx";

    // Create response with binary data
    const clientResponse = new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition,
        "Cache-Control": "no-cache",
        "Content-Length": buffer.byteLength.toString(),
      },
    });

    // Forward set-cookie headers
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) {
      clientResponse.headers.set("set-cookie", setCookie);
    }

    return clientResponse;
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Failed to download site curation data" },
      { status: 500 }
    );
  }
}
