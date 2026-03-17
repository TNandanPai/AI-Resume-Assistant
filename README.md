# AI Resume Assistant using Endee Vector Database

## 📌 Overview
This project is an AI-powered Resume Assistant that uses the Endee vector database to enable semantic search and Retrieval-Augmented Generation (RAG).

Users can upload their resume text and query their resume to receive intelligent responses. The assistant chunk parses the resume, embeds the data, stores it in Endee, and retrieves the most relevant context when a question is asked.

## 🚀 Features
- Semantic search using vector embeddings
- RAG-based question answering
- Fast retrieval using Endee
- Simple and clean UI (HTML/JS)
- Modular Node.js / Express backend

## 🏗️ System Design
1. Input resume text via the UI or `POST /api/upload`.
2. Backend splits text into manageable chunks.
3. Backend converts chunks into embeddings (using Google Gemini or a 768-dim mock).
4. Store chunks and embeddings in Endee vector DB.
5. User asks a question via UI or `POST /api/query`.
6. Retrieve relevant chunks from Endee using cosine similarity.
7. Generate response using an LLM (Google Gemini) with the retrieved context.

## 🧠 Use of Endee
Endee is used as the high-performance vector database to:
- Store embeddings (1536 dimensions vector).
- Store text payloads alongside vectors.
- Perform high-speed similarity search using cosine distance metric.
- Retrieve highly relevant context chunks to build the prompt for RAG.

## ⚙️ Setup Instructions

### 1. Prerequisites
- [Docker & Docker Compose](https://docs.docker.com/get-docker/) installed.
- Node.js (v18+ recommended) installed.

### 2. Clone and Install
```bash
git clone <your-forked-repo>
cd ai-resume-assistant
npm install
```

### 3. Start Endee Vector DB
Run Endee locally using docker-compose:
```bash
docker-compose up -d
```
(Endee will be accessible at http://localhost:8080)

### 4. Configure Environment
Rename `.env.example` to `.env` and configure your API keys.
```bash
cp .env.example .env
```
_Note: If you leave `GEMINI_API_KEY` empty, the application will run in "**Mock Mode**" (it will generate fake embeddings and fake LLM answers instead of crashing)._

### 5. Start the Application
```bash
npm start
# or npm run dev for nodemon
```

### 6. Use the App
Open your browser and navigate to:
**http://localhost:3000**

---

## 📌 Example API Queries

### 1. Upload Resume Data
```bash
curl -X POST http://localhost:3000/api/upload \
-H "Content-Type: application/json" \
-d '{"text": "Experienced software engineer with 5 years building scalable Node.js applications and integrating with Vector databases like Endee."}'
```

### 2. Ask a Question
```bash
curl -X POST http://localhost:3000/api/query \
-H "Content-Type: application/json" \
-d '{"query": "What are my technical skills?"}'
```

---

## 📂 Tech Stack
- **Backend:** Node.js, Express
- **Vector DB:** Endee Vector DB
- **LLM/Embeddings:** Google Gemini (or default mock implementation)
- **Frontend:** HTML, Vanilla JS, CSS
