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

    // STEP 2: Direct backend call (fallback solution)
    console.log("🔄 [DOCUMENT-PROXY] Using direct backend method");

    // Extract the path from CloudFront URL for direct backend call
    const pathPart = documentUrl.split("cloudfront.net")[1];

    // Get backend URL from environment
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_APB_API_URL;
    if (!backendUrl) {
      console.error("❌ [DOCUMENT-PROXY] Backend URL not configured");
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Construct direct backend URL - use /document/ prefix
    const directBackendUrl = `${backendUrl.replace(/\/+$/, "")}/document${pathPart}`;
    console.log("🎯 [DOCUMENT-PROXY] Direct backend URL:", directBackendUrl);

    // Prepare headers for backend request
    const backendHeaders: Record<string, string> = {
      Accept: "*/*",
      Cookie: request.headers.get("cookie") || "",
    };

    // Forward critical headers for authentication and device fingerprinting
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

    criticalHeaders.forEach((headerName) => {
      const headerValue = request.headers.get(headerName);
      if (headerValue) {
        backendHeaders[headerName] = headerValue;
      }
    });

    // Set IP and forwarding headers for device fingerprinting
    const clientIP =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      request.ip ||
      "127.0.0.1";

    backendHeaders["X-Real-IP"] = clientIP;
    backendHeaders["X-Client-IP"] = clientIP;
    backendHeaders["X-Forwarded-For"] = clientIP;
    backendHeaders["X-Forwarded-Proto"] = 
      request.headers.get("x-forwarded-proto") || "https";
    backendHeaders["X-Forwarded-Host"] =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      "localhost:3000";

    console.log("📤 [DOCUMENT-PROXY] Request headers:", {
      ...backendHeaders,
      Cookie: backendHeaders.Cookie ? "[REDACTED]" : "none",
    });

    // Make direct request to backend
    const backendResponse = await fetch(directBackendUrl, {
      method: "GET",
      headers: backendHeaders,
      signal: AbortSignal.timeout(30000), // 30 seconds
    });

    console.log(
      `📥 [DOCUMENT-PROXY] Backend response: ${backendResponse.status} ${backendResponse.statusText}`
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

    console.log("✅ [DOCUMENT-PROXY] Success! Processing document...");

    const contentType = backendResponse.headers.get("content-type") || "application/octet-stream";
    const contentDisposition = backendResponse.headers.get("content-disposition") || "";
    const arrayBuffer = await backendResponse.arrayBuffer();

    // Create CloudFront-cacheable response
    const response = new NextResponse(arrayBuffer, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
    });

    // Set cacheable headers - convert private to public, 1 hour cache for document
    response.headers.set("Content-Type", contentType);
    response.headers.set("Cache-Control", "public, max-age=3600, s-maxage=7200");
    response.headers.set("Content-Length", String(arrayBuffer.byteLength));
    
    if (contentDisposition) {
      response.headers.set("Content-Disposition", contentDisposition);
    }
    
    // Do NOT set Vary headers - let CloudFront cache by cookie only
    
    return response;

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