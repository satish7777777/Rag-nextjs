// import Image from "next/image";

// export default function Home() {
//   return (
//    <div>RAG APP</div>
//   );
// }
'use client';
import "./globals.css";
import { useState } from "react";
import Chat from "./components/chat";
import Uploader from "./components/uploader";
9;
export default function Page() {
  const [docId, setDocId] = useState(null);
  return (
    <main className="container" style={{ display: "grid", gap: 16 }}>
      <h1>RAG Chatbot (PDF)</h1>
      {!docId ? (
        <>
          <p className="small">
            Upload a PDF, then chat with it. Answers are grounded in the
            document.
          </p>
          <Uploader onUploaded={setDocId} />
        </>
      ) : (
        <>
          <div className="small">Document ready. Ask anything from it.</div>
          <Chat docId={docId} />
        </>
      )}
    </main>
  );
}
