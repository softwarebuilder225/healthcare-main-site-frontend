// pages/api/blank-tile.js or pages/api/blank-tile.ts for Next.js
import { NextResponse } from 'next/server';

export async function GET() {
  // Create a 1x1 transparent PNG
  const transparentPNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

  // Return the response with appropriate headers
  return new NextResponse(transparentPNG, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000', // Cache for a year
    },
  });
}
