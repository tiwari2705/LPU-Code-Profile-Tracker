const express = require('express');
const { supabaseServiceClient } = require('../supabaseClient');

const router = express.Router();

// GET /api/me/profile
router.get('/profile', async (req, res) => {
  const userId = req.user.id;
  try {
    const { data: profile, error: profileError } = await supabaseServiceClient
      .from('student_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const [{ data: codingProfiles }, { data: codingStats }] = await Promise.all([
      supabaseServiceClient
        .from('coding_profiles')
        .select('*')
        .eq('student_id', userId),
      supabaseServiceClient
        .from('coding_stats')
        .select('*')
        .eq('student_id', userId)
    ]);

    res.json({
      profile,
      codingProfiles: codingProfiles || [],
      codingStats: codingStats || []
    });
  } catch (error) {
    console.error('Error fetching student profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/me/profile
router.put('/profile', async (req, res) => {
  const userId = req.user.id;
  const { username, registration_number, full_name, bio, course, section, batch_year, is_public } = req.body;

  try {
    const { data, error } = await supabaseServiceClient
      .from('student_profiles')
      .upsert({
        id: userId,
        username,
        registration_number,
        full_name,
        bio,
        course,
        section,
        batch_year,
        is_public,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' })
      .select('*')
      .maybeSingle();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PUT /api/me/photo
router.put('/photo', async (req, res) => {
  const userId = req.user.id;
  const { profile_photo_url } = req.body;
  if (!profile_photo_url) {
    return res.status(400).json({ error: 'profile_photo_url is required' });
  }

  try {
    const { data, error } = await supabaseServiceClient
      .from('student_profiles')
      .update({
        profile_photo_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error updating profile photo:', error);
    res.status(500).json({ error: 'Failed to update photo' });
  }
});

// DELETE /api/me/photo
router.delete('/photo', async (req, res) => {
  const userId = req.user.id;
  try {
    const { data, error } = await supabaseServiceClient
      .from('student_profiles')
      .update({
        profile_photo_url: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error removing profile photo:', error);
    res.status(500).json({ error: 'Failed to remove photo' });
  }
});

// The POST /api/me/platforms logic is now handled by profileRoutes /api/profile/add
// which uses profileController.addProfile for consistent behavior and token generation.

module.exports = router;

