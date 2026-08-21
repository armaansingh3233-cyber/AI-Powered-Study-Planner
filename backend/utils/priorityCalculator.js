// Computes a numeric priority score for a task.
// Higher score = more urgent/important = surfaces first in the PriorityQueue.
//
// Factors:
//   - Deadline urgency: closer deadline -> higher score
//   - Difficulty (1-10): harder tasks need more lead time -> higher score
//   - Duration (minutes): longer tasks need more lead time -> higher score
//   - userPriority (1-10, optional manual boost from the student)

const MS_PER_HOUR = 1000 * 60 * 60;

function calculatePriority({ deadline, difficulty = 5, duration = 60, userPriority = 5 }) {
  const now = new Date();
  const due = new Date(deadline);
  const hoursRemaining = Math.max((due - now) / MS_PER_HOUR, 0.1); // avoid div-by-zero

  // Urgency: inverse of time remaining, capped and scaled to ~0-100.
  const urgencyScore = Math.min(100 / hoursRemaining, 100);

  const difficultyScore = (difficulty / 10) * 100;
  const durationScore = Math.min((duration / 180) * 100, 100); // 3hr+ task maxes this out
  const userScore = (userPriority / 10) * 100;

  // Weighted blend — deadline urgency dominates, as the project spec requires.
  const score =
    urgencyScore * 0.5 +
    difficultyScore * 0.2 +
    durationScore * 0.15 +
    userScore * 0.15;

  return Math.round(score);
}

module.exports = { calculatePriority };
