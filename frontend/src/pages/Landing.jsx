import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div style={{ padding: "80px 32px", textAlign: "center", maxWidth: 720, margin: "0 auto" }}>
      <h1 style={{ fontSize: 42, marginBottom: 12 }}>Study smarter, not harder.</h1>
      <p style={{ color: "var(--text-secondary)", fontSize: 16, marginBottom: 32 }}>
        An AI-powered study planner that prioritizes your tasks with real
        scheduling algorithms — priority queues, greedy scheduling, and an AI
        coach that keeps you on track.
      </p>
      <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
        <Link to="/register" style={primaryBtn}>Get Started</Link>
        <Link to="/login" style={secondaryBtn}>Log In</Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginTop: 64 }}>
        {[
          ["Smart Priority", "Tasks ranked by deadline urgency, difficulty, and duration."],
          ["Greedy Scheduling", "Auto-fills your day/week with the highest-value tasks first."],
          ["AI Study Coach", "Ask questions, get motivation, catch burnout early."],
        ].map(([title, desc]) => (
          <div key={title} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 20, textAlign: "left" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>{title}</h3>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 13 }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const primaryBtn = {
  background: "var(--accent)",
  color: "#fff",
  padding: "10px 24px",
  borderRadius: "var(--radius-sm)",
  textDecoration: "none",
  fontSize: 14,
};

const secondaryBtn = {
  background: "transparent",
  color: "var(--text-primary)",
  border: "1px solid var(--border)",
  padding: "10px 24px",
  borderRadius: "var(--radius-sm)",
  textDecoration: "none",
  fontSize: 14,
};
