"use server";

import OpenAI from "openai";
import { env } from "@/env";

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

interface GeneratePostParams {
  topic: string;
  tone?: string;
  platform: "linkedin" | "twitter" | "both";
}

export async function generatePostContent({
  topic,
  tone = "professional",
  platform,
}: GeneratePostParams) {
  let platformInstructions = "";
  if (platform === "twitter") {
    platformInstructions = "The post must be under 280 characters, optimized for Twitter. Use hashtags appropriately.";
  } else if (platform === "linkedin") {
    platformInstructions = "The post should be engaging and professional, optimized for LinkedIn. Max 3000 characters. Use formatting and line breaks appropriately.";
  } else {
    platformInstructions = "The post should be versatile for both Twitter (under 280 characters) and LinkedIn. Keep it engaging, professional, and concise.";
  }

  const prompt = `Write a social media post about the following topic:
Topic: "${topic}"

Tone: ${tone}

Platform Guidelines:
${platformInstructions}

Please return ONLY the content of the post, without any introductory text or quotation marks.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const text = response.choices[0]?.message?.content || "";
    return { success: true, data: text.trim() };
  } catch (error) {
    console.error("Error generating post content with OpenAI:", error);
    return { success: false, error: "Failed to generate content" };
  }
}

export async function generatePostImage(topic: string) {
  try {
    const prompt = `A professional, minimalist flat design vector illustration about: ${topic}. No text. Clean solid background.`;

    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      n: 1,
      size: "1024x1024",
    });

    console.log("DALL-E API Response:", JSON.stringify(response, null, 2));

    const imageUrl = response.data?.[0]?.url;
    if (!imageUrl) {
      throw new Error("No image URL returned from OpenAI");
    }

    return { success: true, data: imageUrl };
  } catch (error) {
    console.error("Error generating post image with OpenAI:", error);
    return { success: false, error: "Failed to generate image" };
  }
}
