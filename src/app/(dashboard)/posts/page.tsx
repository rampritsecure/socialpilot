import React from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { db } from "@/server/db"
import { posts, postTargets, socialAccounts } from "@/server/db/schema"
import { eq, desc } from "drizzle-orm"
import { PostsList, type FormattedPost } from "@/components/posts/PostsList"

export default async function PostsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Fetch posts and their targets for the current user
  const dbPosts = await db
    .select({
      post: posts,
      target: postTargets,
      account: socialAccounts,
    })
    .from(posts)
    .leftJoin(postTargets, eq(posts.id, postTargets.postId))
    .leftJoin(socialAccounts, eq(postTargets.socialAccountId, socialAccounts.id))
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt));

  // Group by post ID
  const groupedPosts = dbPosts.reduce((acc, curr) => {
    const pId = curr.post.id;
    if (!acc[pId]) {
      acc[pId] = {
        id: curr.post.id,
        content: curr.post.content,
        status: curr.post.status,
        scheduledAt: curr.post.scheduledAt,
        createdAt: curr.post.createdAt,
        mediaUrls: curr.post.mediaUrls,
        platforms: new Set<"linkedin" | "twitter">(),
      };
    }
    
    if (curr.account?.provider) {
      acc[pId].platforms.add(curr.account.provider);
    }
    
    return acc;
  }, {} as Record<string, Omit<FormattedPost, "platforms"> & { platforms: Set<"linkedin" | "twitter"> }>);

  // Convert map to array and sets to arrays
  const formattedPosts: FormattedPost[] = Object.values(groupedPosts).map(p => ({
    ...p,
    platforms: Array.from(p.platforms),
  })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Posts</h1>
          <p className="text-muted-foreground">Manage, schedule, and draft your social media posts.</p>
        </div>
        <Link href="/posts/new" passHref>
          <Button className="flex items-center gap-2 cursor-pointer">
            <Plus className="h-4 w-4" />
            <span>New Post</span>
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        <PostsList posts={formattedPosts} />
      </div>
    </div>
  )
}
