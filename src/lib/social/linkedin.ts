/**
 * Publishes a text post to LinkedIn.
 * @param token The LinkedIn access token.
 * @param author The LinkedIn author ID (URN, e.g., "urn:li:person:123456").
 * @param content The text content of the post.
 * @returns The created post data or throws an error.
 */
export async function publishToLinkedIn(token: string, authorId: string, content: string) {
  const authorUrn = `urn:li:person:${authorId}`;
  
  const response = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author: authorUrn,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: {
            text: content,
          },
          shareMediaCategory: "NONE",
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LinkedIn publish failed: ${errorText}`);
  }

  return response.json() as Promise<unknown>;
}
