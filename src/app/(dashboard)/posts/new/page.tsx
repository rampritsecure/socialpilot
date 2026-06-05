import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { socialAccounts } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { ComposerForm } from "@/components/posts/ComposerForm";

export const metadata = {
  title: "New Post | Social Pilot",
};

export default async function NewPostPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const accounts = await db
    .select({
      id: socialAccounts.id,
      provider: socialAccounts.provider,
    })
    .from(socialAccounts)
    .where(eq(socialAccounts.userId, userId));

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Create Post</h2>
      </div>
      <div className="mt-8">
        <ComposerForm accounts={accounts} />
      </div>
    </div>
  );
}
