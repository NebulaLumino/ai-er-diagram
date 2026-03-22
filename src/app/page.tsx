"use client";
import { useState } from "react";

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [domain, setDomain] = useState("");
  const [entities, setEntities] = useState("");
  const [attributes, setAttributes] = useState("");
  const [relationships, setRelationships] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!domain.trim() || !entities.trim()) { setError("Domain and entities are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, entities, attributes, relationships }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🔗</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI ER Diagram Generator</h1>
            <p className="text-xs text-slate-400">Entity relationships · Normalization · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Data Model</h2>
          <div><label className="block text-xs text-slate-400 mb-1">Application Domain</label>
            <input value={domain} onChange={e => setDomain(e.target.value)} placeholder="e.g., E-commerce, Hospital Management, Banking, Library System"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Entities (Tables)</label>
            <textarea value={entities} onChange={e => setEntities(e.target.value)} rows={3}
              placeholder="e.g., User, Product, Order, OrderItem, Category, Review, Payment, Address"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500 resize-none" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Attributes <span className="text-slate-500">(optional)</span></label>
            <textarea value={attributes} onChange={e => setAttributes(e.target.value)} rows={2}
              placeholder="e.g., User: id, email, name, created_at&#10;Order: id, user_id, total, status, created_at"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500 resize-none" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Relationships <span className="text-slate-500">(optional)</span></label>
          <input value={relationships} onChange={e => setRelationships(e.target.value)}
            placeholder="e.g., User places Orders, Order contains OrderItems, Product belongs to Category"
            className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500" /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating ER Diagram..." : "🔗 Generate ER Diagram"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">ER Diagram</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-violet-400 hover:text-violet-300 border border-violet-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
