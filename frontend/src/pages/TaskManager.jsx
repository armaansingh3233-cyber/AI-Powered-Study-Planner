import { useEffect, useState } from "react";
import api from "../services/api";
import TaskCard from "../components/TaskCard";
import NumberStepper from "../components/NumberStepper";

const emptyForm = { subject: "", taskTitle: "", description: "", deadline: "", difficulty: 5, duration: 60 };

export default function TaskManager() {
  const [pending, setPending] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [later, setLater] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/tasks");
      setPending(data.pending);
      setCompleted(data.completed);
      setLater(data.later);
    } catch (err) {
      setError("Could not load tasks — is the backend running?");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, form);
      } else {
        await api.post("/tasks", form);
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      subject: task.subject,
      taskTitle: task.taskTitle,
      description: task.description || "",
      deadline: task.deadline?.slice(0, 16) || "",
      difficulty: task.difficulty,
      duration: task.duration,
    });
  };

  const complete = async (task) => { await api.post(`/tasks/${task._id}/complete`); load(); };
  const deferTask = async (task) => { await api.post(`/tasks/${task._id}/later`); load(); };
  const remove = async (task) => { await api.delete(`/tasks/${task._id}`); load(); };
  const undo = async () => { await api.post("/tasks/undo"); load(); };
  const resume = async () => { await api.post("/tasks/later/resume"); load(); };

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: "0 auto" }}>
      <h1>Task Manager</h1>

      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 20, marginBottom: 28 }}>
        <input name="subject" placeholder="Subject" value={form.subject} onChange={handleChange} style={inputStyle} required />
        <input name="taskTitle" placeholder="Task title" value={form.taskTitle} onChange={handleChange} style={inputStyle} required />
        <input name="description" placeholder="Description (optional)" value={form.description} onChange={handleChange} style={{ ...inputStyle, gridColumn: "1 / -1" }} />
        <label style={labelStyle}>Deadline
          <input name="deadline" type="datetime-local" value={form.deadline} onChange={handleChange} style={inputStyle} required />
        </label>
        <label style={labelStyle}>Difficulty (1-10)
          <NumberStepper value={form.difficulty} onChange={(v) => setForm({ ...form, difficulty: v })} min={1} max={10} />
        </label>
        <label style={labelStyle}>Duration (minutes)
          <NumberStepper value={form.duration} onChange={(v) => setForm({ ...form, duration: v })} min={5} max={480} step={5} />
        </label>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <button type="submit" style={submitBtn}>{editingId ? "Update Task" : "Add Task"}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} style={cancelBtn}>Cancel</button>
          )}
        </div>
        {error && <p style={{ color: "var(--danger)", gridColumn: "1 / -1", margin: 0, fontSize: 13 }}>{error}</p>}
      </form>

      <Section title={`Pending (priority queue) — ${pending.length}`}>
        {pending.length === 0 && <Empty text="No pending tasks." />}
        {pending.map((t) => (
          <TaskCard key={t._id} task={t} actions={[
            { label: "Complete", variant: "primary", onClick: complete },
            { label: "Later", onClick: deferTask },
            { label: "Edit", onClick: startEdit },
            { label: "Delete", variant: "danger", onClick: remove },
          ]} />
        ))}
      </Section>

      <Section title={`Completed (stack) — ${completed.length}`} action={completed.length > 0 && <button onClick={undo} style={cancelBtn}>Undo Last</button>}>
        {completed.length === 0 && <Empty text="Nothing completed yet." />}
        {completed.map((t) => <TaskCard key={t._id} task={t} />)}
      </Section>

      <Section title={`Attempt Later (queue) — ${later.length}`} action={later.length > 0 && <button onClick={resume} style={cancelBtn}>Resume Next</button>}>
        {later.length === 0 && <Empty text="No deferred tasks." />}
        {later.map((t) => <TaskCard key={t._id} task={t} />)}
      </Section>
    </div>
  );
}

function Section({ title, action, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 15, color: "var(--text-secondary)" }}>{title}</h3>
        {action}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>
    </div>
  );
}

function Empty({ text }) {
  return <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: 0 }}>{text}</p>;
}

const inputStyle = { background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 12px", color: "var(--text-primary)", fontSize: 14, width: "100%" };
const labelStyle = { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "var(--text-secondary)" };
const submitBtn = { background: "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", padding: "10px 16px", fontSize: 14, cursor: "pointer" };
const cancelBtn = { background: "transparent", border: "1px solid var(--border)", color: "var(--text-primary)", borderRadius: "var(--radius-sm)", padding: "10px 16px", fontSize: 13, cursor: "pointer" };
