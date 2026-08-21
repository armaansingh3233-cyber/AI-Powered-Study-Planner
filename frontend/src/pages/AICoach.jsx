import { useState } from "react";
import api from "../services/api";

const suggestions = [
  "What should I study today?",
  "Am I behind schedule?",
  "Give me motivation.",
  "How can I improve?",
];

export default function AICoach() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your study coach. Ask me anything about your workload, deadlines, or motivation." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (question) => {
    if (!question.trim()) return;
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/ai/ask", { question });
      setMessages((m) => [...m, { role: "ai", text: data.answer }]);
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "Something went wrong reaching the coach." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 32, maxWidth: 700, margin: "0 auto", display: "flex", flexDirection: "column", height: "calc(100vh - 140px)" }}>
      <h1>AI Study Coach</h1>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, padding: "16px 0" }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "75%",
              background: m.role === "user" ? "var(--accent)" : "var(--bg-card)",
              color: m.role === "user" ? "#fff" : "var(--text-primary)",
              border: m.role === "user" ? "none" : "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 14px",
              fontSize: 14,
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Coach is thinking...</div>}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        {suggestions.map((s) => (
          <button key={s} onClick={() => send(s)} style={chipStyle}>{s}</button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your coach..."
          style={{ flex: 1, background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 12px", color: "var(--text-primary)", fontSize: 14 }}
        />
        <button type="submit" style={{ background: "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", padding: "10px 18px", fontSize: 14, cursor: "pointer" }}>Send</button>
      </form>
    </div>
  );
}

const chipStyle = {
  background: "var(--accent-soft)",
  color: "var(--accent)",
  border: "1px solid var(--accent)",
  borderRadius: 999,
  padding: "6px 12px",
  fontSize: 12,
  cursor: "pointer",
};
