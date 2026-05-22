import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import prisma from '../config/db.js';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Simple text splitter
const splitText = (text, chunkSize = 1000, chunkOverlap = 200) => {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize));
    i += chunkSize - chunkOverlap;
  }
  return chunks;
};

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] ** 2;
    normB += vecB[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export const processDocumentAndStoreEmbeddings = async (documentId, text) => {
  try {
    const chunks = splitText(text);

    // Generate embeddings using Gemini
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: chunks,
    });

    const embeddings = response.embeddings.map(e => e.values);

    return { chunks, embeddings };
  } catch (error) {
    console.error('Error processing document embeddings:', error);
    throw error;
  }
};

export const queryVectorDB = async (queryText, documentId, limit = 5) => {
  try {
    // Generate embedding for query
    const queryEmbeddingResponse = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: queryText,
    });
    const queryEmbedding = queryEmbeddingResponse.embeddings[0].values;

    // Fetch all chunks for this document from PostgreSQL
    const chunks = await prisma.documentChunk.findMany({
      where: { documentId },
    });

    if (chunks.length === 0) {
      return { documents: [[]] };
    }

    // Compute similarities
    const scoredChunks = chunks.map(chunk => ({
      content: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }));

    // Sort by descending score and take top limit
    scoredChunks.sort((a, b) => b.score - a.score);
    const topChunks = scoredChunks.slice(0, limit).map(c => c.content);

    // Return in a format similar to ChromaDB for compatibility with chatRoutes
    return {
      documents: [topChunks]
    };
  } catch (error) {
    console.error('Error querying Vector DB:', error);
    throw error;
  }
};
