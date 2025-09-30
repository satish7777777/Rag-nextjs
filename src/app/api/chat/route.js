// import { NextResponse } from "next/server";
// import { OpenAIEmbeddings } from "@langchain/openai";
// import { QdrantVectorStore } from "@langchain/qdrant";
// import OpenAI from "openai";

// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// export async function POST(req) {
//   try {
//     const { query } = await req.json();

//     if (!query) {
//       return NextResponse.json({ error: "No query provided" }, { status: 400 });
//     }

//     const embeddings = new OpenAIEmbeddings({
//       model: "text-embedding-3-large",
//        apiKey: process.env.OPENAI_API_KEY,
//     });

//     const vectorStore = await QdrantVectorStore.fromExistingCollection(
//       embeddings,
//       {
//         url: "http://localhost:6333",
//         collectionName: "nodepdf-collection",
//       }
//     );

//     const retriever = vectorStore.asRetriever({ k: 3 });
//     const relevantChunk = await retriever.invoke(query);

//     const SYSTEM_PROMPT = `You are an AI assistant who helps in resolving user's queries based on the PDF context and page number. Only answer using available context.
//     Context: ${JSON.stringify(relevantChunk)}`;

//     const response = await client.chat.completions.create({
//       model: "gpt-4.1",
//       messages: [
//         { role: "system", content: SYSTEM_PROMPT },
//         { role: "user", content: query },
//       ],
//     });

//     return NextResponse.json({
//       answer: response.choices[0].message.content,
//     });
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import { answerFromStore } from "src/app/lib/rag";
export const runtime = "nodejs";
6
export async function POST(req) {
const { docId, question } = await req.json();
if (!docId || !question) {
return NextResponse.json({ error: "docId and question are required" }, {
status: 400 });
}
const result = await answerFromStore({ docId, question });
return NextResponse.json(result);
}
