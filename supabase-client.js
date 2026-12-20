import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";
export const supabase = createClient("https://etysivmqjtlappnqxrzw.supabase.co", "sb_publishable_uphxxo5va21JPZjaM2LKrQ_jZ__eq9x", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
