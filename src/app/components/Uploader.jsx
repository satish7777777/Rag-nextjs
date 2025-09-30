"use client";
import { useState } from "react";
export default function Uploader({ onUploaded }) {
const [loading, setLoading] = useState(false);
const [err, setErr] = useState("");
async function onChange(e) {
setErr("");
const f = e.target.files?.[0];
if (!f) return;
const fd = new FormData();
fd.append("file", f);
setLoading(true);
try {
const res = await fetch("/api/upload", { method: "POST", body: fd });
const data = await res.json();
if (!res.ok) throw new Error(data.error || "Upload failed");
onUploaded?.(data.docId);
} catch (e) {
setErr(e.message);
} finally {
setLoading(false);
}
}
return (
<div className="card">
<div className="small">Upload a PDF (max 12MB)</div>
<input type="file" accept="application/pdf" onChange={onChange} />
7
{loading && <div className="small">Processing PDF…</div>}
{err && <div className="small" style={{ color: "#ef4444" }}>{err}</div>}
</div>
);
}