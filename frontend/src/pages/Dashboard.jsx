import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ProgressBar from "../components/ProgressBar";

export default function Dashboard() {
  const [tasks, setTasks] = useState(null);
  const [stats, setStats] = useState(null);
  const [insight, setInsight] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/tasks"), api.get("/analytics")])
      .then(([t, s]) => { setTasks(t.data); setStats(s.data); })
      .catch(() => setError("Could not load dashboard — is the backend running?"));

    api.get("/ai/insight")
      .then(({ data }) => setInsight(data.insight))
      .catch(() => setInsight("Consistency beats intensity — small daily progress compounds."));
  }, []);

  if (error) return <div style={{ padding: 32, color: "var(--danger)" }}>{error}</div>;
  if (!tasks || !stats) return <div style={{ padding: 32, color: "var(--text-secondary)" }}>Loading...</div>;

  const upcoming = [...tasks.pending]
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: "0 auto" }}>
      <h1>Dashboard</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Today's / Pending Tasks" value={tasks.pending.length} />
        <StatCard label="Completed" value={tasks.completed.length} color="var(--success)" />
        <StatCard label="Deferred" value={tasks.later.length} color="var(--warning)" />
      </div>

      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <h3 style={{ marginTop: 0, fontSize: 14, color: "var(--text-secondary)" }}>Progress</h3>
        <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 10 }}>{stats.completionPercentage}% complete</div>
        <ProgressBar percent={stats.completionPercentage} color="var(--success)" />
      </div>

      <div style={{ ...cardStyle, marginBottom: 24, background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
        <h3 style={{ marginTop: 0, fontSize: 13, color: "var(--accent)" }}>AI Thought of the Day</h3>
        <p style={{ margin: 0, fontSize: 15 }}>{insight || "Loading your insight..."}</p>
      </div>

      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>Upcoming Deadlines</h3>
          <Link to="/tasks" style={{ fontSize: 12, color: "var(--accent)" }}>View all →</Link>
        </div>
        {upcoming.length === 0 && <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>No pending tasks — add one to get started.</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {upcoming.map((t) => (
            <div key={t._id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "var(--bg-elevated)", borderRadius: "var(--radius-sm)" }}>
              <span style={{ fontSize: 14 }}>{t.taskTitle} <span style={{ color: "var(--text-secondary)" }}>({t.subject})</span></span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{new Date(t.deadline).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color = "var(--text-primary)" }) {
  return (
    <div style={cardStyle}>
      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const cardStyle = { background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 20 };
