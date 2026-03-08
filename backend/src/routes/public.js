const express = require('express');
const { supabaseServiceClient } = require('../supabaseClient');

const router = express.Router();

// GET /api/public/profiles/:username
router.get('/profiles/:username', async (req, res) => {
  const { username } = req.params;

  try {
    const { data: profile, error: profileError } = await supabaseServiceClient
      .from('student_profiles')
      .select(
        'id, username, full_name, bio, course, section, batch_year, university, profile_photo_url, is_public'
      )
      .eq('username', username)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile || !profile.is_public) {
      return res.status(404).json({ error: 'Public profile not found' });
    }

    const [{ data: codingProfiles }, { data: codingStats }, { data: leaderboardPreview }] =
      await Promise.all([
        supabaseServiceClient
          .from('coding_profiles')
          .select('id, platform, handle, profile_url, is_verified')
          .eq('student_id', profile.id)
          .eq('is_verified', true),
        supabaseServiceClient
          .from('coding_stats')
          .select('*')
          .eq('student_id', profile.id),
        supabaseServiceClient
          .from('leaderboard_cache')
          .select('scope_type, scope_value, rank, placement_score')
          .eq('student_id', profile.id)
      ]);

    res.json({
      profile,
      codingProfiles: codingProfiles || [],
      codingStats: codingStats || [],
      leaderboardPreview: leaderboardPreview || []
    });
  } catch (error) {
    console.error('Error fetching public profile:', error);
    res.status(500).json({ error: 'Failed to fetch public profile' });
  }
});

// GET /api/public/leaderboards
router.get('/leaderboards', async (req, res) => {
  const { type = 'overall', course, section, limit = 50, offset = 0 } = req.query;

  try {
    let query = supabaseServiceClient
      .from('leaderboard_cache')
      .select(
        'student_id, scope_type, scope_value, rank, placement_score, total_solved, recent_activity_at, student_profiles:student_id (username, full_name, course, section, batch_year, profile_photo_url, is_public)'
      )
      .eq('scope_type', type)
      .order('rank', { ascending: true })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (course) query = query.eq('scope_value', course);
    if (section) query = query.eq('scope_value', section);

    const { data, error } = await query;
    if (error) throw error;

    const rows = (data || []).filter((row) => row.student_profiles?.is_public);

    res.json(rows);
  } catch (error) {
    console.error('Error fetching public leaderboards:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboards' });
  }
});

module.exports = router;

