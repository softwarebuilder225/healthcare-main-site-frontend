# Authenticated Image Loading Solution

## Overview

This document describes the implementation for loading authenticated images (specifically user profile photos) from CloudFront URLs in the Kitsa frontend application.

## Problem Statement

CloudFront URLs for authenticated media content require proper authentication through a Lambda proxy and present CORS challenges when accessed directly from the browser. The URLs look like:

```
https://d9fh0pf9gday6.cloudfront.net/authenticated/user_profile/1/8b3bc46d-2861-453f-87f9-658336559296/profile_medium.webp
```

## Solution Architecture

Our solution uses a **hybrid proxy approach** that tries CloudFront first, then falls back to the local backend:

### Production Architecture

```
Browser → /api/proxy/image-proxy → CloudFront → Lambda Proxy → Backend → Authenticated Image
        (frontend)         (AWS CDN)   (AWS Lambda)    (AWS VPC)
```

### Development/Fallback Architecture

```
Browser → /api/proxy/image-proxy → /api/proxy/website-proxy → Backend → Authenticated Image
        (localhost:3000)   (localhost:3000)     (localhost:8000)
```

### Key Benefits

- ✅ **CloudFront optimized** - Uses CDN for fast global delivery
- ✅ **Lambda authentication** - Serverless auth proxy handles device fingerprinting
- ✅ **Robust fallback** - Falls back to local backend if CloudFront fails
- ✅ **No CORS issues** - All requests stay within same origin via proxy
- ✅ **Development friendly** - Works seamlessly in local dev environment

## Implementation Details

### 1. ProfileImage Component (`/src/components/ui/ProfileImage.tsx`)

Smart React component that automatically detects and handles authenticated CloudFront URLs:

```tsx
<ProfileImage
  src="https://d2wxd02r77geq8.cloudfront.net/authenticated/user_profile/..."
  alt="Profile"
  className="w-16 h-16 rounded-full"
  fallbackSrc="/images/profile.png"
/>
```

**Features:**

- Automatically detects CloudFront authenticated URLs
- Routes them through the image proxy
- Handles loading states and fallbacks
- Works with regular image URLs too
- Cleans up blob URLs to prevent memory leaks

### 2. Image Proxy API (`/src/app/api/proxy/image-proxy/route.ts`)

API endpoint that implements a **try-CloudFront-first** strategy with intelligent fallback:

```typescript
// STEP 1: Try CloudFront + Lambda proxy first
const cloudFrontResponse = await fetch(imageUrl, {
  headers: { cookies, auth headers, device fingerprinting }
});

// STEP 2: If CloudFront fails, fallback to local backend
if (!cloudFrontResponse.ok) {
  const fallbackUrl = `/api/proxy/website-proxy/media${pathPart}`;
  const fallbackResponse = await fetch(fallbackUrl);
}
```

**Features:**

- **Primary**: Attempts CloudFront with Lambda proxy authentication
- **Fallback**: Routes to local backend via website proxy if CloudFront fails
- **Smart detection**: Validates CloudFront URLs to prevent abuse
- **Device fingerprinting**: Forwards all necessary headers for security
- **Debug headers**: Includes `X-Image-Source` to show which method succeeded

**Flow:**

1. 🚀 **Try CloudFront**: Direct request to `https://d9fh0pf9gday6.cloudfront.net/...`
2. 🔐 **Lambda processes**: Your Lambda proxy validates authentication & forwards to backend
3. ✅ **Success**: Image returned with `X-Image-Source: cloudfront`
4. ⚠️ **If fails**: Automatically try fallback method
5. 🔄 **Fallback**: Route through `/api/proxy/website-proxy/media/...` to local backend
6. ✅ **Success**: Image returned with `X-Image-Source: fallback`

### 3. Enhanced Website Proxy (`/src/app/api/proxy/website-proxy/[...path]/route.ts`)

Modified to handle binary responses (images) in addition to JSON:

```typescript
// Before: Always parsed responses as JSON
const data = await response.json();

// After: Checks content-type and handles binary appropriately
if (contentType.startsWith("image/")) {
  return new NextResponse(response.body, {
    /* stream binary */
  });
}
const data = await response.json(); // JSON for API endpoints
```

### 4. Updated ContactInfo Component

Simply replaced the `<img>` tag with `<ProfileImage>` component.

## Usage

### For Profile Photos

```tsx
import ProfileImage from "../ProfileImage";

// Replace regular img tags with ProfileImage
<ProfileImage
  src={profile?.profile_photo_medium_url || ""}
  alt="Profile"
  className="w-16 h-16 rounded-full object-cover"
  fallbackSrc="/images/profile.png"
/>;
```

### For Other Authenticated Images

The `ProfileImage` component can be used anywhere you need to display authenticated images:

```tsx
<ProfileImage
  src="https://d2wxd02r77geq8.cloudfront.net/authenticated/document/..."
  alt="Document"
  className="w-full h-auto"
/>
```

## Environment Behavior

### Production (`NODE_ENV=production`)

- **Primary method**: CloudFront → Lambda proxy → Backend
- **Authentication**: Via Lambda proxy (validates cookies, device fingerprinting)
- **Fallback**: If CloudFront/Lambda fails, routes to website proxy
- **Performance**: Optimized CDN delivery with global edge locations

### Development (`NODE_ENV=development`)

- **Primary method**: Attempts CloudFront first (may fail due to auth differences)
- **Fallback method**: Routes through website proxy to `localhost:8000`
- **Authentication**: Via existing website proxy cookies
- **CORS**: No issues (same-origin requests)

## Files Modified

