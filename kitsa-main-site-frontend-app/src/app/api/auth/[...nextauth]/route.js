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
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("Username and password are required");
        }

        try {
          const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

          // Match exactly what the Swagger UI shows
          const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              username: credentials.username,
              password: credentials.password,
              // Include optional fields with empty values if needed
              // grant_type: "",
              // scope: "",
              // client_id: "",
              // client_secret: ""
            }),
          });

          let data;
          if (
            response.headers.get("content-type")?.includes("application/json")
          ) {
            data = await response.json();
          } else {
            const text = await response.text();
            try {
              data = JSON.parse(text);
            } catch (e) {
              data = { error: text };
            }
          }

          if (!response.ok) {
            console.error("API Error:", data);
            throw new Error(
              data.message || data.detail || "Invalid credentials"
            );
          }

          if (data.access_token) {
            // Create a user object from the token data
            // The structure may need to be adjusted based on your token response
            return {
              id: data.user_id || "1",
              name: data.username || credentials.username,
              email: data.email || credentials.username,
              role: data.role || "user",
              token: data.access_token,
            };
          }

          return null;
        } catch (error) {
          console.error("Authentication error:", error);
          throw new Error(error.message || "Authentication failed");
        }
      },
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
        console.log('*********** debug console *************** account::::: ', account)
        console.log('=========== debug console =============== user:::::', user)
        // If using OAuth
        if (account.provider === "google" || account.provider === "facebook") {
          try {
            // Create/link OAuth account in FastAPI backend

            // const response = await fetch(`${API_URL}/auth/oauth/account`, {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify({
            //     user_id: user.id,
            //     email: user.email,
            //     name: user.name,
            //     image: user.image,
            //     type: account.type,
            //     provider: account.provider,
            //     provider_account_id: account.providerAccountId,
            //     refresh_token: account.refresh_token,
            //     access_token: account.access_token,
            //     expires_at: account.expires_at,
            //     token_type: account.token,
            //     scope: account.scope,
            //     id_token: account.id_token,
            //     session_state: account.session_state,
            //   }),
            // });

            // if (response.ok) {
            //   const data = await response.json();
            //   token.accessToken = data.access_token;
            //   token.id = data.user.id;
            // }

            token.accessToken = account.access_token;
            token.id = account.providerAccountId;
          } catch (error) {
            console.error("Error linking OAuth account:", error);
          }
        } else if (user.accessToken) {
          // If using credentials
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
