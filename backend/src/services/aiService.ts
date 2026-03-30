import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env.config';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export const generateExpenseDetails = async (title: string, amount: number, note?: string) => {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1, // more deterministic
      },
    });

    const prompt = `
      You are an AI expense classifier. Analyze the following expense:
      Title: ${title}
      Amount: ${amount}
      ${note ? `User Note: ${note}` : ''}

      Return a JSON object strictly matching this format:
      {
        "category": "String (e.g., Food, Transport, Utilities, Entertainment, Health, Education, Other)",
        "tags": ["String", "String"],
        "note": "String (A brief explanation of why this expense was classified this way)"
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const parsedData = JSON.parse(responseText);

    let extractedTags: string[] = [];
    if (Array.isArray(parsedData.tags)) {
      extractedTags = parsedData.tags;
    } else if (typeof parsedData.tags === 'string') {
      extractedTags = parsedData.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    }
    
    return {
      category: parsedData.category || 'Other',
      tags: extractedTags,
      note: parsedData.note || 'Classified by AI',
    };
  } catch (error) {
    console.error('AI Generation error:', error);
    // Fallback if AI fails
    return {
      category: 'Other',
      tags: [],
      note: 'Classification fallback due to AI timeout or error.',
    };
  }
};
