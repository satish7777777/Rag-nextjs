"use client";
import { useState, useRef, useEffect } from "react";
export default function Chat({ docId }) {
const [messages, setMessages] = useState([]);
const [input, setInput] = useState("");
const [loading, setLoading] = useState(false);
const endRef = useRef(null);
function scrollBottom() { endRef.current?.scrollIntoView({ behavior:
"smooth" }); }
useEffect(scrollBottom, [messages]);
async function ask() {
const q = input.trim();
if (!q) return;
setInput("");
setMessages((m) => [...m, { role: "user", text: q }]);
setLoading(true);
try {
const res = await fetch("/api/chat", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ docId, question: q })
});
const data = await res.json();
if (!res.ok) throw new Error(data.error || "Chat failed");
setMessages((m) => [...m, { role: "assistant", text: data.answer,
citations: data.citations }]);
} catch (e) {
setMessages((m) => [...m, { role: "assistant", text: `Error: ${e.message}
` }]);
} finally {
setLoading(false);
}
}
8
return (
<div className="card" style={{ display: "grid", gap: 12 }}>
<div className="chatbox">
{messages.map((m, i) => (
<div key={i} style={{ textAlign: m.role === "user" ? "right" :
"left" }}>
<div className={`bubble ${m.role === "user" ? "user" : "ai"}`}
>{m.text}</div>
{m.citations?.length ? (
<div className="sources small">
<div className="badge">Sources:</div>
{m.citations.map((c, j) => (
<div key={j}>• {c.source}: “{c.snippet}”</div>
))}
</div>
) : null}
</div>
))}
<div ref={endRef} />
</div>
<div style={{ display: "flex", gap: 8 }}>
<input
className="input"
placeholder="Ask about the PDF…"
value={input}
onChange={(e) => setInput(e.target.value)}
onKeyDown={(e) => e.key === "Enter" && ask()}
/>
<button className="btn" onClick={ask} disabled={loading}>{loading ?
"…" : "Ask"}</button>
</div>
</div>
);
}