// lib/rag.js
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";

function getEmbeddingModel() {
  return new OpenAIEmbeddings({ model: "text-embedding-3-small" });
}

/**
 * Ingest PDF into Qdrant collection
 */
export async function ingestPdfToStore(filePath, docId) {
  const loader = new PDFLoader(filePath, { splitPages: false });
  const docs = await loader.load();

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
  });

  const chunks = await splitter.splitDocuments(docs);
  const embeddings = getEmbeddingModel();

  // Create a Qdrant collection named with the docId
  const vectorStore = await QdrantVectorStore.fromDocuments(chunks, embeddings, {
    url: "http://localhost:6333", // Qdrant docker endpoint
    collectionName: `doc_${docId}`,
  });

  return { chunks: chunks.length };
}

/**
 * Query Qdrant collection
 */
export async function answerFromStore({
  docId,
  question,
  k = 4,
  model = "gpt-4o-mini", // fixed typo from gpt-4omini
}) {
  const embeddings = getEmbeddingModel();

  // Load existing collection by docId
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: "http://localhost:6333",
      collectionName: `doc_${docId}`,
    }
  );

  const retriever = vectorStore.asRetriever(k);
  const relevant = await retriever.getRelevantDocuments(question);

  if (!relevant || relevant.length === 0) {
    return {
      answer: "I don’t know based on the provided document.",
      citations: [],
    };
  }

  const context = relevant
    .map((d, i) => `Chunk ${i + 1}:\n${d.pageContent}`)
    .join("\n\n---\n\n");

  const system = [
    "You are a precise assistant.",
    "Answer ONLY using the provided CONTEXT.",
    "If the answer is not in the context, say: 'I don’t know based on the provided document.'",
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
