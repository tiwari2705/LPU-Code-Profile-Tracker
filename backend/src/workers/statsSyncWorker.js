const { supabaseServiceClient } = require('../supabaseClient');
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

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function syncStatsForProfile(profile) {
  const service = PLATFORM_SERVICES[profile.platform];
  if (!service || !service.fetchStats) return null;

  const syncStart = new Date().toISOString();
  let status = 'failed';
  let errorMessage = null;

  try {
    let stats;
    if (profile.platform === 'codestudio') {
      stats = await service.fetchStats(profile.profile_url);
    } else {
      stats = await service.fetchStats(profile.username || profile.handle);
    }

    const { error: upsertError } = await supabaseServiceClient.from('coding_stats').upsert(
      {
        student_id: profile.student_id,
        platform: profile.platform,
        total_solved: stats.total_solved ?? null,
        easy_solved: stats.easy ?? null,
        medium_solved: stats.medium ?? null,
        hard_solved: stats.hard ?? null,
        rating: stats.rating ?? null,
        // using rank column generically; additional meta can be stored in topic_breakdown if needed
        last_synced_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { onConflict: 'student_id,platform' }
    );

    if (upsertError) {
      throw upsertError;
    }

    status = 'success';
  } catch (err) {
    errorMessage = err.message;
  }

  const syncEnd = new Date().toISOString();
  const { error: logError } = await supabaseServiceClient.from('sync_logs').insert({
    student_id: profile.student_id,
    platform: profile.platform,
    started_at: syncStart,
    finished_at: syncEnd,
    status,
    error_message: errorMessage
  });
  if (logError) {
    // silent failure for logging
  }

  return { status, errorMessage };
}

async function runDailyStatsSync() {
  const { data: profiles, error } = await supabaseServiceClient
    .from('coding_profiles')
    .select('id, student_id, platform, handle:handle, username:handle, profile_url, is_verified')
    .eq('is_verified', true);

  if (error) {
    console.error('[StatsSyncWorker] Error loading profiles:', error);
    throw error;
  }

  const allProfiles = profiles || [];
  let processed = 0;

  for (const profile of allProfiles) {
    await syncStatsForProfile(profile);
    processed += 1;
    await delay(1000); // 1 request per second
  }

  console.log(`[StatsSyncWorker] Completed daily sync for ${processed} profiles.`);
  return { processed };
}

module.exports = {
  runDailyStatsSync
};

