import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "../services/api";
import ProgressBar from "../components/ProgressBar";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/analytics").then((res) => setStats(res.data)).catch(() => setError("Could not load analytics."));
  }, []);

  if (error) return <div style={{ padding: 32, color: "var(--danger)" }}>{error}</div>;
  if (!stats) return <div style={{ padding: 32, color: "var(--text-secondary)" }}>Loading...</div>;

  const chartData = Object.entries(stats.subjectHours).map(([subject, hours]) => ({ subject, hours }));

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: "0 auto" }}>
      <h1>Analytics</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Tasks" value={stats.totalTasks} />
        <StatCard label="Completed" value={stats.completedTasks} color="var(--success)" />
        <StatCard label="Pending" value={stats.pendingTasks} color="var(--warning)" />
        <StatCard label="Study Hours" value={stats.totalStudyHours} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 14, color: "var(--text-secondary)" }}>Completion Rate</h3>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>{stats.completionPercentage}%</div>
          <ProgressBar percent={stats.completionPercentage} color="var(--success)" />
        </div>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 14, color: "var(--text-secondary)" }}>Productivity Score</h3>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>{stats.productivityScore}/100</div>
          <ProgressBar percent={stats.productivityScore} color="var(--accent)" />
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, fontSize: 14, color: "var(--text-secondary)" }}>Subject-wise Study Hours</h3>
        {chartData.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Complete some tasks to see this chart fill in.</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Bar dataKey="hours" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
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
