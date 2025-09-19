# Authenticated Image Loading Solution

## Overview

This document describes the implementation for loading authenticated images (specifically user profile photos) from CloudFront URLs in the Kitsa frontend application.

## Problem Statement

CloudFront URLs for authenticated media content require proper authentication and present CORS challenges when accessed directly from the browser. The URLs look like:
```
https://d2wxd02r77geq8.cloudfront.net/authenticated/user_profile/1/8b3bc46d-2861-453f-87f9-658336559296/profile_medium.webp
```

## Solution Architecture

Our solution uses a **proxy-based approach** that leverages the existing website proxy infrastructure:

```
Browser → /api/image-proxy → /api/website-proxy → Backend → Authenticated Image
        (localhost:3000)   (localhost:3000)     (localhost:8000)
```

### Key Benefits
- ✅ **No CORS issues** - All requests stay within same origin
- ✅ **Reuses existing authentication** - Leverages website proxy auth system
- ✅ **Development optimized** - Bypasses CloudFront complexity in dev
- ✅ **Minimal code changes** - Only 4 focused modifications
- ✅ **Production ready** - Easy to extend for CloudFront auth later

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

### 2. Image Proxy API (`/src/app/api/image-proxy/route.ts`)

API endpoint that routes CloudFront URLs to the existing website proxy:

```typescript
// Converts:
// https://d2wxd02r77geq8.cloudfront.net/authenticated/user_profile/...
// To:
// /api/website-proxy/media/authenticated/user_profile/...
```

**Features:**
- Validates CloudFront URLs to prevent abuse
- In development: Routes to backend via website proxy
- In production: Can be extended for direct CloudFront auth
- Preserves authentication cookies

### 3. Enhanced Website Proxy (`/src/app/api/website-proxy/[...path]/route.ts`)

Modified to handle binary responses (images) in addition to JSON:

```typescript
// Before: Always parsed responses as JSON
const data = await response.json();

// After: Checks content-type and handles binary appropriately
if (contentType.startsWith('image/')) {
  return new NextResponse(response.body, { /* stream binary */ });
}
const data = await response.json(); // JSON for API endpoints
```

### 4. Updated ContactInfo Component

Simply replaced the `<img>` tag with `<ProfileImage>` component.

## Usage

### For Profile Photos

```tsx
import ProfileImage from '../ProfileImage';

// Replace regular img tags with ProfileImage
<ProfileImage
  src={profile?.profile_photo_medium_url || ""}
  alt="Profile"
  className="w-16 h-16 rounded-full object-cover"
  fallbackSrc="/images/profile.png"
/>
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

### Development (`NODE_ENV=development`)
- **CloudFront URLs**: Automatically routed through backend proxy
- **Regular URLs**: Used directly
- **Authentication**: Via existing website proxy cookies
- **CORS**: No issues (same-origin requests)

### Production
- **Current**: Same as development (backend proxy)
- **Future**: Can be extended to authenticate directly with CloudFront

## Files Modified

1. **New Files:**
   - `/src/components/ui/ProfileImage.tsx` - Smart image component
   - `/src/app/api/image-proxy/route.ts` - CloudFront URL router

2. **Modified Files:**
   - `/src/app/api/website-proxy/[...path]/route.ts` - Added binary response handling
   - `/src/components/ui/profile/ContactInfo.tsx` - Updated to use ProfileImage

## Testing

### Verify It's Working

1. **Check profile page**: User profile photos should load from CloudFront URLs
2. **Browser network tab**: Should see successful requests to `/api/image-proxy`
3. **No CORS errors**: Console should be clean of CORS-related errors

### Debug Issues

1. **Check server logs**: Image proxy and website proxy log all requests
2. **Verify authentication**: Ensure user is logged in with valid cookies
3. **Check URL format**: Ensure URLs contain `cloudfront.net` and `/authenticated/`

## Future Enhancements

### CloudFront Direct Authentication (Optional)

For production optimization, you could extend `/api/image-proxy/route.ts` to authenticate directly with CloudFront:

```typescript
// In production mode
if (!isLocalDevelopment) {
  // Add CloudFront authentication logic here
  const response = await fetch(imageUrl, {
    headers: {
      'Authorization': `Bearer ${token}`,
      // or use signed URLs, etc.
    }
  });
}
```

### Caching Improvements

Consider adding:
- Browser caching headers
- CDN caching for non-sensitive images
- Image optimization (WebP conversion, etc.)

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
# Check if backend is running
curl http://localhost:8000/health

# Test website proxy authentication
curl -H "Cookie: $(document.cookie)" http://localhost:3000/api/website-proxy/auth/auth-status

# Test image proxy
curl http://localhost:3000/api/image-proxy?url=https://d2wxd02r77geq8.cloudfront.net/authenticated/...
```

## Security Considerations

- ✅ **URL validation**: Only CloudFront URLs are proxied
- ✅ **Authentication required**: Uses existing auth system
- ✅ **Same-origin**: No cross-origin vulnerabilities
- ✅ **No token exposure**: Tokens stay server-side

## Performance Notes

- **Memory efficient**: Blob URLs are cleaned up automatically
- **Bandwidth optimized**: Images streamed directly (not buffered)
- **Cache friendly**: Supports standard HTTP caching headers
- **Loading states**: Provides visual feedback during image loading

---

## Quick Reference

| Component | Purpose | Usage |
|-----------|---------|-------|
| `ProfileImage` | Smart image component | Replace `<img>` tags for authenticated images |
| `/api/image-proxy` | CloudFront URL router | Automatically used by ProfileImage |
| Website proxy enhancement | Binary response support | Automatically handles images |

**Ready to use!** Simply replace `<img>` tags with `<ProfileImage>` for any authenticated CloudFront images. 🚀