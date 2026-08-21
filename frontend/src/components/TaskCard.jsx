function priorityColor(priority) {
  if (priority >= 60) return "var(--danger)";
  if (priority >= 30) return "var(--warning)";
  return "var(--success)";
}

export default function TaskCard({ task, actions = [] }) {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: 16,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>{task.taskTitle}</span>
          <span
            style={{
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 999,
              background: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            {task.subject}
          </span>
        </div>
        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          Due {task.deadline ? new Date(task.deadline).toLocaleString() : "—"} · {task.duration}min
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {typeof task.priority === "number" && (
          <span style={{ fontSize: 12, fontWeight: 700, color: priorityColor(task.priority) }}>
            {task.priority}
          </span>
        )}
        {actions.map((a) => (
          <button key={a.label} onClick={() => a.onClick(task)} style={actionBtn(a.variant)}>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function actionBtn(variant) {
  const base = {
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    padding: "6px 12px",
    fontSize: 12,
    cursor: "pointer",
    background: "var(--bg-elevated)",
    color: "var(--text-primary)",
  };
  if (variant === "primary") return { ...base, background: "var(--accent)", color: "#fff", border: "none" };
  if (variant === "danger") return { ...base, color: "var(--danger)", borderColor: "var(--danger)" };
  return base;
}
