require('dotenv').config();
const cron = require('node-cron');
const { runDailyStatsSync } = require('../workers/statsSyncWorker');

console.log('[Cron] Starting daily stats sync scheduler...');

// 0 4 * * *  -> every day at 4 AM
cron.schedule('0 4 * * *', async () => {
  console.log('[Cron] Running daily stats sync...');
  try {
    await runDailyStatsSync();
    console.log('[Cron] Daily stats sync completed.');
  } catch (err) {
    console.error('[Cron] Daily stats sync failed:', err.message);
  }
});

console.log('[Cron] Schedules registered.');

