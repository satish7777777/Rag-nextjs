// import { NextResponse } from "next/server";
// // import { PDFLoader } from "@langchain/community/document_loaders/pdf";  // ✅ fixed
// import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
// import { OpenAIEmbeddings } from "@langchain/openai";
// import { QdrantVectorStore } from "@langchain/qdrant";
// import fs from "fs/promises";
// import path from "path";

// export async function POST(req) {
//   try {
//     const formData = await req.formData();
//     const file = formData.get("file");

//     if (!file) {
//       return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
//     }

//     // Save file temporarily
//     const buffer = Buffer.from(await file.arrayBuffer());
//     const filePath = path.join(process.cwd(), "uploads", file.name);
//     await fs.mkdir(path.dirname(filePath), { recursive: true });
//     await fs.writeFile(filePath, buffer);

//     // Load PDF
//     const loader = new PDFLoader(filePath);
//     const docs = await loader.load();

//     // Create embeddings
//     const embeddings = new OpenAIEmbeddings({
//       model: "text-embedding-3-large",
//     });

//     // Store in Qdrant
//     await QdrantVectorStore.fromDocuments(docs, embeddings, {
//       url: "http://localhost:6333",
//       collectionName: "nodepdf-collection",
//     });

//     return NextResponse.json({ success: true, message: "PDF Indexed!" });
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }

// import { NextResponse } from "next/server";
// // Import the WebPDFLoader for remote URLs
// import { WebPDFLoader } from "@langchain/community/document_loaders/web/pdf";
// import { OpenAIEmbeddings } from "@langchain/openai";
// import { QdrantVectorStore } from "@langchain/qdrant";
// import { v2 as cloudinary } from 'cloudinary'; // Import Cloudinary

// // Configure Cloudinary
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Since we are using fetch and FormData, we will stick to 'nodejs' runtime
// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function POST(req) {
//   try {
//     const formData = await req.formData();
//     const file = formData.get("file");

//     if (!file) {
//       return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
//     }

//     // Convert the File object to a Buffer, then to a Base64 string
//     const buffer = Buffer.from(await file.arrayBuffer());
//     const base64File = buffer.toString('base64');
//     const fileUri = `data:${file.type};base64,${base64File}`;
    
//     // 1. Upload to Cloudinary
//     const uploadResult = await cloudinary.uploader.upload(fileUri, {
//       resource_type: "auto", // Automatically detect resource type (good for PDF)
//       folder: "rag_pdfs", // Optional folder
//       public_id: file.name.split('.')[0], // Use filename as public_id (optional)
//     });
    
//     const pdfUrl = uploadResult.secure_url;
    
//     // 2. Fetch the PDF Blob from the Cloudinary URL
//     const response = await fetch(pdfUrl);
//     const pdfBlob = await response.blob();
    
//     // 3. Load PDF from the Blob using WebPDFLoader
//     const loader = new WebPDFLoader(pdfBlob);
//     const docs = await loader.load();

//     const embeddings = new OpenAIEmbeddings({
//       model: "text-embedding-3-large",
//       apiKey: process.env.OPENAI_API_KEY,
//     });

//     await QdrantVectorStore.fromDocuments(docs, embeddings, {
//       url: "http://localhost:6333",
//       collectionName: "nodepdf-collection",
//     });

//     // Optional: Log the PDF URL for debugging/tracking
//     console.log("PDF uploaded to:", pdfUrl);
    
//     return NextResponse.json({ success: true, message: "PDF Indexed!", url: pdfUrl });
//   } catch (err) {
//     console.error("Upload error:", err);
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }



import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { ingestPdfToStore } from "src/app/lib/rag";
export const runtime = "nodejs";
export async function POST(req) {
const formData = await req.formData();
const file = formData.get("file");
if (!file) return NextResponse.json({ error: "No file uploaded" }, { status:
400 });
if (file.type !== "application/pdf") {
return NextResponse.json({ error: "Only PDF files are allowed" }, { status:
400 });
}
if (file.size > 12 * 1024 * 1024) {
return NextResponse.json({ error: "Max 12MB PDF" }, { status: 400 });
}
const docId = crypto.randomBytes(8).toString("hex");
const uploadsDir = path.join(process.cwd(), "uploads");
await fs.mkdir(uploadsDir, { recursive: true });
const arrayBuffer = await file.arrayBuffer();
const filePath = path.join(uploadsDir, `${docId}.pdf`);
await fs.writeFile(filePath, Buffer.from(arrayBuffer));
await ingestPdfToStore(filePath, docId);
return NextResponse.json({ ok: true, docId });
}
