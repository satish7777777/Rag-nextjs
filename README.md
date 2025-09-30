 # RAG Chatbot (Next.js + Node.js + LangChain)
 A tiny RAG demo where users upload a PDF and ask questions. Answers are grounded 
strictly in the PDF using LangChain retriever + LLM.
 ## Quickstart
 1. Node 18+
 2. `cp .env.example .env.local` → set `OPENAI_API_KEY`
 3. `npm i`
 4. `npm run dev`
 10
5. Open http://localhost:3000
 ## Architecture- **Upload**: `/api/upload` saves PDF to `uploads/` and ingests chunks into an 
**in-memory** vector store keyed by a random `docId`.- **Chat**: `/api/chat` retrieves top-k chunks, builds a grounded prompt, and 
calls the LLM. Returns answer + short citations.
 ## Tech- Next.js (App Router), React 18- LangChain JS, `@langchain/openai`- PDF parsing: `@langchain/community` + `pdf-parse`- Vector store: `MemoryVectorStore` (swap for Pinecone/Chroma/pgvector later)
 ## Notes- This is a coding-test-grade implementation. For production: add auth, rate 
limiting, persistent vector DB, streaming, and tests.