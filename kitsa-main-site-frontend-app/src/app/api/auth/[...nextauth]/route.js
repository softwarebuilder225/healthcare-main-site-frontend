// src/app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth/next";
import FacebookProvider from "next-auth/providers/facebook";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  debug: true,
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_ID,
      clientSecret: process.env.FACEBOOK_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.NEXT_PUBLIC_AUTH_SECRET,
  callbacks: {
    async jwt({ token, user, account }) {
      const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

      // Add user data to the token when signing in
      if (account && user) {
        if (user.accessToken) {
          token.role = user.role;
          token.id = user.id;
          if (user.access_token) {
            token.accessToken = user.access_token;
          }
        }
      }

      return token;
    },
    async session({ session, token }) {
      // Add user data from token to the session
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role || "user";
        session.accessToken = token.accessToken;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Explicitly handle the redirect to ensure proper callback URLs
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  },
});

export { handler as GET, handler as POST };
