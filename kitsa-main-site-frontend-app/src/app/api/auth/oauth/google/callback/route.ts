import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Get the API URL from environment variables
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    
    // Get the URL parameters from the request
    const url = new URL(request.url);
    const code = decodeURIComponent(url.searchParams.get("code") || "");
    const state = decodeURIComponent(url.searchParams.get("state") || "");
    
    // Check if required parameters exist
    if (!code || !state) {
      return NextResponse.json(
        { message: "Missing required parameters (code or state)" },
        { status: 400 }
      );
    }
    
    // Call the OAuth callback endpoint
    const response = await fetch(
      `${API_URL}/auth/oauth/google/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      {
        method: "GET",
        headers: {
          accept: "application/json",
        },
        // Add cache: 'no-store' to prevent duplicate requests
        cache: "no-store",
      }
    );
    
    // Return the response from the external API
    const data = await response.json();
    return NextResponse.json(data, {
      headers: {
        // Add cache control headers to prevent caching
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    });
    
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}