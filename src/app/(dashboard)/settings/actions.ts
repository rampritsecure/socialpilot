"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { socialAccounts } from "@/server/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function disconnectAccount(provider: "linkedin" | "twitter") {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db
    .delete(socialAccounts)
    .where(
      and(
        eq(socialAccounts.userId, userId),
        eq(socialAccounts.provider, provider)
      )
    );

  revalidatePath("/settings");
}
