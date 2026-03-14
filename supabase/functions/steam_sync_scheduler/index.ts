import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// TEST MODE: 4 minutes
const SYNC_INTERVAL_MINUTES = 4;

const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

serve(async (req) => {
  // Verify if called from Cron (optional, but good practice)
  // For now, we assume it's protected by internal network or key if exposed
  
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  // 1. Get all steam accounts that are not currently processing
  // We want accounts where last_full_library_sync_at is older than X minutes
  // OR is null (never synced)
  
  const now = new Date();
  const cutoff = new Date(now.getTime() - SYNC_INTERVAL_MINUTES * 60000);
  
  // Fetch accounts that need sync
  // Note: This query might be heavy if there are many users. 
  // Ideally we should paginate or use a specific query for "due" jobs.
  const { data: accounts, error } = await supabase
    .from("steam_accounts")
    .select("profile_id, last_full_library_sync_at, status")
    .neq("status", "processing") // Don't interrupt processing ones
    .or(`last_full_library_sync_at.is.null,last_full_library_sync_at.lt.${cutoff.toISOString()}`)
    .limit(50); // Process in batches of 50 to avoid timeouts

  if (error) {
    console.error("Error fetching accounts:", error);
    return respond({ error: error.message }, 500);
  }

  if (!accounts || accounts.length === 0) {
    return respond({ message: "No accounts to sync." });
  }

  console.log(`Found ${accounts.length} accounts to sync.`);
  const results = [];

  for (const acc of accounts) {
    // Check if there is already a pending job to avoid duplicates
    const { data: existingJob } = await supabase
      .from("steam_sync_jobs")
      .select("id")
      .eq("profile_id", acc.profile_id)
      .eq("stage", "library")
      .in("status", ["pending", "processing"])
      .maybeSingle();

    if (existingJob) {
      console.log(`Skipping ${acc.profile_id} - job ${existingJob.id} already pending/processing`);
      continue;
    }

    // Create new job
    const { data: job, error: jobErr } = await supabase
      .from("steam_sync_jobs")
      .insert({
        profile_id: acc.profile_id,
        stage: "library",
        status: "pending",
        progress: 0,
        detail: "scheduled background sync"
      })
      .select("id")
      .single();

    if (jobErr) {
      console.error(`Failed to create job for ${acc.profile_id}:`, jobErr);
      continue;
    }

    // Trigger worker
    // We use invoke with the Service Role Key so the worker knows it's an admin call
    // and we pass profile_id in the body
    try {
      // We don't await the result to process others faster, 
      // but we should catch immediate errors.
      // Actually, for a cron job, it's better to await or use a queue. 
      // Since we have a limit of 50, we can await slightly or just fire and forget.
      // Let's fire and forget but log.
      supabase.functions.invoke("steam_sync_worker", {
        body: { profile_id: acc.profile_id, limitJobs: 1 }
      }).then(({ error }) => {
        if (error) console.error(`Worker invocation failed for ${acc.profile_id}:`, error);
      });
      
      results.push({ profile_id: acc.profile_id, job_id: job.id });
    } catch (e) {
      console.error(`Failed to invoke worker for ${acc.profile_id}:`, e);
    }
  }

  return respond({ 
    message: `Scheduled ${results.length} jobs`, 
    results 
  });
});
