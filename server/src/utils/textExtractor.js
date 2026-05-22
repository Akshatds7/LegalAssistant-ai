import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';
import fs from 'fs';

export const extractTextFromFile = async (filePath, mimetype) => {
  try {
    let text = '';

    if (mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword'
    ) {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else if (mimetype.startsWith('image/')) {
      const result = await Tesseract.recognize(filePath, 'eng', {
        logger: (m) => console.log(m),
      });
      text = result.data.text;
    } else {
      throw new Error('Unsupported file type');
    }

    return text;
  } catch (error) {
    console.error('Error extracting text:', error);
    throw error;
  }
};
