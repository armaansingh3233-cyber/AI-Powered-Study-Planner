const Task = require("../models/Task");
const AIHistory = require("../models/AIHistory");
const { buildSubjectHours } = require("../utils/analyticsHashMap");

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const GROK_MODEL = "grok-4-fast";

async function buildUserContext(userId) {
  const [pending, completed, later] = await Promise.all([
    Task.find({ userId, status: "pending" }).sort({ deadline: 1 }).limit(20),
    Task.find({ userId, status: "completed" }),
    Task.find({ userId, status: "later" }),
  ]);

  const subjectHours = buildSubjectHours(completed);
  const now = new Date();

  const upcoming = pending.map((t) => {
    const hoursLeft = Math.round(((t.deadline - now) / 36e5) * 10) / 10;
    return `- "${t.taskTitle}" (${t.subject}) due in ${hoursLeft}h, priority ${t.priority}, difficulty ${t.difficulty}/10, ${t.duration}min`;
  });

  return [
    `Pending tasks (${pending.length} total, showing soonest 20):`,
    upcoming.length ? upcoming.join("\n") : "  none",
    `Queued for later: ${later.length}`,
    `Completed tasks: ${completed.length}`,
    `Study hours by subject: ${JSON.stringify(subjectHours)}`,
  ].join("\n");
}

async function askCoach(req, res) {
  const { question } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ message: "question is required" });
  }

  if (!process.env.GROK_API_KEY) {
    return res.status(500).json({ message: "GROK_API_KEY is not configured on the server" });
  }

  try {
    const context = await buildUserContext(req.userId);

    const systemPrompt =
      "You are an encouraging, practical AI study coach inside a personalized study planner app. " +
      "Use the student's real task/deadline/study-hour data below to give specific, actionable advice. " +
      "Keep answers concise (a few sentences unless asked for more detail).\n\n" +
      context;

    const response = await fetch(GROK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROK_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROK_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ message: "Grok API request failed", error: errText });
    }

    const data = await response.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || "I couldn't come up with a response — try rephrasing?";

    await AIHistory.create({ userId: req.userId, question, answer, timestamp: new Date() });

    return res.json({ answer });
  } catch (err) {
    return res.status(500).json({ message: "AI coach failed", error: err.message });
  }
}

async function getHistory(req, res) {
  try {
    const history = await AIHistory.find({ userId: req.userId }).sort({ timestamp: -1 }).limit(50);
    return res.json({ history });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load AI history", error: err.message });
  }
}

async function getInsight(req, res) {
  if (!process.env.GROK_API_KEY) {
    return res.status(500).json({ message: "GROK_API_KEY is not configured on the server" });
  }

  try {
    const context = await buildUserContext(req.userId);

    const response = await fetch(GROK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROK_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROK_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a study coach. Based on the student's real data below, write ONE short, punchy, " +
              "specific motivational insight or tip for today (max 20 words, no quotes, no markdown).\n\n" + context,
          },
          { role: "user", content: "Give me today's insight." },
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ message: "Grok API request failed", error: errText });
    }

    const data = await response.json();
    const insight = data?.choices?.[0]?.message?.content?.trim() || "Keep going — every completed task moves you forward.";

    return res.json({ insight });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load insight", error: err.message });
  }
}

module.exports = { askCoach, getHistory, getInsight };
