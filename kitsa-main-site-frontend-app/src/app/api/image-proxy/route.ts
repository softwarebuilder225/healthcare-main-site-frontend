// app/api/image-proxy/route.ts
import { NextRequest, NextResponse } from "next/server";

// Remove force-dynamic to prevent NextJS from adding RSC headers
// export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get("url");

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Missing url parameter" },
        { status: 400 }
      );
    }

    // Validate that this is a CloudFront URL to prevent abuse
    if (!imageUrl.includes("cloudfront.net")) {
      return NextResponse.json(
        { error: "Invalid URL - only CloudFront URLs allowed" },
        { status: 400 }
      );
    }

    console.log("🚀 [IMAGE-PROXY] Processing:", imageUrl);

    // STEP 1: Try CloudFront first (with Lambda proxy authentication)
    console.log('🚀 [IMAGE-PROXY] Trying CloudFront first:', imageUrl);

    try {
      const cloudFrontHeaders: Record<string, string> = {
        'Accept': 'image/*',
        'Cookie': request.headers.get('cookie') || '',
      };

      // Forward critical headers for device fingerprinting
      const criticalHeaders = ['user-agent', 'accept-language', 'accept-encoding', 'referer', 'origin', 'authorization'];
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

      console.log('📤 [IMAGE-PROXY] CloudFront request headers:', {
        ...cloudFrontHeaders,
        Cookie: cloudFrontHeaders.Cookie ? '[REDACTED]' : 'none',
      });

      const cloudFrontResponse = await fetch(imageUrl, {
        method: 'GET',
        headers: cloudFrontHeaders,
        // Add credentials and other fetch options that might help
        credentials: 'include',
        mode: 'cors',
      });

      if (cloudFrontResponse.ok) {
        console.log('✅ [IMAGE-PROXY] CloudFront success!');
        const contentType = cloudFrontResponse.headers.get('content-type') || 'image/jpeg';
        const contentLength = cloudFrontResponse.headers.get('content-length');
        const contentEncoding = cloudFrontResponse.headers.get('content-encoding');
        const arrayBuffer = await cloudFrontResponse.arrayBuffer();
        const dataPreview = Array.from(new Uint8Array(arrayBuffer.slice(0, 16))).map(b => b.toString(16).padStart(2, '0')).join(' ');
        
        console.log('📊 [IMAGE-PROXY] CloudFront response details:', {
          contentType,
          contentLength,
          contentEncoding,
          actualSize: arrayBuffer.byteLength,
          status: cloudFrontResponse.status,
          isCompressed: !!contentEncoding,
          dataPreview,
          isValidWebP: dataPreview.startsWith('52 49 46 46'), // 'RIFF' signature
          headers: Object.fromEntries(cloudFrontResponse.headers.entries())
        });
        
        // Check for double compression indicators
        if (contentEncoding && contentEncoding.includes('gzip')) {
          console.warn('⚠️ [IMAGE-PROXY] CloudFront response is GZIP compressed - potential double compression!');
        }

        // Check if we actually got image data
        if (arrayBuffer.byteLength === 0) {
          console.log('⚠️ [IMAGE-PROXY] CloudFront returned empty response, trying fallback...');
        } else {
          // Preserve CloudFront cache headers for better caching behavior
          const responseHeaders: Record<string, string> = {
            'Content-Type': contentType,
          };

          // Preserve cache-related headers from CloudFront (but filter out NextJS-specific ones)
          const cacheHeaders = ['cache-control', 'etag', 'last-modified', 'expires', 'age'];
          cacheHeaders.forEach(header => {
            const value = cloudFrontResponse.headers.get(header);
            if (value) {
              responseHeaders[header.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
              ).join('-')] = value;
            }
          });

          // Preserve backend's Vary header (but not NextJS ones)
          const backendVary = cloudFrontResponse.headers.get('vary');
          if (backendVary && !backendVary.includes('RSC')) {
            responseHeaders['Vary'] = backendVary;
          }

          // If no cache-control from CloudFront, set a default
          if (!responseHeaders['Cache-Control']) {
            responseHeaders['Cache-Control'] = 'private, max-age=3600';
          }

          console.log('📤 [IMAGE-PROXY] CloudFront response headers:', responseHeaders);

          // Use NextResponse with explicit header control to prevent NextJS from adding RSC headers
          const response = new NextResponse(arrayBuffer, {
            status: cloudFrontResponse.status,
            statusText: cloudFrontResponse.statusText,
          });
          
          // Manually set each header to have full control
          response.headers.set('Content-Type', contentType);
          response.headers.set('Cache-Control', responseHeaders['Cache-Control'] || 'private, max-age=3600');
          if (responseHeaders['Etag']) {
            response.headers.set('ETag', responseHeaders['Etag']);
          }
          if (responseHeaders['Expires']) {
            response.headers.set('Expires', responseHeaders['Expires']);
          }
          
          // Only set the Vary header we want, nothing else
          response.headers.set('Vary', 'Cookie,Accept-Encoding');
          
          return response;
        }
      } else {
        console.log(`⚠️ [IMAGE-PROXY] CloudFront failed with ${cloudFrontResponse.status}, trying fallback...`);
      }
    } catch (cloudFrontError) {
      console.log('⚠️ [IMAGE-PROXY] CloudFront error, trying fallback:', cloudFrontError);
    }

    // STEP 2: Direct backend call (fallback solution)
    console.log("🔄 [IMAGE-PROXY] Using direct backend method");

    // Extract the path from CloudFront URL for direct backend call
    const pathPart = imageUrl.split("cloudfront.net")[1]; // e.g., "/authenticated/user_profile/47/..."

    // Get backend URL from environment
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;
    if (!backendUrl) {
      console.error("❌ [IMAGE-PROXY] Backend URL not configured");
      return NextResponse.json(
        { error: "Backend API URL not configured" },
        { status: 500 }
      );
    }

    // Construct direct backend URL
    const directBackendUrl = `${backendUrl.replace(
      /\/+$/,
      ""
    )}/media${pathPart}`;
    console.log("🎯 [IMAGE-PROXY] Direct backend URL:", directBackendUrl);

    // Prepare headers for backend request
    const backendHeaders: Record<string, string> = {
      Accept: "image/*",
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
      "authorization", // Important for authentication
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

    console.log("📤 [IMAGE-PROXY] Request headers:", {
      ...backendHeaders,
      Cookie: backendHeaders.Cookie ? "[REDACTED]" : "none",
    });

    // Make direct request to backend
    const backendResponse = await fetch(directBackendUrl, {
      method: "GET",
      headers: backendHeaders,
      // Add timeout to prevent hanging
      signal: AbortSignal.timeout(30000), // 30 seconds
    });

    console.log(
      `📥 [IMAGE-PROXY] Backend response: ${backendResponse.status} ${backendResponse.statusText}`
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
        console.error("❌ [IMAGE-PROXY] Backend error details:", errorDetails);
      } catch (e) {
        console.error("❌ [IMAGE-PROXY] Could not parse error response:", e);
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

    console.log("✅ [IMAGE-PROXY] Success! Processing image...");

    const contentType =
      backendResponse.headers.get("content-type") || "image/jpeg";
    const contentLength = backendResponse.headers.get("content-length");
    const contentEncoding = backendResponse.headers.get("content-encoding");

    // Get the response as an ArrayBuffer to ensure we have the complete body
    const arrayBuffer = await backendResponse.arrayBuffer();
    const dataPreview = Array.from(new Uint8Array(arrayBuffer.slice(0, 16))).map(b => b.toString(16).padStart(2, '0')).join(' ');

    console.log('📊 [IMAGE-PROXY] Backend response details:', {
      contentType,
      contentLength,
      contentEncoding,
      actualSize: arrayBuffer.byteLength,
      status: backendResponse.status,
      isCompressed: !!contentEncoding,
      dataPreview,
      isValidWebP: dataPreview.startsWith('52 49 46 46'), // 'RIFF' signature
      headers: Object.fromEntries(backendResponse.headers.entries())
    });
    
    // Check for compression indicators
    if (contentEncoding && contentEncoding.includes('gzip')) {
      console.warn('⚠️ [IMAGE-PROXY] Backend response is GZIP compressed - this should not happen for images!');
    }

    // Create response headers - let Next.js handle Content-Length automatically
    const responseHeaders: Record<string, string> = {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=3600", // Cache for 1 hour
    };

    // Create response with explicit header control to prevent NextJS from adding RSC headers
    const response = new NextResponse(arrayBuffer, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
    });
    
    // Manually set each header to have full control
    response.headers.set('Content-Type', contentType);
    response.headers.set('Cache-Control', 'private, max-age=3600');
    
    // Only set the Vary header we want, nothing else
    response.headers.set('Vary', 'Cookie,Accept-Encoding');
    
    return response;
  } catch (error) {
    console.error("💥 [IMAGE-PROXY] Fatal error:", error);

    // Provide detailed error info for debugging
    const errorInfo = {
      error: "Image proxy failed",
      message: error instanceof Error ? error.message : String(error),
      type: error instanceof Error ? error.constructor.name : typeof error,
    };

    return NextResponse.json(errorInfo, { status: 500 });
  }
}
