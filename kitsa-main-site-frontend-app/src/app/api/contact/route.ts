import { NextResponse } from "next/server";

interface ContactData {
  name: string;
  company: string;
  role: string;
  email: string;
  message: string;
  recipient?: string; // Optional
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    console.log("Contact API route called");

    const body: any = await request.json();
    console.log("Request body:", body);

    // Prepare the contact data - ensure field names match backend expectations
    const contact_data: ContactData = {
      name: body.name,
      company: body.company_name,
      role: body.role,
      email: body.email,
      message: body.message,
      recipient: "contact@kitsa.ai", // Optional
    };

    console.log("Prepared contact data:", contact_data);

    // Get the backend API URL from server environment variable
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    // If the backend API URL is not defined, return an error
    if (!backendApiUrl) {
      console.error("NEXT_PUBLIC_BACKEND_API_URL environment variable is not defined");
      return NextResponse.json(
        { error: "Server configuration error: API URL not defined" },
        { status: 500 }
      );
    }

    console.log("Target API URL:", backendApiUrl);

    // Make request to the backend API
    const apiUrl = `${backendApiUrl}/website_util/contact_us`;
    console.log("Full API URL:", apiUrl);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Add any required authorization headers here if needed
      },
      body: JSON.stringify(contact_data),
      // Add this for ECS internal communication
      next: { revalidate: 0 },
    });

    console.log("API response status:", response.status);

    // Handle various response scenarios
    if (!response.ok) {
      let errorMessage = "Failed to send message";
      let errorDetails = {};

      try {
        // Try to parse error response as JSON
        const errorData = await response.json();
        console.error("API error response:", errorData);
        errorDetails = errorData;
      } catch (parseError) {
        // If parsing fails, get response as text
        const errorText = await response.text();
        console.error("API error response (text):", errorText);
        errorMessage = errorText || errorMessage;
      }

      return NextResponse.json(
        {
          error: errorMessage,
          details: errorDetails,
        },
        { status: response.status }
      );
    }

    // Handle successful response
    try {
      const data = await response.json();
      console.log("API success response:", data);
      return NextResponse.json({ success: true, data });
    } catch (parseError) {
      // If response isn't JSON, handle as text
      const responseText = await response.text();
      console.log("API success response (text):", responseText);
      return NextResponse.json({
        success: true,
        message: "Message sent successfully",
      });
    }
  } catch (error: any) {
    console.error("Error in contact API route:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
