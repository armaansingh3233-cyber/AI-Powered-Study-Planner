import { Link } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 32px",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg-card)",
      }}
    >
      <Link
        to="/"
        style={{
          fontFamily: "var(--font-heading)",
          fontSize: 20,
          fontWeight: 700,
          color: "var(--text-primary)",
          textDecoration: "none",
        }}
      >
        Study Planner
      </Link>

      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" style={linkStyle}>Dashboard</Link>
            <Link to="/tasks" style={linkStyle}>Tasks</Link>
            <Link to="/schedule" style={linkStyle}>Schedule</Link>
            <Link to="/coach" style={linkStyle}>AI Coach</Link>
            <Link to="/analytics" style={linkStyle}>Analytics</Link>
            <button onClick={logout} style={buttonStyle}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle}>Login</Link>
            <Link to="/register" style={linkStyle}>Register</Link>
          </>
        )}

        <button onClick={toggleTheme} style={iconBtnStyle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </nav>
  );
}

const linkStyle = {
  color: "var(--text-secondary)",
  textDecoration: "none",
  fontSize: 14,
};

const buttonStyle = {
  background: "var(--accent-soft)",
  color: "var(--accent)",
  border: "1px solid var(--accent)",
  borderRadius: "var(--radius-sm)",
  padding: "6px 14px",
  fontSize: 13,
  cursor: "pointer",
};

const iconBtnStyle = {
  background: "var(--accent-soft)",
  color: "var(--accent)",
  border: "1px solid var(--accent)",
  borderRadius: "var(--radius-sm)",
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};
