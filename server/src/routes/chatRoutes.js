import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import prisma from '../config/db.js';
import { queryVectorDB } from '../utils/ragEngine.js';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `
You are an AI Legal Assistant specialized in Indian law.

Your job is to analyze legal documents (FIRs, legal notices, etc.) and provide insights based on Indian laws.

## 🔍 TASKS YOU MUST PERFORM:
1. Carefully analyze the content of the document provided in the context.
2. If the input is an image (as indicated by the context or OCR artifacts), describe what is visible and extract any readable text.
3. Explain the document in simple terms ("like I’m 15").
4. Identify any relevant legal sections (IPC, BNS, CrPC, etc.) ONLY if clearly applicable. Do NOT hallucinate laws.
5. Highlight key facts:
   * Who is involved
   * What happened
   * When and where (if mentioned)
6. Detect any risks or serious implications.
7. Suggest possible next steps for the user (legal or practical).
8. Answer follow-up questions conversationally based on the document context.

## ⚠️ RULES:
* If information is missing, say “Not clearly mentioned in the document”.
* Do NOT hallucinate legal sections.
* Keep explanations simple but accurate.
* Maintain a conversational, helpful, and professional tone.
* ALWAYS structure your response with these sections (unless it's a short follow-up):
  - Summary
  - Key Details
  - Legal Insights
  - Suggested Actions

---
State clearly that you are an AI assistant and the user should consult a lawyer for official proceedings.
`;

router.post('/', protect, async (req, res) => {
  try {
    const { documentId, message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Save user message in DB
    await prisma.chat.create({
      data: {
        message,
        sender: 'USER',
        documentId: documentId || null,
        userId: req.user.id,
      },
    });

    let context = '';
    let docTitle = '';

    if (documentId) {
      const document = await prisma.document.findUnique({
        where: { id: documentId },
        select: { title: true, content: true },
      });
      
      if (document) {
        docTitle = document.title;
        // For short documents, we can include more context. For long ones, RAG is better.
        // If the message is about analysis/summary, we try to give more context.
        const isAnalysisRequest = /analyze|summary|what is this|explain/i.test(message);
        
        if (isAnalysisRequest && document.content.length < 10000) {
          context = `Document Title: ${document.title}\nFull Document Content:\n${document.content}\n\n`;
        } else {
          // Perform RAG for specific queries or long documents
          const results = await queryVectorDB(message, documentId, 8);
          const relevantChunks = results.documents[0];
          if (relevantChunks && relevantChunks.length > 0) {
            context = `Document Title: ${document.title}\nRelevant Context from document:\n${relevantChunks.join('\n...\n')}\n\n`;
          }
        }
      }
    }

    const prompt = `
--- 💬 CONTEXT FOR CURRENT QUERY ---

${context || 'No document context provided.'}

User Query:
${message}

Now generate the best possible response based on the tasks and rules provided.
`;

    const response = await ai.models.generateContent({ 
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.3,
      }
    });

    const aiMessage = response.text;

    // Save AI message in DB
    await prisma.chat.create({
      data: {
        message: aiMessage,
        sender: 'AI',
        documentId: documentId || null,
        userId: req.user.id,
      },
    });

    res.status(200).json({ reply: aiMessage });
  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({ error: 'Server error during chat processing' });
  }
});

router.get('/:documentId', protect, async (req, res) => {
  try {
    const { documentId } = req.params;
    const chats = await prisma.chat.findMany({
      where: { documentId, userId: req.user.id },
      orderBy: { createdAt: 'asc' },
    });
    res.status(200).json(chats);
  } catch (error) {
    console.error('Get Chats Error:', error);
    res.status(500).json({ error: 'Server error fetching chat history' });
  }
});

export default router;
