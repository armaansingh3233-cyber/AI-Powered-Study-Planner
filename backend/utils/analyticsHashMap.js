// Hash Map (JS Map) aggregating subject -> total study hours from completed tasks.
// This is the "Hash Map" DSA requirement from the project brief.

function buildSubjectHours(completedTasks) {
  const map = new Map();

  for (const t of completedTasks) {
    const prevHours = map.get(t.subject) || 0;
    const taskHours = (t.duration || 0) / 60;
    map.set(t.subject, Math.round((prevHours + taskHours) * 10) / 10);
  }

  return Object.fromEntries(map);
}

module.exports = { buildSubjectHours };
