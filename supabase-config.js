// =========================================================================
// SUPABASE CLIENT CONFIGURATION
// =========================================================================
// Replace these with your actual Supabase Project URL and Anon/Public Key.
// You can get these from your Supabase Dashboard -> Project Settings -> API.

const SUPABASE_URL = 'https://qqrucxjrwnbmzbmvkfvz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2Q9954azh704N8H-bEkvSA_GyudcKOY';

// Initialize Supabase Client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);