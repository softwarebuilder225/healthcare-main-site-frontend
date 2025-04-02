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
      clientId: process.env.GOOGLE_CLIENT_ID || "909069341921-okqvupjd40ssjknnmn5bkq8cjubokk8m.apps.googleusercontent.com",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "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",
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
  ],
  secret: process.env.AUTH_SECRET || process.env.NEXT_PUBLIC_AUTH_SECRET,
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