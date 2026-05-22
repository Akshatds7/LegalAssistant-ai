import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: ['hello', 'world'],
    });
    console.log(response.embeddings.map(e => e.values.slice(0, 3)));
  } catch (e) {
    console.error(e);
  }
}
test();
