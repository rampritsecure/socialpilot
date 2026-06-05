/**
 * Publishes a tweet to Twitter.
 * @param token The Twitter user access token.
 * @param content The text content of the tweet.
 * @returns The created tweet data or throws an error.
 */
export async function publishToTwitter(token: string, content: string) {
  const response = await fetch("https://api.twitter.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: content,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twitter publish failed: ${errorText}`);
  }

  return response.json() as Promise<unknown>;
}
