# AI Legal Assistant for India

A complete production-ready web application that acts as an AI Legal Assistant. It allows users to upload legal documents (FIRs, etc.), extract text, perform RAG (Retrieval-Augmented Generation) using OpenAI, and provide legal explanations tailored to the Indian context (IPC/CrPC).

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Web Speech API (Voice features)
- **Backend:** Node.js, Express, Prisma (PostgreSQL), Multer
- **AI/RAG:** OpenAI GPT-4o-mini, ChromaDB

## Prerequisites
- Node.js v18+
- PostgreSQL database
- OpenAI API Key
- ChromaDB running locally (or via Docker)

## Setup Instructions

### 1. Database & ChromaDB Setup
Ensure you have a PostgreSQL instance running.
Run ChromaDB locally. You can use Docker:
```bash
docker run -p 8000:8000 chromadb/chroma
```

### 2. Backend Setup
1. Navigate to `/server`:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Setup Environment Variables:
   Update `.env` with your `DATABASE_URL`, `OPENAI_API_KEY`, and `JWT_SECRET`.
4. Initialize the Database:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
5. Start the server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to `/client`:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## Usage
1. Register for an account.
2. Upload a legal document (PDF, DOCX, Image).
3. Open the document to chat with the AI about its contents.
4. Use the Microphone icon to speak your questions, and the Volume icon to hear the AI's response.
# LegalAssistant-ai
