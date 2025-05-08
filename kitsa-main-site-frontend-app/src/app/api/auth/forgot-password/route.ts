import { NextRequest, NextResponse } from "next/server";

interface ForgotPasswordRequestBody {
  email: string;
}

interface ForgotPasswordResponseData {
  success: boolean;
  message: string;
  token?: string;
  error?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ForgotPasswordResponseData>> {
  try {
    // Parse the request body
    const body: ForgotPasswordRequestBody = await request.json();
    const { email } = body;

    // Validate required fields
    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is required",
          error: "Email is required",
        },
        { status: 400 }
      );
    }

    // Make API call to your backend
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    // Check if the backend returned an error
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Password reset request failed",
          error: data.message || "Password reset request failed",
        },
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: "Password reset email sent successfully",
      token: data.token, // If your API returns a token
    });
  } catch (error) {
    console.error("Forgot password error:", error);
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