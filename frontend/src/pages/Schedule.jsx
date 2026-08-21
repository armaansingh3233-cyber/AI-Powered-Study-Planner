import { useEffect, useState } from "react";
import api from "../services/api";

export default function Schedule() {
  const [mode, setMode] = useState("daily");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api
      .get(`/schedule/${mode}`)
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load schedule — is the backend running?"));
  }, [mode]);

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>Schedule</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <ToggleBtn active={mode === "daily"} onClick={() => setMode("daily")}>Daily</ToggleBtn>
          <ToggleBtn active={mode === "weekly"} onClick={() => setMode("weekly")}>Weekly</ToggleBtn>
        </div>
      </div>

      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      {mode === "daily" && data && (
        <DayColumn day={data.schedule} />
      )}

      {mode === "weekly" && data && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {data.schedule.map((day) => <DayColumn key={day.day} day={day} />)}
        </div>
      )}

      {data?.unscheduled?.length > 0 && (
        <div style={{ marginTop: 24, padding: 16, background: "var(--accent-soft)", borderRadius: "var(--radius-md)" }}>
          <strong style={{ fontSize: 13 }}>{data.unscheduled.length} task(s) didn't fit</strong>
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Not enough open time slots — consider deferring lower-priority tasks.
          </p>
        </div>
      )}
    </div>
  );
}

function DayColumn({ day }) {
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 16 }}>
      <h3 style={{ marginTop: 0, fontSize: 14, color: "var(--text-secondary)" }}>Day {day.day}</h3>
      {day.slots.length === 0 && <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Nothing scheduled — add some tasks.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {day.slots.map((s) => (
          <div key={s.taskId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "var(--bg-elevated)", borderRadius: "var(--radius-sm)", borderLeft: "3px solid var(--accent)" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{s.taskTitle}</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.subject} · {s.duration}min</div>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.startTime} – {s.endTime}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToggleBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)",
        padding: "8px 16px",
        fontSize: 13,
        cursor: "pointer",
        background: active ? "var(--accent)" : "var(--bg-card)",
        color: active ? "#fff" : "var(--text-primary)",
      }}
    >
      {children}
    </button>
  );
}
