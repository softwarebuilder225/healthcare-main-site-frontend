// app/api/user/saved-sites/route.ts
import { NextRequest, NextResponse } from "next/server";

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
    const apiUrl = `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/user/saved-sites`;

    let response;
    try {
      response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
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
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        data = { message: responseText || "No response content" };
      }
    } catch (error) {
      data = { message: "Could not read server response" };
    }

    // Return the response to the client
    return NextResponse.json(
      { success: response.ok, ...(data || {}) },
      { status: response.status }
    );
  } catch (error) {
    console.error("Error in saved-sites API route:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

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

    // Get URL search params
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page") || "0";
    const limit = searchParams.get("limit") || "20";
    const groupId = searchParams.get("group_id");
    const tagIds = searchParams.get("tag_ids");
    const search = searchParams.get("search");
    const conditions = searchParams.get("conditions");
    const sponsors = searchParams.get("sponsors");
    const facilityName = searchParams.get("facility_name");
    const nctID = searchParams.get("nct_id");
    const locationType = searchParams.get("location-type");
    const locationValue = searchParams.get("location-value");

    // Build query string
    let queryParams = new URLSearchParams();
    if (groupId) queryParams.append("group_id", groupId);
    if (tagIds) queryParams.append("tag_ids", tagIds);
    if (search) queryParams.append("search", search);
    if (conditions) queryParams.append("conditions", conditions);
    if (sponsors) queryParams.append("sponsors", sponsors);
    if (facilityName) queryParams.append("facility_name", facilityName);
    if (nctID) queryParams.append("nct_id", nctID);
    if (page) queryParams.append("page", page);
    if (limit) queryParams.append("limit", limit);
    if (locationType && locationValue) queryParams.append(locationType, locationValue);

    // Forward the request to your backend API
    const apiUrl = `${
      process.env.NEXT_PUBLIC_BACKEND_API_URL
    }/user/saved-sites?${queryParams.toString()}`;

    let response;
    try {
      response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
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
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        data = { message: responseText || "No response content" };
      }
    } catch (error) {
      data = { message: "Could not read server response" };
    }

    return NextResponse.json(
      { success: response.ok, ...(data || {}) },
      { status: response.status }
    );
  } catch (error) {
    console.error("Error in saved-sites API route:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
