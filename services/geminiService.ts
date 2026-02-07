
import { GoogleGenAI, Type } from "@google/genai";
import { Suggestion, AnalysisResult } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeImageForCaptions = async (base64Image: string): Promise<Suggestion[]> => {
  const ai = getAI();
  const prompt = "Analyze this image and suggest 5 funny, viral meme captions. For each suggestion, provide a 'top' text and an optional 'bottom' text. Return as a JSON array.";

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            top: { type: Type.STRING },
            bottom: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["top"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const deepAnalyzeImage = async (base64Image: string): Promise<AnalysisResult> => {
  const ai = getAI();
  const prompt = "Provide a deep analysis of this image. What's happening? What is the mood? What would be a good humor angle for a meme?";

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          mood: { type: Type.STRING },
          humorAngle: { type: Type.STRING }
        },
        required: ["description", "mood", "humorAngle"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const editImageWithAI = async (base64Image: string, prompt: string): Promise<string | null> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
        { text: `Edit this image based on the following instruction: ${prompt}. Return only the edited image.` }
      ]
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
