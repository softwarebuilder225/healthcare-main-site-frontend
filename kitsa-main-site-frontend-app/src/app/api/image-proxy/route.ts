import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');
    
    if (!imageUrl) {
      return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
    }

    // Validate that this is a CloudFront URL to prevent abuse
    if (!imageUrl.includes('cloudfront.net')) {
      return NextResponse.json({ error: 'Invalid URL - only CloudFront URLs allowed' }, { status: 400 });
    }

    // STEP 1: Try CloudFront first (with Lambda proxy authentication)
    console.log('🚀 [IMAGE-PROXY] Trying CloudFront first:', imageUrl);
    
    try {
      const cloudFrontHeaders: Record<string, string> = {
        'Accept': 'image/*',
        'Cookie': request.headers.get('cookie') || '',
      };

      // Forward critical headers for device fingerprinting
      const criticalHeaders = ['user-agent', 'accept-language', 'accept-encoding', 'referer', 'origin'];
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

      const cloudFrontResponse = await fetch(imageUrl, {
        method: 'GET',
        headers: cloudFrontHeaders,
      });

      if (cloudFrontResponse.ok) {
        console.log('✅ [IMAGE-PROXY] CloudFront success!');
        const contentType = cloudFrontResponse.headers.get('content-type') || 'image/jpeg';
        
        return new NextResponse(cloudFrontResponse.body, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'private, max-age=3600',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET',
            'Access-Control-Allow-Headers': 'Authorization, Content-Type, Cookie',
            'X-Image-Source': 'cloudfront',
          },
        });
      } else {
        console.log(`⚠️ [IMAGE-PROXY] CloudFront failed with ${cloudFrontResponse.status}, trying fallback...`);
      }
    } catch (cloudFrontError) {
      console.log('⚠️ [IMAGE-PROXY] CloudFront error, trying fallback:', cloudFrontError);
    }

    // STEP 2: Fallback to working website proxy method
    console.log('🔄 [IMAGE-PROXY] Using fallback method (website proxy)');
    
    // Convert CloudFront URL to website proxy URL
    const pathPart = imageUrl.split('cloudfront.net')[1];
    const proxyUrl = `/api/website-proxy/media${pathPart}`;
    
    const forwardHeaders: Record<string, string> = {
      'Cookie': request.headers.get('cookie') || '',
      'Accept': 'image/*',
    };

    // Forward original browser headers for device fingerprinting
    const criticalHeaders = [
      'user-agent',
      'accept-language', 
      'accept-encoding',
      'sec-ch-ua-platform',
      'sec-ch-ua',
      'referer',
      'origin'
    ];
    
    criticalHeaders.forEach(headerName => {
      const headerValue = request.headers.get(headerName);
      if (headerValue) {
        forwardHeaders[headerName] = headerValue;
      }
    });

    // Set IP headers for device fingerprinting
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                    request.headers.get('x-real-ip') || 
                    '127.0.0.1';
    
    forwardHeaders['X-Real-IP'] = clientIP;
    forwardHeaders['X-Client-IP'] = clientIP;
    forwardHeaders['X-Forwarded-For'] = clientIP;
    forwardHeaders['X-Forwarded-Proto'] = request.headers.get('x-forwarded-proto') || 'http';
    forwardHeaders['X-Forwarded-Host'] = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost:3000';

    const proxyResponse = await fetch(`${request.nextUrl.origin}${proxyUrl}`, {
      method: 'GET',
      headers: forwardHeaders,
    });

    if (!proxyResponse.ok) {
      return NextResponse.json(
        { error: `Both CloudFront and fallback failed: ${proxyResponse.status}` }, 
        { status: proxyResponse.status }
      );
    }

    console.log('✅ [IMAGE-PROXY] Fallback success!');
    
    // Stream the image response back to the client
    const contentType = proxyResponse.headers.get('content-type') || 'image/jpeg';
    
    return new NextResponse(proxyResponse.body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type, Cookie',
        'X-Image-Source': 'fallback',
      },
    });

  } catch (error) {
    console.error('Image proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}