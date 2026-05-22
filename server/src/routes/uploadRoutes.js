import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { extractTextFromFile } from '../utils/textExtractor.js';
import { processDocumentAndStoreEmbeddings } from '../utils/ragEngine.js';
import prisma from '../config/db.js';
import { protect } from '../middleware/authMiddleware.js';

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });
const router = express.Router();

router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { path: filePath, mimetype, originalname } = req.file;

    // 1. Extract text from the document
    const extractedText = await extractTextFromFile(filePath, mimetype);

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ error: 'Could not extract text from the document' });
    }

    // 2. Save document record in PostgreSQL
    const document = await prisma.document.create({
      data: {
        title: originalname,
        content: extractedText,
        userId: req.user.id,
      },
    });

    // 3. Process text into chunks and compute embeddings
    const { chunks, embeddings } = await processDocumentAndStoreEmbeddings(document.id, extractedText);

    // 4. Save chunk references and their embeddings in PostgreSQL
    const chunkData = chunks.map((chunk, index) => ({
      documentId: document.id,
      chunkIndex: index,
      content: chunk,
      embedding: embeddings[index],
    }));
    await prisma.documentChunk.createMany({ data: chunkData });


    // Cleanup local file
    fs.unlinkSync(filePath);

    res.status(201).json({
      message: 'Document uploaded and processed successfully',
      document: {
        id: document.id,
        title: document.title,
      },
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Server error during file upload and processing' });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const documents = await prisma.document.findMany({
      where: { userId: req.user.id },
      select: { id: true, title: true, createdAt: true },
    });
    res.status(200).json(documents);
  } catch (error) {
    console.error('Get Documents Error:', error);
    res.status(500).json({ error: 'Server error fetching documents' });
  }
});

export default router;
