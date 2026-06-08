import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import { env } from "@/env.js";
import { db } from "@/server/db";
import { socialAccounts } from "@/server/db/schema";
import { and, eq } from "drizzle-orm";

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
      .where(and(eq(socialAccounts.userId, userId), eq(socialAccounts.provider, "linkedin")))
      .limit(1);

    if (existingAccounts.length === 0) {
      await db.insert(socialAccounts).values({
        userId,
        provider: "linkedin",
        providerAccountId: "mock_linkedin_123",
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: new Date(Date.now() + 3600 * 1000), // Expires in 1 hour
      });
    }
    return NextResponse.redirect(new URL("/settings", request.url));
  }

  if (error) {
    console.error("LinkedIn OAuth Error:", error, errorDescription);
    return NextResponse.redirect(new URL("/settings?error=linkedin_oauth_denied", request.url));
  }

  if (!code || !state) {
    return new NextResponse("Missing code or state", { status: 400 });
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("linkedin_oauth_state")?.value;

  if (!savedState || savedState !== state) {
    return new NextResponse("Invalid state parameter", { status: 400 });
  }

  // Clear the state cookie
  cookieStore.delete("linkedin_oauth_state");

  const { LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REDIRECT_URI } = env;

  if (!LINKEDIN_CLIENT_ID || !LINKEDIN_CLIENT_SECRET) {
    return new NextResponse("LinkedIn credentials are not configured", { status: 500 });
  }

  const redirectUri = LINKEDIN_REDIRECT_URI ?? `${url.origin}/api/auth/linkedin/callback`;

  try {
    // Exchange code for token
    const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("LinkedIn token exchange failed:", errorText);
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

    // Fetch user profile to get LinkedIn ID
    const profileResponse = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text();
      console.error("LinkedIn profile fetch failed:", errorText);
      return new NextResponse("Failed to fetch LinkedIn profile", { status: 500 });
    }

    const profileData = (await profileResponse.json()) as { sub: string };
    const providerAccountId = profileData.sub;

    if (!providerAccountId) {
      return new NextResponse("Failed to get provider account ID", { status: 500 });
    }

    // Upsert into social_accounts table
    const [existingAccount] = await db
      .select()
      .from(socialAccounts)
      .where(
        and(
          eq(socialAccounts.userId, userId),
          eq(socialAccounts.provider, "linkedin")
        )
      )
      .limit(1);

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
        provider: "linkedin",
        providerAccountId,
        accessToken,
        refreshToken,
        expiresAt,
      });
    }

    return NextResponse.redirect(new URL("/settings", request.url));
  } catch (err) {
    console.error("LinkedIn OAuth exception:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
