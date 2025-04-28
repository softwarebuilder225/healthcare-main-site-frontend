// app/api/user/profile/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Extract authorization header
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Extract the token
    const token = authHeader.split(" ")[1];
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    // Forward the request to your backend API
    const apiUrl = `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/user/profile`;
    console.log("Making GET request to:", apiUrl);

    let response;
    try {
      response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
    } catch (fetchError) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json(
        { success: false, message: String(fetchError) },
        { status: 500 }
      );
    }

    // Try to parse the response as JSON, but handle non-JSON responses
    let data;
    let responseText;

    try {
      responseText = await response.text();
      console.log("Response body:", responseText);

      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        // If not valid JSON, use the text as message
        data = { message: responseText || "No response content" };
      }
    } catch (error) {
      console.error("Error reading response:", error);
      data = { message: "Could not read server response" };
    }

    // Return the response to the client
    return NextResponse.json(
      { success: response.ok, ...(data || {}) },
      { status: response.status }
    );
  } catch (error) {
    console.error("Error in profile API route:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Extract authorization header
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Extract the token
    const token = authHeader.split(" ")[1];
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();

    // Forward the request to your backend API
    const apiUrl = `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/user/profile`;
    console.log("Making PUT request to:", apiUrl);

    const requestBody = JSON.stringify(body);
    console.log("Request payload:", requestBody);

    let response;
    try {
      response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: requestBody,
      });

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
    } catch (fetchError) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json(
        { success: false, message: String(fetchError) },
        { status: 500 }
      );
    }

    // Try to parse the response as JSON, but handle non-JSON responses
    let data;
    let responseText;

    try {
      responseText = await response.text();
      console.log("Response body:", responseText);

      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        // If not valid JSON, use the text as message
        data = { message: responseText || "No response content" };
      }
    } catch (error) {
      console.error("Error reading response:", error);
      data = { message: "Could not read server response" };
    }

    // Return the response to the client
    return NextResponse.json(
      { success: response.ok, ...(data || {}) },
      { status: response.status }
    );
  } catch (error) {
    console.error("Error in profile API route:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
