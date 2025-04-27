import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  try {
    // Get the full path from the params
    const pathSegments = params.path;
    const targetPath = pathSegments.join('/');
    
    // Get backend URL from environment variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    
    if (!backendUrl) {
      return NextResponse.json(
        { error: 'Backend API URL not configured' },
        { status: 500 }
      );
    }
    
    // Construct the full URL to the backend
    const apiUrl = `${backendUrl.replace(/\/+$/, '')}/map/${targetPath}`;
    
    console.log(`Proxying request to: ${apiUrl}`);
    
    // Create a custom fetch request that doesn't handle compression automatically
    const fetchOptions: RequestInit = {
      method: 'GET',
      headers: {
        // Explicitly request uncompressed content
        'Accept': '*/*',
      },
      // This next line doesn't actually work in fetch API but demonstrates intent
      // We'll handle encoding manually in the response processing
      cache: 'no-store', // Don't cache the response
    };
    
    // Make the fetch request to the backend
    const response = await fetch(apiUrl, fetchOptions);
    
    // If the response is not OK, return an error
    if (!response.ok) {
      console.error(`Error from backend: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        { error: `Backend returned ${response.status}` },
        { status: response.status }
      );
    }
    
    // Get the response as a raw ArrayBuffer
    const data = await response.arrayBuffer();
    
    // Create a headers object for our response
    const headers = new Headers();
    
    // Copy needed headers from the original response
    // Explicitly skip content-encoding headers to prevent double-decoding issues
    const headersToSkip = new Set([
      'content-encoding',
      'content-length',
      'transfer-encoding',
    ]);
    
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!headersToSkip.has(lowerKey)) {
        headers.set(key, value);
      }
    });
    
    // Make sure to set the content-type correctly for PBF files
    if (targetPath.endsWith('.pbf')) {
      headers.set('Content-Type', 'application/x-protobuf');
    }
    
    // Explicitly set content-encoding to identity (no compression)
    headers.set('Content-Encoding', 'identity');
    
    // Set the content length
    headers.set('Content-Length', data.byteLength.toString());
    
    // Create the response with the data and headers
    return new NextResponse(data, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to proxy request' },
      { status: 500 }
    );
  }
}