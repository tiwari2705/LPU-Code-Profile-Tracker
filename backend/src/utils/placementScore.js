function computePlacementScore(aggregate) {
  const totalSolved = aggregate.total_solved || 0;
  const mediumSolved = aggregate.medium_solved || 0;
  const hardSolved = aggregate.hard_solved || 0;
  const currentStreak = aggregate.current_streak || 0;
  const lastActivityAt = aggregate.last_activity_at ? new Date(aggregate.last_activity_at) : null;

  // Volume score (0–40)
  const cappedTotal = Math.min(totalSolved, 1000);
  const volumeScore = 40 * (cappedTotal / 1000);

  // Difficulty score (0–25)
  const weightedDifficulty = mediumSolved + 2 * hardSolved;
  const cappedDifficulty = Math.min(weightedDifficulty, 400);
  const difficultyScore = 25 * (cappedDifficulty / 400);

  // Consistency score (0–20)
  const cappedStreak = Math.min(currentStreak, 60);
  const consistencyScore = 20 * (cappedStreak / 60);

  // Recent activity score (0–15)
  let recentScore = 0;
  if (lastActivityAt) {
    const diffDays = Math.floor((Date.now() - lastActivityAt.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) recentScore = 15;
    else if (diffDays <= 7) recentScore = 12;
    else if (diffDays <= 30) recentScore = 8;
    else if (diffDays <= 90) recentScore = 4;
    else recentScore = 0;
  }

  const score = Math.round(volumeScore + difficultyScore + consistencyScore + recentScore);
  return Math.max(0, Math.min(score, 100));
}

module.exports = { computePlacementScore };

