"use client"

import React, { useState } from "react"
import { MessageSquare, Send, Clock, Image as ImageIcon, ChevronDown, ChevronUp, Copy, Check } from "lucide-react"
import { HugeiconsIcon } from "@hugeicons/react"
import { LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons"
import { format } from "date-fns"

export type FormattedPost = {
  id: string;
  content: string;
  status: string;
  scheduledAt: Date | null;
  createdAt: Date;
  platforms: ("linkedin" | "twitter")[];
  mediaUrls: string[] | null;
};

export function PostsList({ posts }: { posts: FormattedPost[] }) {
  // Queue = scheduled
  // Drafts = draft
  // Sent = published

  const queuePosts = posts.filter(p => p.status === "scheduled");
  const draftPosts = posts.filter(p => p.status === "draft");
  const sentPosts = posts.filter(p => p.status === "published" || p.status === "publishing");

function PostItem({ post }: { post: FormattedPost }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(post.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const isLong = post.content.length > 120;
  const displayContent = !isLong || isExpanded 
    ? post.content 
    : post.content.substring(0, 120) + "...";

  return (
    <div className="py-4 first:pt-0 last:pb-0 flex flex-col gap-3">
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
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {post.scheduledAt 
              ? format(new Date(post.scheduledAt), "MMM d, h:mm a")
              : format(new Date(post.createdAt), "MMM d, h:mm a")}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            post.status === "scheduled"
              ? "bg-green-500/10 text-green-600 dark:text-green-400"
              : post.status === "published"
              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
          }`}>
            {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
          </span>
        </div>
      </div>
      
      <div 
        className={`flex items-start justify-between gap-4 ${isLong ? "cursor-pointer group" : ""}`}
        onClick={() => isLong && setIsExpanded(!isExpanded)}
      >
        <p className="text-sm text-card-foreground leading-relaxed whitespace-pre-wrap flex-1">
          {displayContent}
        </p>
        {isLong && (
          <button className="text-muted-foreground group-hover:text-foreground shrink-0 pt-0.5">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>
      
      {post.mediaUrls && post.mediaUrls.length > 0 && (
         <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium bg-muted/50 w-fit px-2 py-1 rounded-md">
           <ImageIcon className="w-3 h-3" />
           Contains Media
         </div>
      )}
      
      <div className="flex gap-4 text-xs text-muted-foreground mt-1 items-center">
        <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> Comments off</span>
        <span className="flex items-center gap-1"><Send className="h-3.5 w-3.5" /> Direct Publishing</span>
        <div className="flex-1" />
        <button 
          onClick={handleCopy} 
          className="flex items-center gap-1 hover:text-foreground transition-colors py-1 px-2 -mr-2 rounded-md hover:bg-muted"
        >
          {isCopied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
          {isCopied ? <span className="text-green-500 font-medium">Copied</span> : <span>Copy</span>}
        </button>
      </div>
    </div>
  )
}

  const renderPostList = (postList: FormattedPost[]) => {
    if (postList.length === 0) {
      return (
        <div className="py-12 text-center text-muted-foreground">
          No posts found in this category.
        </div>
      );
    }

    return (
      <div className="divide-y">
        {postList.map((post) => (
          <PostItem key={post.id} post={post} />
        ))}
      </div>
    );
  };

  const [activeTab, setActiveTab] = useState<"queue" | "drafts" | "sent">("queue");

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-4 border-b pb-4 mb-4">
        <button 
          onClick={() => setActiveTab("queue")}
          className={`text-sm pb-4 -mb-[18px] transition-colors flex items-center gap-2 ${
            activeTab === "queue" 
              ? "font-semibold border-b-2 border-primary text-foreground" 
              : "font-medium text-muted-foreground hover:text-foreground border-b-2 border-transparent"
          }`}
        >
          Queue
        </button>
        <button 
          onClick={() => setActiveTab("drafts")}
          className={`text-sm pb-4 -mb-[18px] transition-colors flex items-center gap-2 ${
            activeTab === "drafts" 
              ? "font-semibold border-b-2 border-primary text-foreground" 
              : "font-medium text-muted-foreground hover:text-foreground border-b-2 border-transparent"
          }`}
        >
          Drafts
        </button>
        <button 
          onClick={() => setActiveTab("sent")}
          className={`text-sm pb-4 -mb-[18px] transition-colors flex items-center gap-2 ${
            activeTab === "sent" 
              ? "font-semibold border-b-2 border-primary text-foreground" 
              : "font-medium text-muted-foreground hover:text-foreground border-b-2 border-transparent"
          }`}
        >
          Sent
        </button>
      </div>

      <div className="mt-0">
        {activeTab === "queue" && renderPostList(queuePosts)}
        {activeTab === "drafts" && renderPostList(draftPosts)}
        {activeTab === "sent" && renderPostList(sentPosts)}
      </div>
    </div>
  )
}
