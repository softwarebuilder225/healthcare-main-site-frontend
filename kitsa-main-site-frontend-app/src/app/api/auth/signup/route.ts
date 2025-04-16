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

    // Handle both name formats (either combined or split first/last name)
    let name = body.name;
    if (!name && body.firstName && body.lastName) {
      name = `${body.firstName} ${body.lastName}`;
    }

    const { email, password, userType } = body;

    // Validate required fields
    if (!name || !email || !password) {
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
    const response = await fetch(`${API_URL}/auth/pre-register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
        userType: userType || "patient", // Default to patient if not specified
      }),
    });

    const data = await response.json();

    // Check if the backend returned an error
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Registration failed",
          error: data.message || "Registration failed",
        },
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: "User registered successfully",
      user: data.user,
    });
  } catch (error) {
    console.error("Registration error:", error);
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
