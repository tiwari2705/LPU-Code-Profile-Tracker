const { supabaseServiceClient } = require('../supabaseClient');
const { generateVerificationToken } = require('../utils/verificationToken');
const leetcodeService = require('../services/leetcodeService');
const codeforcesService = require('../services/codeforcesService');
const codechefService = require('../services/codechefService');
const gfgService = require('../services/gfgService');
const hackerrankService = require('../services/hackerrankService');
const interviewbitService = require('../services/interviewbitService');
const atcoderService = require('../services/atcoderService');
const codestudioService = require('../services/codestudioService');

const PLATFORM_SERVICES = {
  leetcode: leetcodeService,
  codeforces: codeforcesService,
  codechef: codechefService,
  gfg: gfgService,
  hackerrank: hackerrankService,
  interviewbit: interviewbitService,
  atcoder: atcoderService,
  codestudio: codestudioService
};

async function ensureStudentProfile(userId) {
  const { data: profile, error: fetchError } = await supabaseServiceClient
    .from('student_profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (profile) return profile;

  // Use admin API to get user metadata for signup
  const { data: { user }, error: userError } = await require('../supabaseClient').supabaseServiceClient.auth.admin.getUserById(userId);
  if (userError) throw userError;

  const metadata = user.user_metadata || {};
  const { data: newProfile, error: insertError } = await supabaseServiceClient
    .from('student_profiles')
    .insert({
      id: userId,
      username: metadata.username || user.email.split('@')[0],
      full_name: metadata.full_name || 'Student',
      registration_number: metadata.registration_number || `P-${Math.floor(Math.random() * 1000000)}`,
      course: metadata.course || 'N/A',
      section: metadata.section || 'N/A',
      batch_year: metadata.batch_year || new Date().getFullYear(),
      is_public: true
    })
    .select('*')
    .single();

  if (insertError) throw insertError;
  return newProfile;
}

async function addProfile(req, res) {
  const userId = req.user.id;
  const { platform, profileUrl } = req.body;

  if (!platform || !profileUrl) {
    return res.status(400).json({ error: 'platform and profileUrl are required' });
  }

  try {
    await ensureStudentProfile(userId);
  } catch (err) {
    console.error('[ProfileController] ensureStudentProfile error:', err);
    return res.status(500).json({ error: 'Failed to initialize student profile' });
  }

  const service = PLATFORM_SERVICES[platform];
  if (!service) {
    return res.status(400).json({ error: 'Unsupported platform' });
  }

  let username = null;
  try {
    if (platform === 'codestudio') {
      username = service.extractUsernameFromUrl(profileUrl);
    } else {
      username = service.extractUsernameFromUrl(profileUrl);
    }
  } catch (_err) {
    return res.status(400).json({ error: 'Invalid profile URL' });
  }

  if (!username) {
    return res.status(400).json({ error: 'Could not extract username from URL' });
  }

  const token = generateVerificationToken();

  try {
    const { data, error } = await supabaseServiceClient
      .from('coding_profiles')
      .upsert(
        {
          student_id: userId,
          platform,
          handle: username,
          profile_url: profileUrl,
          is_verified: false,
          verification_code: token,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'student_id,platform' }
      )
      .select('*')
      .maybeSingle();

    if (error) throw error;

    return res.json({
      profile: data,
      verificationToken: token,
      instructions: 'Paste this token into your profile bio/about section, then call /api/profile/verify.'
    });
  } catch (err) {
    console.error('[ProfileController] addProfile error:', err);
    return res.status(500).json({ error: 'Failed to add profile' });
  }
}

async function verifyProfile(req, res) {
  const userId = req.user.id;
  const { platform } = req.body;

  if (!platform) {
    return res.status(400).json({ error: 'platform is required' });
  }

  const service = PLATFORM_SERVICES[platform];
  if (!service || !service.verifyProfile) {
    return res.status(400).json({ error: 'Unsupported platform' });
  }

  try {
    const { data: profile, error: profileError } = await supabaseServiceClient
      .from('coding_profiles')
      .select('*')
      .eq('student_id', userId)
      .eq('platform', platform)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found for this platform' });
    }

    const token = profile.verification_code;
    if (!token) {
      return res.status(400).json({ error: 'No verification token found, please re-add the profile' });
    }

    let verificationResult;
    if (platform === 'codestudio') {
      verificationResult = await service.verifyProfile(profile.profile_url, token);
    } else {
      verificationResult = await service.verifyProfile(profile.handle, token);
    }

    if (!verificationResult.verified) {
      return res.status(400).json({ error: 'Verification token not found on profile' });
    }

    // After verification, immediately fetch and save stats
    let stats = {};
    try {
      stats = await service.fetchStats(platform === 'codestudio' ? profile.profile_url : profile.handle);
    } catch (statsErr) {
      console.warn(`[ProfileController] Failed to fetch stats for ${platform} after verification:`, statsErr);
    }

    const { data: updated, error: updateError } = await supabaseServiceClient
      .from('coding_profiles')
      .update({
        is_verified: true,
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', profile.id)
      .select('*')
      .maybeSingle();

    if (updateError) throw updateError;

    // Update coding_stats table
    if (Object.keys(stats).length > 0) {
      await supabaseServiceClient
        .from('coding_stats')
        .upsert({
          student_id: userId,
          platform,
          total_solved: stats.total_solved || 0,
          easy_solved: stats.easy || 0,
          medium_solved: stats.medium || 0,
          hard_solved: stats.hard || 0,
          rating: stats.rating || null,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'student_id,platform' });
    }

    return res.json({ profile: updated, stats });
  } catch (err) {
    console.error('[ProfileController] verifyProfile error:', err);
    return res.status(500).json({ error: 'Failed to verify profile' });
  }
}

async function getStats(req, res) {
  const userId = req.user.id;

  try {
    const { data: profiles, error: profilesError } = await supabaseServiceClient
      .from('coding_profiles')
      .select('*')
      .eq('student_id', userId);
    if (profilesError) throw profilesError;

    const { data: stats, error: statsError } = await supabaseServiceClient
      .from('coding_stats')
      .select('*')
      .eq('student_id', userId);
    if (statsError) throw statsError;

    return res.json({ profiles: profiles || [], stats: stats || [] });
  } catch (err) {
    console.error('[ProfileController] getStats error:', err);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

async function deleteProfile(req, res) {
  const userId = req.user.id;
  const { platform } = req.body;

  if (!platform) {
    return res.status(400).json({ error: 'platform is required' });
  }

  try {
    const { error } = await supabaseServiceClient
      .from('coding_profiles')
      .delete()
      .eq('student_id', userId)
      .eq('platform', platform);

    if (error) throw error;

    return res.json({ success: true });
  } catch (err) {
    console.error('[ProfileController] deleteProfile error:', err);
    return res.status(500).json({ error: 'Failed to delete profile' });
  }
}

module.exports = {
  addProfile,
  verifyProfile,
  getStats,
  deleteProfile
};

