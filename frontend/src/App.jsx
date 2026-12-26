import { useState, useRef, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const CATEGORIES = {
  All: [
    "What is the senior citizen FD rate for 1 year?",
    "What is the UPI limit after resetting my PIN?",
    "What is the foreclosure charge before 24 months?",
    "What documents are required for Video KYC?",
    "Does FinBase offer a 30-year home loan?",
  ],
  FDs: [
    "What is the minimum and maximum deposit for a single Fixed Deposit?",
    "What is the penalty if I break my Fixed Deposit before maturity?",
  ],
  UPI: [
    "What does UPI response code U69 mean?",
    "How long does auto-reversal take for a failed UPI debit?",
  ],
  Cards: [
    "What is the annual fee for the FinBase Luxe credit card?",
    "What is the foreign currency markup on the FinBase Metal card?",
  ],
  Loans: [
    "What is the minimum CIBIL score for salaried personal loans?",
    "What is the foreclosure charge before 24 months?",
  ],
  KYC: [
    "What are the Video KYC operating hours and required items?",
    "What is my liability if I report fraud within 3 calendar days?",
  ],
};

function renderFormattedText(raw) {
  if (!raw) return null;
  // Clean occasional PDF glyph artifact like "I50,00,000" -> "₹50,00,000"
  const cleaned = raw.replace(/\bI(\d[\d,]*)/g, "₹$1");
  const lines = cleaned.split("\n");

  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} style={{ height: 6 }} />;
    const isBullet = /^\*\s+/.test(trimmed) || /^-\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^[\*\-]\s+/, "") : line;

    const parts = content.split(/(\*\*.*?\*\*|\*[^*]+\*)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={j} style={{ color: "#0f172a" }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={j}>{part.slice(1, -1)}</em>;
      }
      return part;
    });

    if (isBullet) {
      return (
        <div key={i} style={{ display: "flex", gap: 8, marginTop: 4, paddingLeft: 4 }}>
          <span style={{ color: "#2563eb", fontWeight: 700 }}>•</span>
          <span>{parts}</span>
        </div>
      );
    }
    return <div key={i}>{parts}</div>;
  });
}

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! Ask me anything about FinBase **Fixed Deposits**, **UPI**, **Credit Cards**, **Savings Accounts**, **Personal Loans**, or **KYC**.",
      sources: [],
      grounded: null,
      latencyMs: null,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("All");
  const [activeSource, setActiveSource] = useState(null);
  const [copied, setCopied] = useState(false);
  const [sessionId, setSessionId] = useState(() => `sess_${Date.now()}`);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function resetChat() {
    setSessionId(`sess_${Date.now()}`);
    setActiveSource(null);
    setMessages([
      {
        role: "assistant",
        content: "Started a fresh session. Ask me anything about FinBase policies!",
        sources: [],
        grounded: null,
        latencyMs: null,
      },
    ]);
  }

  async function sendQuestion(text) {
    const q = (text ?? input).trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setInput("");
    setLoading(true);
    setActiveSource(null);

    const start = performance.now();
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, conversation_id: sessionId }),
      });
      if (!res.ok) throw new Error(`API error (${res.status})`);
      const data = await res.json();
      const latencyMs = Math.round(performance.now() - start);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || [],
          grounded: data.grounded ?? data.sources?.length > 0,
          latencyMs,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err.message}. Is the FastAPI backend running?`,
          sources: [],
          grounded: false,
          latencyMs: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #eff6ff 0%, #f8fafc 45%)", padding: "24px 16px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Gradient FinTech Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #2563eb 100%)",
            borderRadius: 16,
            padding: "20px 24px",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            boxShadow: "0 10px 25px -5px rgba(30, 58, 138, 0.25)",
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800 }}>
                F
              </div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
                FinBase AI Support Assistant
              </h1>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              {["Grounded RAG", "412 Unique Chunks", "Recall@4: 100%", "MRR@4: 1.000"].map((b) => (
                <span key={b} style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 999, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.22)" }}>
                  {b}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={resetChat}
            style={{
              padding: "8px 14px",
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.12)",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            ↺ New Session
          </button>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          {Object.keys(CATEGORIES).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                borderRadius: 999,
                border: category === cat ? "1px solid #1d4ed8" : "1px solid #cbd5e1",
                background: category === cat ? "#1d4ed8" : "#fff",
                color: category === cat ? "#fff" : "#334155",
                cursor: "pointer",
                boxShadow: category === cat ? "0 2px 8px rgba(29,78,216,0.25)" : "none",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Suggested Prompts */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {CATEGORIES[category].map((s) => (
            <button
              key={s}
              onClick={() => sendQuestion(s)}
              style={{
                padding: "7px 12px",
                fontSize: 12,
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                background: "#fff",
                color: "#1e293b",
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Chat Container */}
        <div
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: 20,
            minHeight: 380,
            maxHeight: 500,
            overflowY: "auto",
            background: "#fff",
            boxShadow: "0 4px 20px -4px rgba(15,23,42,0.06)",
          }}
        >
          {messages.map((m, i) => (
            <div key={i} style={{ marginBottom: 18, display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start", maxWidth: "88%", flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    background: m.role === "user" ? "#1d4ed8" : "#eff6ff",
                    color: m.role === "user" ? "#fff" : "#1d4ed8",
                    border: m.role === "user" ? "none" : "1px solid #bfdbfe",
                  }}
                >
                  {m.role === "user" ? "You" : "AI"}
                </div>
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: m.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
                    background: m.role === "user" ? "linear-gradient(135deg, #1d4ed8, #2563eb)" : "#f8fafc",
                    color: m.role === "user" ? "#fff" : "#1e293b",
                    border: m.role === "user" ? "none" : "1px solid #e2e8f0",
                    lineHeight: 1.55,
                    fontSize: 14,
                    boxShadow: m.role === "user" ? "0 2px 8px rgba(37,99,235,0.2)" : "none",
                  }}
                >
                  {m.role === "user" ? m.content : renderFormattedText(m.content)}
                </div>
              </div>

              {/* Trust Badge & Latency */}
              {m.role === "assistant" && m.grounded !== null && (
                <div style={{ marginTop: 6, marginLeft: 38, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 11 }}>
                  <span
                    style={{
                      padding: "2px 9px",
                      borderRadius: 999,
                      fontWeight: 600,
                      background: m.grounded ? "#dcfce7" : "#fef3c7",
                      color: m.grounded ? "#166534" : "#92400e",
                      border: m.grounded ? "1px solid #bbf7d0" : "1px solid #fde68a",
                    }}
                  >
                    {m.grounded ? "● Grounded in Policy" : "● Abstained (Out of Scope)"}
                  </span>
                  {m.latencyMs !== null && (
                    <span style={{ color: "#64748b", fontWeight: 500 }}>⏱ {m.latencyMs} ms</span>
                  )}
                </div>
              )}

              {/* Interactive Verified Sources */}
              {m.sources && m.sources.length > 0 && (
                <div style={{ marginTop: 6, marginLeft: 38, fontSize: 12, color: "#475569", display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                  <strong style={{ color: "#334155" }}>Sources:</strong>
                  {m.sources.map((src, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveSource(src);
                        setCopied(false);
                      }}
                      style={{
                        background: activeSource === src ? "#dbeafe" : "#f1f5f9",
                        color: activeSource === src ? "#1e3a8a" : "#334155",
                        border: activeSource === src ? "1px solid #60a5fa" : "1px solid #cbd5e1",
                        padding: "3px 9px",
                        borderRadius: 7,
                        fontSize: 11.5,
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      📄 {src.document} (p.{src.page})
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ marginLeft: 38, color: "#64748b", fontSize: 13.5, fontStyle: "italic" }}>
              Searching 412 policy chunks and generating grounded response…
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Source Inspector Card */}
        {activeSource && (
          <div
            style={{
              marginTop: 10,
              padding: "11px 16px",
              borderRadius: 12,
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
              fontSize: 13,
              color: "#1e3a8a",
            }}
          >
            <div>
              <strong>Citation Inspector:</strong> {activeSource.document} — Page {activeSource.page}
              {activeSource.section ? ` • Section: ${activeSource.section}` : ""}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${activeSource.document}, p.${activeSource.page}${activeSource.section ? ` (${activeSource.section})` : ""}`
                  );
                  setCopied(true);
                }}
                style={{ padding: "4px 12px", fontSize: 12, fontWeight: 600, borderRadius: 7, border: "1px solid #93c5fd", background: "#fff", color: "#1d4ed8", cursor: "pointer" }}
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
              <button
                onClick={() => setActiveSource(null)}
                style={{ padding: "4px 8px", fontSize: 12, borderRadius: 7, border: "none", background: "transparent", color: "#1e3a8a", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          style={{
            display: "flex",
            gap: 8,
            marginTop: 14,
            background: "#fff",
            padding: 6,
            borderRadius: 14,
            border: "1px solid #cbd5e1",
            boxShadow: "0 4px 12px rgba(15,23,42,0.05)",
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about FD rates, UPI limits, personal loans, KYC..."
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: 10,
              border: "none",
              outline: "none",
              fontSize: 14,
              background: "transparent",
              color: "#0f172a",
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "10px 22px",
              borderRadius: 10,
              border: "none",
              background: "linear-gradient(135deg, #1d4ed8, #2563eb)",
              color: "#fff",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(37,99,235,0.25)",
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