1. **New Files:**

   - `/src/components/ui/ProfileImage.tsx` - Smart image component
   - `/src/app/api/proxy/image-proxy/route.ts` - CloudFront URL router

2. **Modified Files:**
   - `/src/app/api/proxy/website-proxy/[...path]/route.ts` - Added binary response handling
   - `/src/components/ui/profile/ContactInfo.tsx` - Updated to use ProfileImage

## Testing

### Verify It's Working

1. **Check profile page**: User profile photos should load from CloudFront URLs
2. **Browser network tab**: Should see successful requests to `/api/proxy/image-proxy`
3. **Response headers**: Check `X-Image-Source` header:
   - `cloudfront` = Successfully loaded via CloudFront + Lambda proxy
   - `fallback` = Loaded via website proxy fallback
4. **No CORS errors**: Console should be clean of CORS-related errors

### Debug Issues

1. **Check server logs**: Look for these console messages:

   ```
   🚀 [IMAGE-PROXY] Trying CloudFront first: https://d9fh0pf9gday6.cloudfront.net/...
   ✅ [IMAGE-PROXY] CloudFront success!
   ```

   Or:

   ```
   ⚠️ [IMAGE-PROXY] CloudFront failed with 401, trying fallback...
   🔄 [IMAGE-PROXY] Using fallback method (website proxy)
   ✅ [IMAGE-PROXY] Fallback success!
   ```

2. **Verify CloudFront authentication**:

   - Check Lambda CloudWatch logs for authentication details
   - Use CloudFront request IDs from logs to trace specific requests
   - Verify device fingerprinting headers are being forwarded

3. **Check URL format**: Ensure URLs contain `cloudfront.net` and `/authenticated/`

## Future Enhancements

### Lambda Proxy Optimizations (Ongoing)

The Lambda proxy currently handles:

- ✅ **Cookie forwarding** - Routes authentication cookies to backend
- ✅ **Device fingerprinting** - Forwards browser headers for security
- ✅ **Backend communication** - Proxies requests to VPC backend
- 🔧 **Authentication debugging** - Monitor CloudWatch logs for auth issues

### Potential Improvements

1. **Caching optimizations**:

   - CloudFront edge caching for public images
   - Lambda-level caching for authenticated content
   - Browser cache headers optimization

2. **Performance enhancements**:

   - Image optimization (WebP conversion, resizing)
   - Progressive loading for large images
   - Preloading critical profile images

3. **Security improvements**:
   - Signed URL generation for enhanced security
   - Rate limiting on image proxy endpoint
   - Enhanced device fingerprinting validation

## Troubleshooting

### Common Issues

1. **Image not loading**

   - Check if URL contains `cloudfront.net/authenticated/`
   - Verify user authentication (cookies present)
   - Check network tab for failed requests

2. **CORS errors**

   - Shouldn't happen with this solution (same-origin)
   - If they occur, check if CloudFront URLs are being accessed directly

3. **Authentication errors**
   - Verify website proxy authentication is working
   - Check cookie expiration
   - Ensure backend is running (development)

### Debug Commands

```bash
# Check if backend is running (development)
curl http://localhost:8000/health

# Test image proxy with CloudFront URL
curl http://localhost:3000/api/proxy/image-proxy?url=https://d9fh0pf9gday6.cloudfront.net/authenticated/...

# Check response headers to see which method was used
curl -I http://localhost:3000/api/proxy/image-proxy?url=https://d9fh0pf9gday6.cloudfront.net/...
# Look for: X-Image-Source: cloudfront or X-Image-Source: fallback

# Test website proxy fallback directly
curl -H "Cookie: $(document.cookie)" http://localhost:3000/api/proxy/website-proxy/media/authenticated/...
```

### CloudFront + Lambda Debugging

```bash
# Check CloudFront request ID from browser network tab or logs
# Search CloudWatch logs using the request ID to trace Lambda execution

# Example CloudFront request ID from logs:
# cfRequestId: 'C2oY5yW6YTZQdsLMM5G4taNGCjBNzpUy0FMx31cSAkw4SU0OP1G2TA=='

# Use this ID to search your Lambda CloudWatch logs for detailed authentication flow
```

## Security Considerations

- ✅ **URL validation**: Only CloudFront URLs are proxied
- ✅ **Authentication required**: Uses existing auth system + Lambda proxy validation
- ✅ **Same-origin**: No cross-origin vulnerabilities
- ✅ **No token exposure**: Tokens stay server-side in Lambda proxy
- ✅ **Device fingerprinting**: Lambda proxy validates request authenticity
- ✅ **VPC isolation**: Backend remains in private VPC, accessed only via Lambda proxy

## Performance Notes

- **Memory efficient**: Blob URLs are cleaned up automatically
- **Bandwidth optimized**: Images streamed directly (not buffered)
- **Cache friendly**: Supports standard HTTP caching headers
- **Loading states**: Provides visual feedback during image loading

---

## Quick Reference

| Component                 | Purpose                 | Usage                                                |
| ------------------------- | ----------------------- | ---------------------------------------------------- |
| `ProfileImage`            | Smart image component   | Replace `<img>` tags for authenticated images        |
| `/api/proxy/image-proxy`  | CloudFront-first router | Tries CloudFront→Lambda, falls back to website proxy |
| CloudFront + Lambda       | Production auth proxy   | Handles authentication & forwards to VPC backend     |
| Website proxy enhancement | Development fallback    | Binary response support for local development        |

**Ready to use!** Simply replace `<img>` tags with `<ProfileImage>` for any authenticated CloudFront images. The system automatically tries CloudFront first and falls back gracefully. 🚀
