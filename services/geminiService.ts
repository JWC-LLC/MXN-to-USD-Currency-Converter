
import { GoogleGenAI, Type } from "@google/genai";
import { ConversionResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getConversion(amount: number): Promise<ConversionResponse> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Convert ${amount} Mexican Pesos (MXN) to US Dollars (USD). Provide the current exchange rate and the final converted amount.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rate: {
              type: Type.NUMBER,
              description: "The current exchange rate from 1 MXN to 1 USD.",
            },
            convertedAmount: {
              type: Type.NUMBER,
              description: "The final converted amount in USD.",
            },
          },
          required: ["rate", "convertedAmount"],
        },
      },
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText) as ConversionResponse;
    return data;
  } catch (error) {
    console.error("Error fetching conversion from Gemini API:", error);
    throw new Error("Failed to get currency conversion. Please try again.");
  }
}
