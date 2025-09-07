
import { GoogleGenAI, Modality } from "@google/genai";

// Utility function to convert data URL to base64
const dataUrlToBase64 = (dataUrl: string): { mimeType: string; data: string } => {
  const parts = dataUrl.split(',');
  const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const data = parts[1];
  return { mimeType, data };
};

export const generateEthnicVariation = async (
  originalImageDataUrl: string,
  ethnicity: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const { mimeType, data: base64ImageData } = dataUrlToBase64(originalImageDataUrl);

  const prompt = `Take the person in this photo and realistically reimagine them as if they were of ${ethnicity} ethnicity. Maintain their core facial structure and expression, but adapt their features, skin tone, and hair to be characteristic of that ancestry. The result should be a high-quality, photorealistic portrait. Do not add any text or labels to the image.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    // Find the image part in the response
    const imagePart = response.candidates?.[0]?.content?.parts?.find(
      part => part.inlineData
    );

    if (imagePart?.inlineData) {
      const base64ImageBytes = imagePart.inlineData.data;
      const imageMimeType = imagePart.inlineData.mimeType;
      return `data:${imageMimeType};base64,${base64ImageBytes}`;
    } else {
      // Sometimes the model might respond with text explaining why it can't generate an image
      const textPart = response.candidates?.[0]?.content?.parts?.find(
        part => part.text
      )?.text;
      throw new Error(textPart || "Image generation failed: No image data received from the API.");
    }
  } catch (error) {
    console.error("Gemini API call failed:", error);
    // Re-throw a more user-friendly error
    if (error instanceof Error) {
        throw new Error(`API Error: ${error.message}`);
    }
    throw new Error("An unknown error occurred during image generation.");
  }
};
