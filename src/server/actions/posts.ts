"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { posts, postTargets } from "@/server/db/schema";
import { inngest } from "@/server/inngest";
import { z } from "zod";

const createPostSchema = z.object({
  content: z.string().min(1, "Content is required"),
  scheduledAt: z.date().optional().nullable(),
  targetAccountIds: z.array(z.string().uuid()).min(1, "Select at least one platform"),
  status: z.enum(["draft", "scheduled"]),
  mediaUrls: z.array(z.string().url()).optional(),
});

type CreatePostInput = z.infer<typeof createPostSchema>;

export async function createPost(input: CreatePostInput) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const validatedData = createPostSchema.parse(input);

    // Default to draft if scheduledAt is not provided but status is scheduled
    let finalStatus = validatedData.status;
    if (finalStatus === "scheduled" && !validatedData.scheduledAt) {
      finalStatus = "draft";
    }

    const result = await db.transaction(async (tx) => {
      const [newPost] = await tx
        .insert(posts)
        .values({
          userId,
          content: validatedData.content,
          status: finalStatus,
          scheduledAt: validatedData.scheduledAt,
          mediaUrls: validatedData.mediaUrls,
        })
        .returning();

      if (!newPost) throw new Error("Failed to create post");

      const targetsToInsert = validatedData.targetAccountIds.map((accountId) => ({
        postId: newPost.id,
        socialAccountId: accountId,
        status: "pending" as const,
      }));

      await tx.insert(postTargets).values(targetsToInsert);

      return newPost;
    });

    if (result.status === "scheduled" && result.scheduledAt) {
      // Fire Inngest event
      await inngest.send({
        name: "post/schedule",
        data: {
          postId: result.id,
        },
      });
    }

    return { success: true, data: result };
  } catch (error) {
    console.error("Error creating post:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0]?.message ?? "Validation failed" };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}
