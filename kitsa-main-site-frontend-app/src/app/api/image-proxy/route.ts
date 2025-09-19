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

    // For development, bypass CloudFront and use the existing website proxy
    const isLocalDevelopment = process.env.NODE_ENV === 'development' || 
                              process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL?.includes('localhost');
    
    if (isLocalDevelopment && imageUrl.includes('cloudfront.net')) {
      // Convert CloudFront URL to website proxy URL
      // From: https://d2wxd02r77geq8.cloudfront.net/authenticated/user_profile/...
      // To: /api/website-proxy/media/authenticated/user_profile/...
      const pathPart = imageUrl.split('cloudfront.net')[1]; // Gets /authenticated/user_profile/...
      const proxyUrl = `/api/website-proxy/media${pathPart}`;
      
      // Forward the request to the website proxy with authentication
      // Important: Forward ALL headers needed for device fingerprinting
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
          { error: `Failed to load image: ${proxyResponse.status}` }, 
          { status: proxyResponse.status }
        );
      }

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
        },
      });
    } else {
      // For production, implement CloudFront authentication here
      return NextResponse.json({ error: 'CloudFront access not implemented yet' }, { status: 501 });
    }

  } catch (error) {
    console.error('Image proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}