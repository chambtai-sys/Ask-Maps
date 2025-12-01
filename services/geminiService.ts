import { GoogleGenAI, Content } from "@google/genai";
import { Message, LocationData, GroundingChunk } from "../types";

// We use gemini-2.5-flash as it is optimized for grounding tools (Maps & Search)
// and mandated by the feature requirements.
const MODEL_NAME = "gemini-2.5-flash";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (
  history: Message[],
  currentMessage: string,
  location: LocationData | null
): Promise<{ text: string; groundingChunks?: GroundingChunk[] }> => {
  
  // Format history for the API
  const contents: Content[] = history
    .filter(msg => !msg.isLoading)
    .map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

  // Add the current message
  contents.push({
    role: 'user',
    parts: [{ text: currentMessage }],
  });

  const tools: any[] = [
    { googleSearch: {} },
    { googleMaps: {} }
  ];

  const config: any = {
    tools: tools,
    systemInstruction: `You are Ask Maps, a helpful, location-aware assistant. 
    You have access to Google Maps and Google Search.
    ALWAYS use Google Maps to find real-time places, ratings, and locations when the user asks about places nearby or in a specific area.
    Use Google Search for general knowledge, news, or events.
    If the user asks for recommendations, provide specific places found via the Maps tool.
    Keep responses concise and helpful. 
    Format your response in Markdown.`,
  };

  // If we have location data, pass it to the tool config for better relevance
  if (location) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
      },
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: config,
    });

    const text = response.text || "I couldn't find any information on that.";
    const candidates = response.candidates;
    let groundingChunks: GroundingChunk[] = [];

    // Extract grounding chunks if available
    if (candidates && candidates[0]?.groundingMetadata?.groundingChunks) {
      groundingChunks = candidates[0].groundingMetadata.groundingChunks;
    }

    return { text, groundingChunks };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
