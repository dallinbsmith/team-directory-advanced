import { Auth0Client } from "@auth0/nextjs-auth0/server";

// Server-side only environment variable check
export const isLocalDev = process.env.LOCAL_DEV === "true";

// Mock Auth0 client for local development
const createLocalAuth0Mock = () => ({
  getSession: async () => ({
    user: {
      sub: "local-dev-user",
      email: "dev@example.com",
      name: "Local Dev User",
      email_verified: true,
    },
  }),
  getAccessToken: async () => ({
    token: "local-dev-token",
    expiresAt: Date.now() + 3600000,
  }),
  handleAuth: () => async () => new Response("Local dev mode - no auth needed"),
});

// Create the appropriate auth client based on environment
export const auth0: Auth0Client = isLocalDev
  ? (createLocalAuth0Mock() as unknown as Auth0Client)
  : new Auth0Client({
      authorizationParameters: {
        scope: "openid profile email",
        audience: process.env.AUTH0_AUDIENCE,
      },
    });
