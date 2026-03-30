import * as dotenv from 'dotenv';
dotenv.config();

async function listModels() {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await res.json();
    // Safely extract just the names directly
    console.log(data.models?.map((m: any) => m.name).join('\\n'));
  } catch (err) {
    console.error(err);
  }
}

listModels();
