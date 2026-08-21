import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/register", form);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto", padding: 24, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)" }}>
      <h2 style={{ marginTop: 0 }}>Create Account</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} style={inputStyle} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} style={inputStyle} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} style={inputStyle} required />
        {error && <p style={{ color: "var(--danger)", fontSize: 13, margin: 0 }}>{error}</p>}
        {success && <p style={{ color: "var(--success)", fontSize: 13, margin: 0 }}>Account created — redirecting...</p>}
        <button type="submit" style={submitStyle}>Register</button>
      </form>
    </div>
  );
}

const inputStyle = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  padding: "10px 12px",
  color: "var(--text-primary)",
  fontSize: 14,
};

const submitStyle = {
  background: "var(--accent)",
  color: "#fff",
  border: "none",
  borderRadius: "var(--radius-sm)",
  padding: "10px 12px",
  fontSize: 14,
  cursor: "pointer",
};
