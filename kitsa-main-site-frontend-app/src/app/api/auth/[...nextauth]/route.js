// src/app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth/next";
import FacebookProvider from "next-auth/providers/facebook";
import GoogleProvider from "next-auth/providers/google";

// Log environment variables to verify they're loading
console.log("Environment check in NextAuth:");
console.log("NEXTAUTH_URL:", process.env.NEXT_PUBLIC_NEXTAUTH_URL);
console.log("NODE_ENV:", process.env.NODE_ENV);

const handler = NextAuth({
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_ID,
      clientSecret: process.env.FACEBOOK_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  // secret: process.env.NEXTAUTH_SECRET,
  // debug: process.env.NODE_ENV !== "production",
  secret:
    process.env.NEXTAUTH_SECRET ||
    "brg9hPqwXtKAjFhTvMDVVdmTGupTHX6gKX7+BdHNvwM=",
  // secret: "brg9hPqwXtKAjFhTvMDVVdmTGupTHX6gKX7+BdHNvwM=",
  debug: true,
  callbacks: {
    // async redirect({ url, baseUrl }) {
    //   console.log("Redirect callback triggered:");
    //   console.log("URL:", url);
    //   console.log("Base URL:", baseUrl);
    //   console.log("NEXTAUTH_URL:", process.env.NEXT_PUBLIC_NEXTAUTH_URL);

    //   // Start with a proper baseUrl
    //   const properBaseUrl = process.env.NEXT_PUBLIC_NEXTAUTH_URL || baseUrl;
    //   console.log("Using base URL:", properBaseUrl);

    //   // Handle redirect URLs more effectively
    //   if (url.startsWith("/")) {
    //     const finalUrl = `${properBaseUrl}${url}`;
    //     console.log("Redirecting to:", finalUrl);
    //     return finalUrl;
    //   } else if (url.startsWith(properBaseUrl)) {
    //     // If the URL is already using the proper domain, return it as-is
    //     console.log("URL already has correct base, keeping as:", url);
    //     return url;
    //   }

    //   // Check if the URL includes a redirect parameter
    //   try {
    //     const urlObj = new URL(url);
    //     const redirect = urlObj.searchParams.get("redirect");

    //     if (redirect) {
    //       const decodedRedirect = decodeURIComponent(redirect);
    //       return `${properBaseUrl}${decodedRedirect}`;
    //     }
    //   } catch (e) {
    //     console.error("Error parsing URL in redirect callback:", e);
    //   }

    //   return properBaseUrl;
    // },
    async redirect({ url, baseUrl }) {
      // Use consistent logging
      console.log(`Redirect info - URL: ${url}, BaseURL: ${baseUrl}, NEXTAUTH_URL: ${process.env.NEXT_PUBLIC_NEXTAUTH_URL}`);
      
      // Always prioritize NEXTAUTH_URL when in production
      const environment = process.env.NODE_ENV;
      const properBaseUrl = 
        environment === "development" && process.env.NEXT_PUBLIC_NEXTAUTH_URL
          ? process.env.NEXT_PUBLIC_NEXTAUTH_URL 
          : baseUrl;
      
      console.log(`Environment: ${environment}, Using base URL: ${properBaseUrl}`);
    
      // Simplify redirect logic
      if (url.startsWith("/")) {
        return `${properBaseUrl}${url}`;
      }
      
      // Allow redirects to the same host
      try {
        const urlObj = new URL(url);
        const baseUrlObj = new URL(properBaseUrl);
        
        if (urlObj.host === baseUrlObj.host) {
          return url;
        }
      } catch (e) {
        console.error("Error parsing URL:", e);
      }
      
      // Default fallback
      return properBaseUrl;
    },
    async session({ session, token }) {
      // Add role to the session
      if (session?.user) {
        session.user.role = "user"; // Default role or you can set it based on your database
      }
      return session;
    },
  },
  pages: {
    signIn: "/", // Your sign-in modal is on the homepage
  },
});

export { handler as GET, handler as POST };
