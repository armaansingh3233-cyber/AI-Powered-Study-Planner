export default function NumberStepper({ value, onChange, min = 0, max = 999, step = 1 }) {
  const clamp = (v) => Math.min(max, Math.max(min, v));

  const decrement = () => onChange(clamp(Number(value) - step));
  const increment = () => onChange(clamp(Number(value) + step));

  return (
    <div
      style={{
        display: "flex",
        alignItems: "stretch",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden",
      }}
    >
      <button type="button" onClick={decrement} style={stepBtnStyle}>−</button>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          color: "var(--text-primary)",
          fontSize: 14,
          textAlign: "center",
          padding: "10px 4px",
          width: "100%",
        }}
      />
      <button type="button" onClick={increment} style={stepBtnStyle}>+</button>
    </div>
  );
}

const stepBtnStyle = {
  background: "var(--accent-soft)",
  color: "var(--accent)",
  border: "none",
  width: 34,
  fontSize: 16,
  fontWeight: 600,
  cursor: "pointer",
  lineHeight: 1,
};
