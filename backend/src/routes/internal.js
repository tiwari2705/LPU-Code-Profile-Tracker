const express = require('express');
const { supabaseServiceClient } = require('../supabaseClient');
const { computePlacementScore } = require('../utils/placementScore');
const { syncLeetCodeForAll } = require('../services/leetcodeService');

const router = express.Router();

function checkInternalKey(req, res, next) {
  const headerKey = req.headers['x-internal-api-key'];
  if (!headerKey || headerKey !== process.env.INTERNAL_API_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

router.use(checkInternalKey);

// POST /api/internal/leaderboards/rebuild
router.post('/leaderboards/rebuild', async (_req, res) => {
  try {
    // Simple placeholder: recompute overall leaderboard from coding_stats aggregated per student.
    const { data: aggregates, error: aggError } = await supabaseServiceClient.rpc(
      'compute_student_aggregates'
    );
    if (aggError) throw aggError;

    // Clear existing cache
    await supabaseServiceClient.from('leaderboard_cache').delete().neq('student_id', '00000000-0000-0000-0000-000000000000');

    const rows = [];
    for (const agg of aggregates || []) {
      const score = computePlacementScore(agg);
      rows.push({
        student_id: agg.student_id,
        scope_type: 'overall',
        scope_value: null,
        placement_score: score,
        total_solved: agg.total_solved,
        recent_activity_at: agg.last_activity_at,
        rank: 0, // will be recomputed in DB via window function or another RPC
        generated_at: new Date().toISOString()
      });
    }

    if (rows.length) {
      const { error: insertError } = await supabaseServiceClient.from('leaderboard_cache').insert(rows);
      if (insertError) throw insertError;
    }

    res.json({ message: 'Leaderboard rebuild triggered', count: rows.length });
  } catch (error) {
    console.error('Error rebuilding leaderboards:', error);
    res.status(500).json({ error: 'Failed to rebuild leaderboards' });
  }
});

// POST /api/internal/sync/leetcode
router.post('/sync/leetcode', async (_req, res) => {
  try {
    const summary = await syncLeetCodeForAll();
    res.json({ message: 'LeetCode sync completed', ...summary });
  } catch (error) {
    console.error('Error syncing LeetCode:', error);
    res.status(500).json({ error: 'Failed to sync LeetCode' });
  }
});

module.exports = router;

