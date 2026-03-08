const axios = require('axios');
const cheerio = require('cheerio');

function extractUsernameFromUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(/codechef\.com\/users\/([^/?#]+)/i);
  if (match) return match[1];

  if (trimmed.includes('/')) {
    const segments = trimmed.split('/').filter(s => s && !s.includes('.') && !['users', 'profile', 'user'].includes(s.toLowerCase()));
    if (segments.length > 0) return segments[segments.length - 1];
  }
  return trimmed;
}

async function verifyProfile(username, token) {
  const url = `https://www.codechef.com/users/${encodeURIComponent(username)}`;
  const res = await axios.get(url, { timeout: 10000 });
  const html = res.data || '';
  const verified = html.includes(token);
  return { verified, raw: html };
}

async function fetchStats(username) {
  const url = `https://www.codechef.com/users/${encodeURIComponent(username)}`;
  const res = await axios.get(url, { timeout: 10000 });
  const $ = cheerio.load(res.data || '');

  const ratingText = $('.rating-number').first().text().trim();
  const rating = ratingText ? Number(ratingText) || null : null;

  const stars = $('.rating-star').first().text().trim() || null;

  let globalRank = null;
  let countryRank = null;
  $('.rating-ranks li').each((_, el) => {
    const text = $(el).text();
    if (text.includes('Global')) {
      const m = text.match(/(\d+)/);
      globalRank = m ? Number(m[1]) : null;
    } else if (text.includes('Country')) {
      const m = text.match(/(\d+)/);
      countryRank = m ? Number(m[1]) : null;
    }
  });

  const solvedText = $('.rating-data-section.problems-solved h3').first().text().trim();
  const totalSolved = solvedText.match(/\((?:\d+)\)/) ? Number(solvedText.match(/\((\d+)\)/)[1]) : null;

  return {
    total_solved: totalSolved,
    easy: null,
    medium: null,
    hard: null,
    rating,
    rank: globalRank ?? null,
    meta: {
      stars,
      countryRank
    }
  };
}

module.exports = {
  extractUsernameFromUrl,
  verifyProfile,
  fetchStats
};

