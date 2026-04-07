import { NextRequest, NextResponse } from "next/server";

// Use edge runtime for better performance
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const documentUrl = searchParams.get("url");

    if (!documentUrl) {
      return NextResponse.json(
        { error: "Missing url parameter" },
        { status: 400 }
      );
    }

    // Validate that this is a CloudFront URL to prevent abuse
    if (!documentUrl.includes("cloudfront.net")) {
      return NextResponse.json(
        { error: "Invalid URL - only CloudFront URLs allowed" },
        { status: 400 }
      );
    }

    console.log("📄 [DOCUMENT-PROXY] Processing:", documentUrl);

    // STEP 1: Try CloudFront first (with Lambda proxy authentication)
    console.log('📄 [DOCUMENT-PROXY] Trying CloudFront first:', documentUrl);

    try {
      const cloudFrontHeaders: Record<string, string> = {
        'Accept': '*/*',
        'Cookie': request.headers.get('cookie') || '',
      };

      // Forward critical headers for authentication and device fingerprinting
      const criticalHeaders = [
        'user-agent',
        'accept-language',
        'accept-encoding',
        'referer',
        'origin',
        'authorization'
      ];
      
      criticalHeaders.forEach(headerName => {
        const headerValue = request.headers.get(headerName);
        if (headerValue) {
          cloudFrontHeaders[headerName] = headerValue;
        }
      });

      // Set IP headers for device fingerprinting
      const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                      request.headers.get('x-real-ip') || '127.0.0.1';

      cloudFrontHeaders['X-Real-IP'] = clientIP;
      cloudFrontHeaders['X-Client-IP'] = clientIP;
      cloudFrontHeaders['X-Forwarded-For'] = clientIP;
      cloudFrontHeaders['X-Forwarded-Proto'] = 'https';
      cloudFrontHeaders['X-Forwarded-Host'] = request.headers.get('host') || 'localhost:3000';

      console.log('📤 [DOCUMENT-PROXY] CloudFront request headers:', {
        ...cloudFrontHeaders,
        Cookie: cloudFrontHeaders.Cookie ? '[REDACTED]' : 'none',
      });

      const cloudFrontResponse = await fetch(documentUrl, {
        method: 'GET',
        headers: cloudFrontHeaders,
        credentials: 'include',
        mode: 'cors',
      });

      if (cloudFrontResponse.ok) {
        console.log('✅ [DOCUMENT-PROXY] CloudFront success!');
        const contentType = cloudFrontResponse.headers.get('content-type') || 'application/octet-stream';
        const arrayBuffer = await cloudFrontResponse.arrayBuffer();
        
        // Check if we got valid document data
        if (arrayBuffer.byteLength === 0) {
          console.log('⚠️ [DOCUMENT-PROXY] CloudFront returned empty response, trying fallback...');
        } else {
          // Get original cache headers from CloudFront
          const originalCacheControl = cloudFrontResponse.headers.get('cache-control') || '';
          const etag = cloudFrontResponse.headers.get('etag') || '';
          const expires = cloudFrontResponse.headers.get('expires') || '';
          const contentDisposition = cloudFrontResponse.headers.get('content-disposition') || '';
          
          // Convert "private" to "public" to allow CloudFront caching
          // For document, use shorter cache time (1 hour)
          let cacheControl = 'public, max-age=3600, s-maxage=7200';
          
          if (originalCacheControl.includes('max-age=')) {
            const maxAgeMatch = originalCacheControl.match(/max-age=(\d+)/);
            if (maxAgeMatch) {
              const maxAge = maxAgeMatch[1];
              cacheControl = `public, max-age=${maxAge}, s-maxage=7200`;
            }
          }

          console.log('📤 [DOCUMENT-PROXY] Converting cache-control from:', originalCacheControl, 'to:', cacheControl);

          // Create response without any Vary headers to prevent cache fragmentation
          const response = new NextResponse(arrayBuffer, {
            status: cloudFrontResponse.status,
            statusText: cloudFrontResponse.statusText,
          });
          
          // Set headers for proper document handling
          response.headers.set('Content-Type', contentType);
          response.headers.set('Cache-Control', cacheControl);
          response.headers.set('Content-Length', String(arrayBuffer.byteLength));
          
          if (etag) {
            response.headers.set('ETag', etag);
          }
          if (expires) {
            response.headers.set('Expires', expires);
          }
          if (contentDisposition) {
            response.headers.set('Content-Disposition', contentDisposition);
          }
          
          // Do NOT set any Vary headers - let CloudFront handle caching by cookie only
          
          return response;
        }
      } else {
        console.log(`⚠️ [DOCUMENT-PROXY] CloudFront failed with ${cloudFrontResponse.status}, trying fallback...`);
      }
    } catch (cloudFrontError) {
      console.log('⚠️ [DOCUMENT-PROXY] CloudFront error, trying fallback:', cloudFrontError);
    }

    // Extract the path from CloudFront URL for direct backend calls
    const pathPart = documentUrl.split("cloudfront.net")[1];

    // Helper to build a backend response from a successful fetch
    const buildDocumentResponse = async (res: Response): Promise<NextResponse> => {
      const contentType = res.headers.get("content-type") || "application/octet-stream";
      const contentDisposition = res.headers.get("content-disposition") || "";
      const arrayBuffer = await res.arrayBuffer();

      const nr = new NextResponse(arrayBuffer, {
        status: res.status,
        statusText: res.statusText,
      });
      nr.headers.set("Content-Type", contentType);
      nr.headers.set("Cache-Control", "public, max-age=3600, s-maxage=7200");
      nr.headers.set("Content-Length", String(arrayBuffer.byteLength));
      if (contentDisposition) nr.headers.set("Content-Disposition", contentDisposition);
      return nr;
    };

    // Shared headers builder for backend requests
    const buildBackendHeaders = (): Record<string, string> => {
      const headers: Record<string, string> = {
        Accept: "*/*",
        Cookie: request.headers.get("cookie") || "",
      };
      const criticalHeaders = [
        "user-agent",
        "accept-language",
        "accept-encoding",
        "sec-ch-ua-platform",
        "sec-ch-ua",
        "referer",
        "origin",
        "authorization",
      ];
      criticalHeaders.forEach((name) => {
        const value = request.headers.get(name);
        if (value) headers[name] = value;
      });
      const clientIP =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        "127.0.0.1";
      headers["X-Real-IP"] = clientIP;
      headers["X-Client-IP"] = clientIP;
      headers["X-Forwarded-For"] = clientIP;
      headers["X-Forwarded-Proto"] = request.headers.get("x-forwarded-proto") || "https";
      headers["X-Forwarded-Host"] =
        request.headers.get("x-forwarded-host") ||
        request.headers.get("host") ||
        "localhost:3000";
      return headers;
    };

    // STEP 2: Try website backend (handles social post documents, org media, etc.)
    const websiteBackendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;
    if (websiteBackendUrl) {
      const websiteUrl = `${websiteBackendUrl.replace(/\/+$/, "")}/media${pathPart}`;
      console.log("🔄 [DOCUMENT-PROXY] Trying website backend:", websiteUrl);
      try {
        const websiteResponse = await fetch(websiteUrl, {
          method: "GET",
          headers: buildBackendHeaders(),
          signal: AbortSignal.timeout(30000),
        });
        console.log(`📥 [DOCUMENT-PROXY] Website backend: ${websiteResponse.status}`);
        if (websiteResponse.ok) {
          console.log("✅ [DOCUMENT-PROXY] Website backend success!");
          return await buildDocumentResponse(websiteResponse);
        }
        console.log(`⚠️ [DOCUMENT-PROXY] Website backend failed (${websiteResponse.status}), trying APB backend...`);
      } catch (websiteError) {
        console.log("⚠️ [DOCUMENT-PROXY] Website backend error, trying APB backend:", websiteError);
      }
    }

    // STEP 3: APB backend fallback (handles APB/clinical trial documents)
    console.log("🔄 [DOCUMENT-PROXY] Using APB backend method");

    const apbBackendUrl = process.env.NEXT_PUBLIC_BACKEND_APB_API_URL;
    if (!apbBackendUrl) {
      console.error("❌ [DOCUMENT-PROXY] No backend URL configured");
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    const directBackendUrl = `${apbBackendUrl.replace(/\/+$/, "")}/document${pathPart}`;
    console.log("🎯 [DOCUMENT-PROXY] APB backend URL:", directBackendUrl);

    console.log("📤 [DOCUMENT-PROXY] Request headers:", {
      ...buildBackendHeaders(),
      Cookie: request.headers.get("cookie") ? "[REDACTED]" : "none",
    });

    // Make direct request to APB backend
    const backendResponse = await fetch(directBackendUrl, {
      method: "GET",
      headers: buildBackendHeaders(),
      signal: AbortSignal.timeout(30000), // 30 seconds
    });

    console.log(
      `📥 [DOCUMENT-PROXY] APB backend response: ${backendResponse.status} ${backendResponse.statusText}`
    );

    if (!backendResponse.ok) {
      // Log error details for debugging
      let errorDetails = "";
      try {
        const contentType = backendResponse.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          errorDetails = await backendResponse.json();
        } else {
          errorDetails = await backendResponse.text();
        }
        console.error("❌ [DOCUMENT-PROXY] Backend error details:", errorDetails);
      } catch (e) {
        console.error("❌ [DOCUMENT-PROXY] Could not parse error response:", e);
      }

      return NextResponse.json(
        {
          error: `Backend returned ${backendResponse.status}`,
          details: errorDetails,
          url: directBackendUrl,
        },
        { status: backendResponse.status }
      );
    }

    console.log("✅ [DOCUMENT-PROXY] APB backend success!");
    return await buildDocumentResponse(backendResponse);

  } catch (error) {
    console.error("💥 [DOCUMENT-PROXY] Fatal error:", error);

    return NextResponse.json(
      {
        error: "Document proxy failed",
        message: error instanceof Error ? error.message : String(error),
        type: error instanceof Error ? error.constructor.name : typeof error,
      },
      { status: 500 }
    );
  }
}