import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { ingestPdfToStore } from "src/app/lib/rag";
export const runtime = "nodejs";
export async function POST(req) {
  const formData = await req.formData();
  const file = formData.get("file");
  if (!file)
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (file.type !== "application/pdf") {
    return NextResponse.json(
      { error: "Only PDF files are allowed" },
      { status: 400 }
    );
  }
  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: "Max 12MB PDF" }, { status: 400 });
  }
  const docId = crypto.randomBytes(8).toString("hex");
  const uploadsDir = path.join(process.cwd(), "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  const filePath = path.join(uploadsDir, `${docId}.pdf`);
  console.log("FILEEEEEE",filePath);
  console.log("DOCIDDDDD",docId);
  
  await fs.writeFile(filePath, Buffer.from(arrayBuffer));
  await ingestPdfToStore(filePath, docId);
  return NextResponse.json({ ok: true, docId });
}
