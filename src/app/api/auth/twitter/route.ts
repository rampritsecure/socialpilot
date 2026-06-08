import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { env } from "@/env.js";
import crypto from "crypto";

export async function GET(request: Request) {
  if (process.env.MOCK_OAUTH === "true") {
    return NextResponse.redirect(new URL(`/api/auth/twitter/callback?code=mock_code&state=mock_state`, request.url));
  }

  const { TWITTER_CLIENT_ID, TWITTER_REDIRECT_URI } = env;

  if (!TWITTER_CLIENT_ID) {
    return new NextResponse("Twitter Client ID is not configured", { status: 500 });
  }

  const host = request.headers.get("host") || "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const redirectUri = TWITTER_REDIRECT_URI || `${protocol}://${host}/api/auth/twitter/callback`;

  // Generate state and PKCE challenge
  const state = crypto.randomUUID();
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");

  // Store the state and verifier in a cookie
  const cookieStore = await cookies();
  cookieStore.set("twitter_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
    sameSite: "lax",
  });
  cookieStore.set("twitter_oauth_verifier", codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
    sameSite: "lax",
  });

  const authorizationUrl = new URL("https://twitter.com/i/oauth2/authorize");
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("client_id", TWITTER_CLIENT_ID);
  authorizationUrl.searchParams.set("redirect_uri", redirectUri);
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("code_challenge", codeChallenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");
  authorizationUrl.searchParams.set("scope", "tweet.read tweet.write users.read offline.access");

  return NextResponse.redirect(authorizationUrl.toString());
}
