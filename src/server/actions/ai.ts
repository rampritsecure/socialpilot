"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "@/env";

const genAI = new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);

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
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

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
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return { success: true, data: text.trim() };
  } catch (error) {
    console.error("Error generating post content:", error);
    return { success: false, error: "Failed to generate content" };
  }
}
