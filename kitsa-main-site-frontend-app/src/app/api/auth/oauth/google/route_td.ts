import { NextRequest, NextResponse } from "next/server";

// Force this route to be dynamic
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get the redirect_uri from the request using nextUrl instead of request.url
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;

    // Use request.nextUrl.searchParams instead of creating new URL from request.url
    const redirectUri = request.nextUrl.searchParams.get("redirect_uri");

    if (!redirectUri) {
      return NextResponse.json(
        { message: "Missing redirect_uri parameter" },
        { status: 400 }
      );
    }

    // Call your external OAuth endpoint
    const response = await fetch(
      `${API_URL}/auth/oauth/google?redirect_uri=${encodeURIComponent(
        redirectUri
      )}`,
      {
        method: "GET",
        headers: {
          accept: "application/json",
        },
      }
    );

    // Return the response from your external API
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("OAuth error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}