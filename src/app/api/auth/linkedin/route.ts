import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { env } from "@/env.js";

export async function GET(request: Request) {
  if (process.env.MOCK_OAUTH === "true") {
    return NextResponse.redirect(new URL(`/api/auth/linkedin/callback?code=mock_code&state=mock_state`, request.url));
  }

  const { LINKEDIN_CLIENT_ID, LINKEDIN_REDIRECT_URI } = env;

  if (!LINKEDIN_CLIENT_ID) {
    return new NextResponse("LinkedIn Client ID is not configured", { status: 500 });
  }

  const host = request.headers.get("host") || "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const redirectUri = LINKEDIN_REDIRECT_URI || `${protocol}://${host}/api/auth/linkedin/callback`;

  // Generate a random state string for CSRF protection
  const state = crypto.randomUUID();

  // Store the state in a cookie (httpOnly, secure)
  const cookieStore = await cookies();
  cookieStore.set("linkedin_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10, // 10 minutes
    sameSite: "lax",
  });

  const authorizationUrl = new URL("https://www.linkedin.com/oauth/v2/authorization");
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("client_id", LINKEDIN_CLIENT_ID);
  authorizationUrl.searchParams.set("redirect_uri", redirectUri);
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("scope", "openid profile email w_member_social");

  return NextResponse.redirect(authorizationUrl.toString());
}
