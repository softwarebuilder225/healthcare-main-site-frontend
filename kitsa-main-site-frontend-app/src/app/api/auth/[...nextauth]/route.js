// src/app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth/next";
import FacebookProvider from "next-auth/providers/facebook";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  debug: true,
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_ID,
      clientSecret: process.env.FACEBOOK_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET || process.env.NEXT_PUBLIC_NEXTAUTH_SECRET || process.env.AUTH_SECRET || process.env.NEXT_PUBLIC_AUTH_SECRET || "brg9hPqwXtKAjFhTvMDVVdmTGupTHX6gKX7+BdHNvwM=",
  callbacks: {
    async session({ session, token }) {
      // Add role to the session
      if (session?.user) {
        session.user.role = "user";
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Explicitly handle the redirect to ensure proper callback URLs
      return url.startsWith(baseUrl) ? url : baseUrl;
    }
  },
  pages: {
    signIn: "/",
  },
});

export { handler as GET, handler as POST };