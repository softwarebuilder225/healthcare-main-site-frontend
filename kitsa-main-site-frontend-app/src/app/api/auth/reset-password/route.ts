import { NextRequest, NextResponse } from "next/server";

interface ResetPasswordRequestBody {
  email: string;
  token: string;
  new_password: string;
}

interface ResetPasswordResponseData {
  success: boolean;
  message: string;
  error?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ResetPasswordResponseData>> {
  try {
    // Parse the request body
    const body: ResetPasswordRequestBody = await request.json();
    const { email, token, new_password } = body;

    // Validate required fields
    if (!email || !token || !new_password) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
          error: "Email, token, and new password are required",
        },
        { status: 400 }
      );
    }

    // Make API call to your backend
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        token,
        new_password,
      }),
    });

    const data = await response.json();

    // Check if the backend returned an error
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Password reset failed",
          error: data.message || "Password reset failed",
        },
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Reset password error:", error);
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