import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });

  // Delete access and refresh token cookies by expiring them
  response.cookies.delete("kitsa_access_token");
  response.cookies.delete("kitsa_refresh_token");

  response.cookies.set("kitsa_access_token", "", {
    expires: new Date(0),
    path: "/",
  });

  response.cookies.set("kitsa_refresh_token", "", {
    expires: new Date(0),
    path: "/",
  });

  return response;
}
