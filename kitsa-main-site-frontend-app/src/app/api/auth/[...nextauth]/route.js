// src/app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth/next";
import FacebookProvider from "next-auth/providers/facebook";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_ID,
      clientSecret: process.env.FACEBOOK_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackUrl: "https://dev.kitsa.site/api/auth/callback/google",
    }),
  ],
  // secret: process.env.NEXTAUTH_SECRET,
  // debug: process.env.NODE_ENV !== "production",
  secret: process.env.NEXTAUTH_SECRET || process.env.NEXT_PUBLIC_NEXTAUTH_SECRET,
  debug: true,
  callbacks: {
    async redirect({ url, baseUrl }) {
      console.log('baseUrl in callback: ', baseUrl)

      // Handle redirect URLs more effectively
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      } else if (url.startsWith(baseUrl)) {
        return url;
      }

      // Check if the URL includes a redirect parameter
      try {
        const urlObj = new URL(url);
        const redirect = urlObj.searchParams.get("redirect");

        if (redirect) {
          const decodedRedirect = decodeURIComponent(redirect);
          return `${baseUrl}${decodedRedirect}`;
        }
      } catch (e) {
        console.error("Error parsing URL in redirect callback:", e);
      }

      return baseUrl;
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
