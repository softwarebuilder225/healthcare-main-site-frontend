import { NextRequest, NextResponse } from "next/server";

interface RegisterRequestBody {
  name: string;
  email: string;
  password: string;
  userType?: "patient" | "site-staff" | "sponsor-cro";
  firstName?: string;
  lastName?: string;
}

interface RegisterResponseData {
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
): Promise<NextResponse<RegisterResponseData>> {
  try {
    // Parse the request body
    const body: RegisterRequestBody = await request.json();

    const { email, password } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
          error: "Missing required fields",
        },
        { status: 400 }
      );
    }

    // Make API call to your backend
    const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    // Check if the backend returned an error
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Login failed",
          error: data.message || "Login failed",
        },
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: "User logged in successfully",
      user: data.data,
    });
  } catch (error) {
    console.error("Login error:", error);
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
