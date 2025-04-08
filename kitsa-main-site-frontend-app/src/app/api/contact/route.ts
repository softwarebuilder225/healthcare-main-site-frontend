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

    const body: any = await request.json(); // You can define a more specific type if you know the structure
    console.log("Request body:", body);

    // Prepare the contact data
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
    const backendApiUrl = process.env.BACKEND_API_URL;

    // If the backend API URL is not defined, return an error
    if (!backendApiUrl) {
      console.error("BACKEND_API_URL environment variable is not defined");
      return NextResponse.json(
        { error: "Server configuration error: API URL not defined" },
        { status: 500 }
      );
    }

    console.log("Target API URL:", backendApiUrl);

    // Make request to the backend API
    const apiUrl = `${backendApiUrl}/website_util/contact_us`;
    console.log("Full API URL:", apiUrl);

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contact_data),
      });

      console.log("API response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API error response:", errorText);

        try {
          const errorData = JSON.parse(errorText);
          return NextResponse.json(
            { error: "Failed to send message", details: errorData },
            { status: response.status }
          );
        } catch (parseError) {
          return NextResponse.json(
            { error: "Failed to send message", message: errorText },
            { status: response.status }
          );
        }
      }

      const responseText = await response.text();
      console.log("API success response:", responseText);

      let data: any;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("Could not parse response as JSON:", responseText);
        data = { message: "Message sent successfully" };
      }

      return NextResponse.json({ success: true, data });
    } catch (fetchError: any) {
      console.error("Fetch error details:", fetchError);
      return NextResponse.json(
        {
          error: "Failed to connect to backend API",
          message: fetchError.message,
        },
        { status: 502 }
      );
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
