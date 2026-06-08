import { env } from "@/env.js";
import { db } from "@/server/db";
import { socialAccounts } from "@/server/db/schema";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");

  // Ensure user exists in our DB before any insertions
  const { currentUser } = await import("@clerk/nextjs/server");
  const user = await currentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const primaryEmail = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress || "unknown@example.com";

  const { users } = await import("@/server/db/schema");
  await db.insert(users).values({
    id: userId,
    email: primaryEmail,
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    imageUrl: user.imageUrl || "",
  }).onConflictDoNothing();

  // Handle Mock OAuth flow
  if (process.env.MOCK_OAUTH === "true" && code === "mock_code") {
    const existingAccounts = await db
      .select()
      .from(socialAccounts)
      .where(and(eq(socialAccounts.userId, userId), eq(socialAccounts.provider, "twitter")))
      .limit(1);

    if (existingAccounts.length === 0) {
      await db.insert(socialAccounts).values({
        userId,
        provider: "twitter",
        providerAccountId: "mock_twitter_123",
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: new Date(Date.now() + 3600 * 1000), // Expires in 1 hour
      });
    }
    return NextResponse.redirect(new URL("/settings", request.url));
  }

  if (error) {
    console.error("Twitter OAuth Error:", error, errorDescription);
    return NextResponse.redirect(new URL("/settings?error=twitter_oauth_denied", request.url));
  }

  if (!code || !state) {
    return new NextResponse("Missing code or state", { status: 400 });
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("twitter_oauth_state")?.value;
  const codeVerifier = cookieStore.get("twitter_oauth_verifier")?.value;

  if (!savedState || savedState !== state) {
    return new NextResponse("Invalid state parameter", { status: 400 });
  }

  if (!codeVerifier) {
    return new NextResponse("Missing code verifier", { status: 400 });
  }

  // Clear the cookies
  cookieStore.delete("twitter_oauth_state");
  cookieStore.delete("twitter_oauth_verifier");

  const { TWITTER_CLIENT_ID, TWITTER_CLIENT_SECRET, TWITTER_REDIRECT_URI } = env;

  if (!TWITTER_CLIENT_ID || !TWITTER_CLIENT_SECRET) {
    return new NextResponse("Twitter credentials are not configured", { status: 500 });
  }

  const redirectUri = TWITTER_REDIRECT_URI ?? `${url.origin}/api/auth/twitter/callback`;

  try {
    const basicAuth = Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`).toString("base64");

    // Exchange code for token
    const tokenResponse = await fetch("https://api.twitter.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Twitter token exchange failed:", errorText);
      return new NextResponse("Failed to exchange token", { status: 500 });
    }

    const tokenData = (await tokenResponse.json()) as {
      access_token: string;
      expires_in: number;
      refresh_token?: string;
    };
    const accessToken = tokenData.access_token;
    const expiresIn = tokenData.expires_in; // in seconds
    const refreshToken = tokenData.refresh_token ?? null;

    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    // Fetch user profile to get Twitter ID
    const profileResponse = await fetch("https://api.twitter.com/2/users/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text();
      console.error("Twitter profile fetch failed:", errorText);
      return new NextResponse("Failed to fetch Twitter profile", { status: 500 });
    }

    const profileData = (await profileResponse.json()) as {
      data: {
        id: string;
      };
    };
    const providerAccountId = profileData.data.id;

    if (!providerAccountId) {
      return new NextResponse("Failed to get provider account ID", { status: 500 });
    }

    // Upsert into social_accounts table
    const existingAccounts = await db
      .select()
      .from(socialAccounts)
      .where(
        and(
          eq(socialAccounts.userId, userId),
          eq(socialAccounts.provider, "twitter")
        )
      )
      .limit(1);

    const existingAccount = existingAccounts[0];
    if (existingAccount) {
      await db
        .update(socialAccounts)
        .set({
          providerAccountId,
          accessToken,
          refreshToken,
          expiresAt,
          updatedAt: new Date(),
        })
        .where(eq(socialAccounts.id, existingAccount.id));
    } else {
      await db.insert(socialAccounts).values({
        userId,
        provider: "twitter",
        providerAccountId,
        accessToken,
        refreshToken,
        expiresAt,
      });
    }

    return NextResponse.redirect(new URL("/settings", request.url));
  } catch (err) {
    console.error("Twitter OAuth exception:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
