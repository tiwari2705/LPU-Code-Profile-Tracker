require('dotenv').config();
const cron = require('node-cron');
const axios = require('axios');

const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';

console.log('Starting cron scheduler...');

// Daily LeetCode sync at 2:00 AM
cron.schedule('0 2 * * *', async () => {
  console.log('[CRON] Running daily LeetCode sync...');
  try {
    await axios.post(
      `${API_BASE_URL}/api/internal/sync/leetcode`,
      {},
      {
        headers: {
          'x-internal-api-key': INTERNAL_API_KEY
        }
      }
    );
    console.log('[CRON] LeetCode sync triggered.');
  } catch (err) {
    console.error('[CRON] Error syncing LeetCode:', err.message);
  }
});

// Weekly leaderboard rebuild
cron.schedule('0 3 * * 1', async () => {
  console.log('[CRON] Rebuilding leaderboards...');
  try {
    await axios.post(
      `${API_BASE_URL}/api/internal/leaderboards/rebuild`,
      {},
      {
        headers: {
          'x-internal-api-key': INTERNAL_API_KEY
        }
      }
    );
    console.log('[CRON] Leaderboard rebuild triggered.');
  } catch (err) {
    console.error('[CRON] Error rebuilding leaderboards:', err.message);
  }
});

console.log('Cron jobs scheduled.');

