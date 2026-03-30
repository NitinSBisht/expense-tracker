import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-pro',
      generationConfig: {
        temperature: 0.1,
      },
    });

    const prompt = `
      You are an AI expense classifier. Analyze the following expense:
      Title: phone
      Amount: 15.00

      Return a JSON object strictly matching this format:
      {
        "category": "String (e.g., Food, Transport, Utilities, Entertainment, Health, Education, Other)",
        "tags": ["String", "String"],
        "note": "String"
      }
    `;

    console.log("Calling model...");
    const result = await model.generateContent(prompt);
    console.log("Success! Output:");
    console.log(result.response.text());
  } catch (err: any) {
    console.error("AI Generation Failed:");
    console.error(err);
    if (err.response) console.error("Response details:", err.response);
  }
}

test();
