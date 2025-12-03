import { GoogleGenAI, Type } from "@google/genai";
import { RoutineSuggestion } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize safely - if no key, we will handle errors in the calling function
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateRoutineSuggestions = async (goal: string): Promise<RoutineSuggestion[]> => {
  if (!ai) throw new Error("API Key not configured");

  const model = "gemini-2.5-flash";
  const prompt = `Suggest 5 daily habits or routines for someone who has the goal: "${goal}". 
  Provide specific, actionable routine items.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              timeOfDay: { type: Type.STRING, enum: ['morning', 'afternoon', 'evening', 'anytime'] },
              durationMinutes: { type: Type.NUMBER },
            },
            required: ['title', 'description', 'timeOfDay', 'durationMinutes'],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as RoutineSuggestion[];
    }
    return [];
  } catch (error) {
    console.error("Gemini suggestion error:", error);
    throw error;
  }
};

export const getMotivationalQuote = async (completedCount: number): Promise<string> => {
  if (!ai) return "Keep pushing forward! You're doing great.";

  const model = "gemini-2.5-flash";
  const prompt = `Write a short, punchy, inspiring one-sentence message for a user who has completed ${completedCount} habits today. 
  If the count is 0, encourage them to start. If it's high, celebrate them.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text?.trim() || "Every step counts!";
  } catch (error) {
    console.error("Gemini motivation error:", error);
    return "Great job focusing on your routines!";
  }
};
