const axios = require('axios');

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(/geeksforgeeks\.org\/user\/([^/?#]+)/i);
  if (match) return match[1];

  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['users', 'u', 'profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }
  return trimmed;
}

async function verifyProfile(username, token) {
  const url = `https://www.geeksforgeeks.org/user/${encodeURIComponent(username)}/`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const verified = html.includes(token);
  return { verified, raw: html };
}

async function fetchStats(username) {
  const url = `https://www.geeksforgeeks.org/user/${encodeURIComponent(username)}/`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const cheerio = require('cheerio');
  const $ = cheerio.load(html);

  const solvedText = $('.scoreCard_head_left--score').first().text().trim();
  const total_solved = solvedText ? Number(solvedText) : null;

  const rankText = $('.rankNum').text().trim();
  const rank = rankText ? Number(rankText) : null;

  return {
    total_solved,
    easy: null,
    medium: null,
    hard: null,
    rating: null,
    rank: rank
  };
}

module.exports = {
  extractUsernameFromUrl,
  verifyProfile,
  fetchStats
};

