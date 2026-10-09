const SUPABASE_URL = "https://xildqtmymcsmnbfkgbsk.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpbGRxdG15bWNzbW5iZmtnYnNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NzY1NjgsImV4cCI6MjA5MjI1MjU2OH0.EMVBgjepQqqQB4r8_TZ3K_wLxdLf7cXpBSUGbCvra8E";

const supabaseClient = window.supabase ? window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
) : null;

