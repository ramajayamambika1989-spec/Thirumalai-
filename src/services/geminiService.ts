import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Scene {
  sceneNumber: number;
  description: string;
  visualPrompt: string;
}

export async function analyzeScript(scriptText: string): Promise<Scene[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analyze the following script and break it down into a sequence of key visual scenes for a storyboard. For each scene, provide a detailed visual prompt for an image generator. Result must be in JSON.
    
    Script:
    ${scriptText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sceneNumber: { type: Type.NUMBER },
            description: { type: Type.STRING },
            visualPrompt: { type: Type.STRING },
          },
          required: ["sceneNumber", "description", "visualPrompt"],
        },
      },
    },
  });

  return JSON.parse(response.text);
}

export async function generateStoryboardImage(prompt: string, quality: "1K" | "2K" | "4K" = "1K"): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: {
      parts: [
        {
          text: `Professional cinematic storyboard illustration: ${prompt}. High detail, storyboard style, clean lines.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: quality,
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from Gemini");
}

export async function* chatWithAssistant(message: string, history: any[]) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are an expert scriptwriter and storyboard artist. Help the user refine their script ideas and plan their visual storytelling.",
    },
    history: history,
  });

  const responseStream = await chat.sendMessageStream({ message });
  for await (const chunk of responseStream) {
    yield chunk.text;
  }
}
