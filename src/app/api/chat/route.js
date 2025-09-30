import { NextResponse } from "next/server";
import { answerFromStore } from "src/app/lib/rag";
export const runtime = "nodejs";
6;
export async function POST(req) {
  const { docId, question } = await req.json();
  if (!docId || !question) {
    return NextResponse.json(
      { error: "docId and question are required" },
      {
        status: 400,
      }
    );
  }
  const result = await answerFromStore({ docId, question });
  return NextResponse.json(result);
}
