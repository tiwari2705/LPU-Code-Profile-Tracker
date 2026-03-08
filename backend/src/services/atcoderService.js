const axios = require('axios');

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(/atcoder\.jp\/users\/([^/?#]+)/i);
  if (match) return match[1];

  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['users', 'profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }
  return trimmed;
}

async function verifyProfile(username, token) {
  const url = `https://atcoder.jp/users/${encodeURIComponent(username)}`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const verified = html.includes(token);
  return { verified, raw: html };
}

async function fetchStats(_username) {
  // Implement detailed AtCoder scraping as needed.
  return {
    total_solved: null,
    easy: null,
    medium: null,
    hard: null,
    rating: null,
    rank: null
  };
}

module.exports = {
  extractUsernameFromUrl,
  verifyProfile,
  fetchStats
};

