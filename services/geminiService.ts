
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Function to convert base64 to a Part object for Gemini
const fileToGenerativePart = (base64: string) => {
    const data = base64.split(',')[1];
    const mimeType = base64.split(';')[0].split(':')[1];
    return {
      inlineData: {
        data,
        mimeType,
      },
    };
  };

export const generateMockup = async (
  base64Image: string,
  category: string,
  promptText: string
): Promise<string> => {
    const model = 'gemini-2.5-flash-image';
    const imagePart = fileToGenerativePart(base64Image);

    const fullPrompt = `Crie um mockup fotorealista de alta qualidade. A imagem do usuário fornecida deve ser aplicada em um mockup de "${category}". O estilo desejado é: "${promptText || 'limpo, moderno e profissional'}".`;

    const response = await ai.models.generateContent({
        model: model,
        contents: {
            parts: [
                { text: fullPrompt },
                imagePart
            ],
        },
        config: {
            imageConfig: {
                aspectRatio: "1:1"
            }
        }
    });

    if (
        response.candidates &&
        response.candidates.length > 0 &&
        response.candidates[0].content &&
        response.candidates[0].content.parts
    ) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64Data = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64Data}`;
            }
        }
    }
    
    throw new Error('Não foi possível gerar a imagem a partir da resposta da API.');
};
