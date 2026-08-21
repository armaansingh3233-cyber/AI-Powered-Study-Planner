const PriorityQueue = require("./PriorityQueue");

// Greedy scheduling algorithm:
//   1. Pull the highest-priority task off the heap.
//   2. Assign it to the earliest available time slot that fits its duration.
//   3. Repeat until the queue is empty or the day/week runs out of slots.
//
// tasks: array of { taskId, taskTitle, subject, duration, priority, deadline }
// options: { dailyCapacityMinutes = 240, days = 1, startHour = 9 }

function buildSchedule(tasks, { dailyCapacityMinutes = 240, days = 1, startHour = 9 } = {}) {
  const pq = new PriorityQueue();
  tasks.forEach((t) => pq.push(t));

  const schedule = Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    slots: [],
    usedMinutes: 0,
  }));

  const unscheduled = [];
  let dayIndex = 0;

  while (!pq.isEmpty()) {
    const task = pq.pop();
    let placed = false;

    // Greedy: try the current day, then roll forward if it doesn't fit.
    for (let attempt = 0; attempt < days; attempt++) {
      const dayPlan = schedule[dayIndex];
      const remaining = dailyCapacityMinutes - dayPlan.usedMinutes;

      if (task.duration <= remaining) {
        const slotStartMinutes = dayPlan.usedMinutes;
        const startTime = minutesToClock(startHour * 60 + slotStartMinutes);
        const endTime = minutesToClock(startHour * 60 + slotStartMinutes + task.duration);

        dayPlan.slots.push({
          taskId: task.taskId ?? task._id,
          taskTitle: task.taskTitle,
          subject: task.subject,
          priority: task.priority,
          startTime,
          endTime,
          duration: task.duration,
        });
        dayPlan.usedMinutes += task.duration;
        placed = true;
        break;
      }

      dayIndex = (dayIndex + 1) % days;
    }

    if (!placed) unscheduled.push(task);
  }

  return { schedule, unscheduled };
}

function minutesToClock(totalMinutes) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = h >= 12 ? "PM" : "AM";
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${displayHour}:${String(m).padStart(2, "0")} ${period}`;
}

module.exports = { buildSchedule };
