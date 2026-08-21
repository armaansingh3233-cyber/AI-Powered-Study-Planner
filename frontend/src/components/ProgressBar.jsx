export default function ProgressBar({ percent = 0, color = "var(--accent)" }) {
  return (
    <div style={{ background: "var(--bg-elevated)", borderRadius: 999, height: 8, overflow: "hidden" }}>
      <div
        style={{
          width: `${Math.min(Math.max(percent, 0), 100)}%`,
          height: "100%",
          background: color,
          borderRadius: 999,
          transition: "width 0.3s ease",
        }}
      />
    </div>
  );
}
