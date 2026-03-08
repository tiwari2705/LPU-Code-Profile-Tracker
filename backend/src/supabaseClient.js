require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.warn('SUPABASE_URL is not set. Supabase client will not work correctly.');
}

const supabaseClient = createClient(supabaseUrl, supabaseAnonKey || '', {
  auth: { persistSession: false }
});

const supabaseServiceClient = createClient(supabaseUrl, supabaseServiceRoleKey || supabaseAnonKey || '', {
  auth: { persistSession: false }
});

module.exports = {
  supabaseClient,
  supabaseServiceClient
};

