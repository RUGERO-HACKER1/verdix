// src/services/geminiClient.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const geminiKey = process.env.GEMINI_API_KEY;

// Mock model to prevent crash
const mockModel = {
  generateContent: async () => ({
    response: {
      text: () => JSON.stringify({
        feasible: true,
        estimated_water_need: 0,
        reason: "AI Mock Response (Key Missing)",
        recommendation: "Please configure GEMINI_API_KEY.",
        summary: "Mock Advice",
        actionItems: []
      })
    }
  })
};

let geminiModel: any = mockModel;

if (!geminiKey) {
  console.warn("⚠️ GEMINI_API_KEY is missing. AI features will be limited.");
} else {
  // Use default model or from .env
  const modelName = process.env.GEMINI_MODEL || "gemini-1.0-pro";
  const formattedModel = modelName.startsWith("models/")
    ? modelName
    : `models/${modelName}`;

  // Initialize Gemini
  const genAI = new GoogleGenerativeAI(geminiKey);
  geminiModel = genAI.getGenerativeModel({ model: formattedModel });
}

// Export model instance
export { geminiModel };

/**
 * Manually fetches available Gemini models.
 */
export async function listModels(): Promise<string[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch models: ${response.statusText}`);
  }

  // 👇 Fix: explicitly type as any
  const data: any = await response.json();
  return data.models.map((m: any) => m.name);
}
