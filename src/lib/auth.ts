import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { db, schema } from "./db";

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
      }
    : {},
  user: {
    additionalFields: {
      preferredBibleId: { type: "string", required: false, input: false },
      timezone: { type: "string", required: false, input: true, defaultValue: "UTC" },
    },
    deleteUser: { enabled: true },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  plugins: [nextCookies()],
});

export const isGoogleEnabled = googleEnabled;

export type Session = typeof auth.$Infer.Session;

/** Data-access-layer helper: current session or null. Request-time only. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Throws if not signed in. Use inside server actions / route handlers. */
export async function requireUser() {
  const s = await getSession();
  if (!s) throw new UnauthorizedError();
  return s.user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}
