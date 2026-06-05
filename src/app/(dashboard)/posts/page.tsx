import React from "react"
import { Plus, MessageSquare, Send } from "lucide-react"
import { HugeiconsIcon } from "@hugeicons/react"
import { LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"

import Link from "next/link"

export default function PostsPage() {
  const posts = [
    {
      id: 1,
      content: "🚀 Excited to announce our new product updates! Read the full article on our website.",
      platforms: ["linkedin", "twitter"],
      scheduledFor: "Today at 5:00 PM",
      status: "Scheduled",
    },
    {
      id: 2,
      content: "How do you manage your team workflow? Share your tips in the comments below! 👇",
      platforms: ["linkedin"],
      scheduledFor: "Tomorrow at 9:00 AM",
      status: "Scheduled",
    },
    {
      id: 3,
      content: "A quick throwback to our hackathon event last month. Truly incredible team energy!",
      platforms: ["twitter"],
      scheduledFor: "Jun 10, 11:30 AM",
      status: "Draft",
    },
  ]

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
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-4 border-b pb-4 mb-4">
            <button className="text-sm font-semibold border-b-2 border-primary pb-4 -mb-[18px]">Queue</button>
            <button className="text-sm font-medium text-muted-foreground hover:text-foreground pb-4 -mb-[18px] transition-colors">Drafts</button>
            <button className="text-sm font-medium text-muted-foreground hover:text-foreground pb-4 -mb-[18px] transition-colors">Sent</button>
          </div>

          <div className="divide-y">
            {posts.map((post) => (
              <div key={post.id} className="py-4 first:pt-0 last:pb-0 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {post.platforms.includes("linkedin") && (
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-[#0077b5]/10 text-[#0077b5]">
                        <HugeiconsIcon icon={LinkedinIcon} strokeWidth={2.5} className="size-3.5" />
                      </div>
                    )}
                    {post.platforms.includes("twitter") && (
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-black/10 text-black dark:text-white dark:bg-white/10">
                        <HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2.5} className="size-3.5" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{post.scheduledFor}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${post.status === "Scheduled"
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}>
                      {post.status}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-card-foreground leading-relaxed">{post.content}</p>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> Comments off</span>
                  <span className="flex items-center gap-1"><Send className="h-3.5 w-3.5" /> Direct Publishing</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
