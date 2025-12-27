
import { GoogleGenAI, Type } from "@google/genai";

const CHART_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedPair: { type: Type.STRING, description: "The trading pair or index identified (e.g., EURUSD, NAS100)" },
    detectedTimeframe: { type: Type.STRING, description: "The timeframe identified (e.g., 15, 60, 240, D)" },
    type: { type: Type.STRING, enum: ["BUY", "SELL"], description: "Signal direction" },
    entry: { type: Type.NUMBER, description: "Suggested entry price" },
    tp1: { type: Type.NUMBER, description: "Take Profit level 1" },
    tp2: { type: Type.NUMBER, description: "Take Profit level 2" },
    tp3: { type: Type.NUMBER, description: "Take Profit level 3" },
    sl: { type: Type.NUMBER, description: "Stop Loss level" },
    lotSize: { type: Type.STRING, description: "Calculated lot size based on provided balance and risk" },
    strategy: { type: Type.STRING, description: "Name of the strategy detected (e.g., Smart Money Concepts, Breakout, RSI Divergence)" },
    rationale: { type: Type.STRING, description: "Detailed explanation of why this signal was generated based on technical analysis" }
  },
  required: ["detectedPair", "detectedTimeframe", "type", "entry", "tp1", "tp2", "tp3", "sl", "lotSize", "strategy", "rationale"]
};

export const analyzeChart = async (imageBase64: string, balance: number, risk: number) => {
  try {
    // Instantiating with named parameter as required by the SDK
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const prompt = `You are a professional institutional trader. Analyze the provided chart screenshot:
    1. Identify the asset/pair and the current timeframe.
    2. Suggest a high-probability trade (BUY or SELL).
    3. Provide precise Entry, SL, and 3 TP levels.
    4. Calculate a recommended lot size for a $${balance} account risking ${risk}% per trade.
    5. State the specific trading strategy used and a clear rationale.
    
    Return the analysis strictly in JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: CHART_ANALYSIS_SCHEMA
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Neural Analysis Failed:", error);
    throw error;
  }
};

export const fetchMarketNews = async () => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Analyze recent market movements. Find the 5 most critical economic news updates and price predictions for Forex, Crypto, and Indices from today. Use Google Search.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              time: { type: Type.STRING }
            },
            required: ["title", "summary", "time"]
          }
        }
      }
    });

    const articles = JSON.parse(response.text || '[]');
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return articles.map((art: any, i: number) => ({
      ...art,
      url: chunks[i]?.web?.uri || "https://tradingview.com/news"
    }));
  } catch (error) {
    console.error("Market Intel Error:", error);
    return [];
  }
};
