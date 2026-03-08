const axios = require('axios');

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(/codeforces\.com\/profile\/([^/?#]+)/i);
  if (match) return match[1];

  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }
  return trimmed;
}

async function verifyProfile(username, token) {
  const url = `https://codeforces.com/profile/${encodeURIComponent(username)}`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const verified = html.includes(token);
  return { verified, raw: html };
}

async function fetchStats(username) {
  const [userRes, statusRes] = await Promise.all([
    axios.get(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(username)}`, { timeout: 10000 }),
    axios.get(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(username)}`, { timeout: 10000 })
  ]);

  if (userRes.data.status !== 'OK' || !userRes.data.result?.length) {
    throw new Error('Codeforces user not found');
  }

  const u = userRes.data.result[0];
  const submissions = statusRes.data.result || [];

  // Count unique solved problems
  const solved = new Set();
  submissions.forEach(sub => {
    if (sub.verdict === 'OK') {
      solved.add(`${sub.problem.contestId}-${sub.problem.index}`);
    }
  });

  return {
    total_solved: solved.size,
    easy: null, // CF doesn't have a simple easy/med/hard split like LeetCode
    medium: null,
    hard: null,
    rating: u.rating ?? null,
    rank: u.rank ?? null
  };
}

module.exports = {
  extractUsernameFromUrl,
  verifyProfile,
  fetchStats
};

