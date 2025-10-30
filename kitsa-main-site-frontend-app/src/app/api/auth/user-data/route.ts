import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// JWT decode function (server-side version)
const decodeJWT = (token: string) => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = parts[1];
    const paddedPayload = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    const decoded = Buffer.from(paddedPayload, "base64").toString("utf-8");
    return JSON.parse(decoded);
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

export async function GET(request: NextRequest) {
  try {
    // Get the HttpOnly cookie on the server side
    const accessToken = request.cookies.get("kitsa_access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          message: "No access token found",
          userData: null,
          orgType: null,
          accessibleApps: [],
        },
        { status: 401 }
      );
    }

    // Decode the JWT token
    const decoded = decodeJWT(accessToken);

    if (!decoded) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid token",
          userData: null,
          orgType: null,
          accessibleApps: [],
        },
        { status: 401 }
      );
    }

    // Extract user data from token
    const userData = {
      id: decoded.sub || decoded.user_id || "",
      name: decoded.name || "",
      email: decoded.email || "",
      role: decoded.role || "user",
      orgType: decoded.org_type || null,
      accessibleApps: decoded.apps || [],
    };

    return NextResponse.json({
      success: true,
      userData,
      orgType: decoded.org_type,
      accessibleApps: decoded.apps || [],
    });
  } catch (error) {
    console.error("Error getting user data:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        userData: null,
        orgType: null,
        accessibleApps: [],
      },
      { status: 500 }
    );
  }
}
