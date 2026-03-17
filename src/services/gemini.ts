import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CropAnalysis {
  cropName: string;
  healthStatus: string;
  confidenceScore: number;
  description: string;
  advantages: string[];
  disadvantages: string[];
  marketData: {
    currentPriceINR: string;
    currentPriceUSD: string;
    futurePricePredictionINR: string;
    futurePricePredictionUSD: string;
    marketTrend: "up" | "down" | "stable";
  };
  recommendations: {
    pesticides: string[];
    fertilizers: string[];
    immediateActions: string[];
  };
  cultivationGuide: {
    bestSeason: string;
    growthDuration: string;
    steps: string[];
  };
}

export async function analyzeCropImage(base64Image: string, mimeType: string): Promise<CropAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this crop image. Identify the crop, its health status (healthy or diseased), and provide a confidence score. 
  Also provide:
  1. Detailed recommendations for pesticides, fertilizers, and immediate actions.
  2. A cultivation guide including best season, growth duration, and steps.
  3. A list of advantages and disadvantages of growing this crop.
  4. Market data including current average price and future price prediction for the next season in BOTH Indian Rupees (INR) and US Dollars (USD).
  5. The general market trend (up, down, or stable).
  Return the response in JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: base64Image.split(",")[1] || base64Image,
              mimeType,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cropName: { type: Type.STRING },
          healthStatus: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER },
          description: { type: Type.STRING },
          advantages: { type: Type.ARRAY, items: { type: Type.STRING } },
          disadvantages: { type: Type.ARRAY, items: { type: Type.STRING } },
          marketData: {
            type: Type.OBJECT,
            properties: {
              currentPriceINR: { type: Type.STRING },
              currentPriceUSD: { type: Type.STRING },
              futurePricePredictionINR: { type: Type.STRING },
              futurePricePredictionUSD: { type: Type.STRING },
              marketTrend: { type: Type.STRING, enum: ["up", "down", "stable"] },
            },
            required: ["currentPriceINR", "currentPriceUSD", "futurePricePredictionINR", "futurePricePredictionUSD", "marketTrend"],
          },
          recommendations: {
            type: Type.OBJECT,
            properties: {
              pesticides: { type: Type.ARRAY, items: { type: Type.STRING } },
              fertilizers: { type: Type.ARRAY, items: { type: Type.STRING } },
              immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
          cultivationGuide: {
            type: Type.OBJECT,
            properties: {
              bestSeason: { type: Type.STRING },
              growthDuration: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
        required: ["cropName", "healthStatus", "confidenceScore", "description", "advantages", "disadvantages", "marketData", "recommendations", "cultivationGuide"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as CropAnalysis;
}
