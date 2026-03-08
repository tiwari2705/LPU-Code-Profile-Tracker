const express = require('express');
const { supabaseServiceClient } = require('../supabaseClient');

const router = express.Router();

// GET /api/admin/students
router.get('/students', async (req, res) => {
  const { registration_number, course, section, batch_year, search, limit = 50, offset = 0 } = req.query;

  try {
    let query = supabaseServiceClient
      .from('student_profiles')
      .select('id, username, registration_number, full_name, course, section, batch_year, profile_photo_url')
      .order('full_name', { ascending: true })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (registration_number) query = query.eq('registration_number', registration_number);
    if (course) query = query.eq('course', course);
    if (section) query = query.eq('section', section);
    if (batch_year) query = query.eq('batch_year', Number(batch_year));

    if (search) {
      query = query.ilike('full_name', `%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data || []);
  } catch (error) {
    console.error('Error fetching admin students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// GET /api/admin/students/:id
router.get('/students/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const { data: profile, error: profileError } = await supabaseServiceClient
      .from('student_profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile) return res.status(404).json({ error: 'Student not found' });

    const [{ data: codingProfiles }, { data: codingStats }] = await Promise.all([
      supabaseServiceClient
        .from('coding_profiles')
        .select('*')
        .eq('student_id', id),
      supabaseServiceClient
        .from('coding_stats')
        .select('*')
        .eq('student_id', id)
    ]);

    res.json({
      profile,
      codingProfiles: codingProfiles || [],
      codingStats: codingStats || []
    });
  } catch (error) {
    console.error('Error fetching admin student detail:', error);
    res.status(500).json({ error: 'Failed to fetch student detail' });
  }
});

// GET /api/admin/leaderboards
router.get('/leaderboards', async (req, res) => {
  const { type = 'overall', course, section, limit = 100, offset = 0 } = req.query;

  try {
    let query = supabaseServiceClient
      .from('leaderboard_cache')
      .select(
        'student_id, scope_type, scope_value, rank, placement_score, total_solved, recent_activity_at, student_profiles:student_id (username, full_name, course, section, batch_year, profile_photo_url, registration_number, is_public)'
      )
      .eq('scope_type', type)
      .order('rank', { ascending: true })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (course) query = query.eq('scope_value', course);
    if (section) query = query.eq('scope_value', section);

    const { data, error } = await query;
    if (error) throw error;

    res.json(data || []);
  } catch (error) {
    console.error('Error fetching admin leaderboards:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboards' });
  }
});

module.exports = router;

