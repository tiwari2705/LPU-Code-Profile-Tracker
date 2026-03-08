const axios = require('axios');

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(/interviewbit\.com\/profile\/([^/?#]+)/i);
  if (match) return match[1];

  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }
  return trimmed;
}

async function verifyProfile(username, token) {
  const url = `https://www.interviewbit.com/profile/${encodeURIComponent(username)}`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const verified = html.includes(token);
  return { verified, raw: html };
}

async function fetchStats(_username) {
  // Implement detailed InterviewBit scraping as needed.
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

