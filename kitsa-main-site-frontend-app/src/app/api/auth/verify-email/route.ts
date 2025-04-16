import { NextRequest, NextResponse } from "next/server";

interface VerifyEmailRequestBody {
  email: string;
  token: string;
}

interface VerifyEmailResponseData {
  success: boolean;
  message: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    userType?: string;
  };
  error?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<VerifyEmailResponseData>> {
  try {
    // Parse the request body
    const body: VerifyEmailRequestBody = await request.json();
    const { email, token } = body;

    // Validate required fields
    if (!email || !token) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing email or token",
          error: "Missing required fields",
        },
        { status: 400 }
      );
    }

    // Make API call to your backend for verification
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const response = await fetch(`${API_URL}/auth/verify-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        token,
      }),
    });

    const data = await response.json();

    // Check if the backend returned an error
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Email verification failed",
          error: data.message || "Email verification failed",
        },
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
      user: data.user,
    });
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
}