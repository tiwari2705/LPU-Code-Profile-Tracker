const axios = require('axios');

const LEETCODE_GRAPHQL_ENDPOINT = 'https://leetcode.com/graphql';

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();

  // Try pattern matching
  const match = trimmed.match(/leetcode\.com\/(?:u\/)?([^/?#]+)/i);
  if (match) return match[1];

  // If it's a URL, try for the last segment
  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['users', 'u', 'profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }

  // Otherwise treat as handle
  return trimmed;
}

async function fetchLeetCodeProfile(username) {
  const query = `
    query userProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          aboutMe
          ranking
        }
        submitStats {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
    }
  `;

  const res = await axios.post(
    LEETCODE_GRAPHQL_ENDPOINT,
    { query, variables: { username } },
    {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    }
  );

  const data = res.data?.data?.matchedUser;
  if (!data) {
    throw new Error('LeetCode user not found');
  }

  const aboutMe = data.profile?.aboutMe || '';
  const statsArray = data.submitStats?.acSubmissionNum || [];

  const totals = {
    total_solved: 0,
    easy_solved: 0,
    medium_solved: 0,
    hard_solved: 0
  };

  for (const s of statsArray) {
    if (s.difficulty === 'All') {
      totals.total_solved = s.count || 0;
    } else if (s.difficulty === 'Easy') {
      totals.easy_solved = s.count || 0;
    } else if (s.difficulty === 'Medium') {
      totals.medium_solved = s.count || 0;
    } else if (s.difficulty === 'Hard') {
      totals.hard_solved = s.count || 0;
    }
  }

  return {
    aboutMe,
    ...totals,
    ranking: data.profile?.ranking ?? null
  };
}

async function verifyProfile(username, token) {
  const profile = await fetchLeetCodeProfile(username);
  const verified = profile.aboutMe && profile.aboutMe.includes(token);
  return { verified, profile };
}

async function fetchStats(username) {
  const profile = await fetchLeetCodeProfile(username);

  return {
    total_solved: profile.total_solved,
    easy: profile.easy_solved,
    medium: profile.medium_solved,
    hard: profile.hard_solved,
    rating: null,
    rank: profile.ranking ?? null
  };
}

async function syncLeetCodeForAll() {
  const { data: profiles, error } = await require('../supabaseClient').supabaseServiceClient
    .from('coding_profiles')
    .select('student_id, handle')
    .eq('platform', 'leetcode')
    .eq('is_verified', true);

  if (error) throw error;

  const results = { success: 0, failed: 0, errors: [] };

  for (const profile of profiles || []) {
    try {
      const stats = await fetchStats(profile.handle);
      await require('../supabaseClient').supabaseServiceClient
        .from('coding_stats')
        .upsert({
          student_id: profile.student_id,
          platform: 'leetcode',
          total_solved: stats.total_solved || 0,
          easy_solved: stats.easy || 0,
          medium_solved: stats.medium || 0,
          hard_solved: stats.hard || 0,
          rating: stats.rating || null,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'student_id,platform' });
      results.success++;
    } catch (err) {
      results.failed++;
      results.errors.push({ handle: profile.handle, error: err.message });
    }
  }

  return results;
}

module.exports = {
  extractUsernameFromUrl,
  verifyProfile,
  fetchStats,
  syncLeetCodeForAll
};

