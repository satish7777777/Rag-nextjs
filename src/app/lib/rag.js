import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
// In-memory registry of vector stores per document ID


const stores = new Map(); // docId -> MemoryVectorStore
function getEmbeddingModel() {
  // If using OpenAI-compatible endpoint, set OPENAI_BASE_URL in env
  return new OpenAIEmbeddings({ model: "text-embedding-3-small" });
}

export async function ingestPdfToStore(filePath, docId) {
  const loader = new PDFLoader(filePath, { splitPages: false });
  const docs = await loader.load();
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
  });
  const chunks = await splitter.splitDocuments(docs);
  const embeddings = getEmbeddingModel();
  const vectorStore = await MemoryVectorStore.fromDocuments(chunks, embeddings);
  4;
  stores.set(docId, vectorStore);
  return { chunks: chunks.length };
}
export async function answerFromStore({
  docId,
  question,
  k = 4,
  model = "gpt-4omini",
}) {
  const store = stores.get(docId);
  if (!store)
    return {
      answer: "Document not found. Please upload first.",
      citations: [],
    };
  const retriever = store.asRetriever(k);
  const relevant = await retriever.getRelevantDocuments(question);
  const context = relevant
    .map((d, i) => `Chunk ${i + 1}:\n${d.pageContent}`)
    .join("\n\n---\n\n");
  const system = [
    "You are a precise assistant.",
    "Answer ONLY using the provided CONTEXT.",
    "If the answer is not in the context, say: 'I don’t know based on the   provided document.'",
  ].join(" ");
  const user = `CONTEXT:\n${context}\n\nQUESTION: ${question}\n\nAnswer:`;
  const llm = new ChatOpenAI({ model, temperature: 0 });
  const res = await llm.invoke([
    { role: "system", content: system },
    { role: "user", content: user },
  ]);
  const answer =
    typeof res.content === "string"
      ? res.content
      : Array.isArray(res.content)
      ? res.content.map((c) => c.text || "").join("\n")
      : "";
  const citations = relevant.slice(0, 3).map((d) => ({
    snippet:
      d.pageContent.slice(0, 200) + (d.pageContent.length > 200 ? "..." : ""),
    source: d.metadata?.source || "uploaded PDF",
  }));
  return { answer, citations };
}
