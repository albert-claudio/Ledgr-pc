import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type Body = {
  appid?: number;
  appids?: number[];
  from_recent?: boolean;
  limit?: number;
  upsert_user_games?: boolean;
  status?: "playing" | "completed" | "paused" | "dropped" | "wishlist";
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

// Use internal 'igdb' Edge Function (auto-renew Twitch token)

const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const respondError = (code: string, message: string, status = 400) => respond({ error: code, message }, status);

async function igdbQueryViaFunction(supabase: ReturnType<typeof createClient>, endpoint: string, query: string) {
  const { data, error } = await supabase.functions.invoke("igdb", { body: { endpoint, body: query } });
  if (error) {
    const ctx = (error as any)?.message || (error as any)?.context?.error || "unknown";
    throw new Error(`IGDB function error: ${ctx}`);
  }
  return data as any;
}

// No direct IGDB fallback; rely solely on 'igdb' function

async function mapSingleApp(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  appid: number,
  upsertUserGame: boolean,
  status: Body["status"],
) {
  // 1) Resolve IGDB game id via external_games, fallback to websites.url
  let igdbId: number | null = null;
  let matchMethod: 'external_games' | 'website' | null = null;
  
  try {
    const extRows = await igdbQueryViaFunction(
      supabase,
      "external_games",
      `fields game,uid,category; where uid = "${appid}" & category = 1; limit 1;`,
    );
    const ext = Array.isArray(extRows) ? extRows[0] : null;
    if (ext?.game) {
      igdbId = Number(ext.game);
      matchMethod = 'external_games';
    }
  } catch (_) { /* ignore and try websites */ }
  
  if (!igdbId) {
    const gRows = await igdbQueryViaFunction(
      supabase,
      "games",
      `fields id,name,cover.image_id,websites.url; where websites.url ~ *"store.steampowered.com/app/${appid}"*; limit 1;`,
    );
    const g = Array.isArray(gRows) ? gRows[0] : null;
    if (g?.id) {
      igdbId = Number(g.id);
      matchMethod = 'website';
    }
  }
  
  if (!igdbId) {
    return { appid, mapped: false, reason: "not_found" };
  }

  // 2) Save mapping to steam_igdb_mappings for future use
  const confidence = matchMethod === 'external_games' ? 95 : 80;
  const nowIso = new Date().toISOString();
  
  try {
    await supabase
      .from("steam_igdb_mappings")
      .upsert(
        { 
          steam_appid: appid, 
          igdb_id: igdbId,
          confidence: confidence,
          last_verified_at: nowIso
        },
        { onConflict: "steam_appid" }
      );
    console.log(`[steam_map_igdb] Saved mapping: Steam ${appid} → IGDB ${igdbId} (confidence: ${confidence})`);
  } catch (e: any) {
    console.error(`[steam_map_igdb] Failed to save mapping:`, e.message);
    // Continue anyway - mapping save is not critical
  }


  // 2) Fetch game details to capture cover and name
  const detailsRows: any[] = await igdbQueryViaFunction(supabase, "games", `fields id,name,cover.image_id; where id = ${igdbId}; limit 1;`);
  const d = Array.isArray(detailsRows) ? detailsRows[0] : null;
  const name: string = d?.name || `IGDB ${igdbId}`;
  const coverId: string | null = (d?.cover?.image_id as string | undefined) || null;

  // 3) Upsert into games by igdb_id
  const { data: gameRow, error: gameErr } = await supabase
    .from("games")
    .upsert({ igdb_id: igdbId, name, cover_image_id: coverId }, { onConflict: "igdb_id" })
    .select("id, igdb_id")
    .single();
  if (gameErr) throw gameErr;
  const gameId = (gameRow as any)?.id as number;

  // 4) Optionally, create/update user_games row for this game (enrich with Steam play history)
  if (upsertUserGame) {
    let minutes = 0;
    let lastSession: string | null = null;
    try {
      const { data: sg } = await supabase
        .from("steam_user_games")
        .select("playtime_forever, last_played")
        .eq("profile_id", userId)
        .eq("steam_appid", appid)
        .maybeSingle();
      minutes = Number((sg as any)?.playtime_forever ?? 0) || 0;
      lastSession = (sg as any)?.last_played ?? null;
    } catch {}
    const { error: ugErr } = await supabase
      .from("user_games")
      .upsert({ profile_id: userId, game_id: gameId, status: status || "playing", minutes_played: minutes, last_session_at: lastSession }, { onConflict: "profile_id,game_id" });
    if (ugErr) throw ugErr;
  }

  // 5) Return mapped info
  return { appid, mapped: true, igdb_id: igdbId, game_id: gameId, name, cover_image_id: coverId };
}

serve(async (req) => {
  if (req.method !== "POST") return respondError("method_not_allowed", "Use POST", 405);

  // IGDB credentials are managed by the dedicated 'igdb' function.
  // This function should not reference IGDB_CLIENT_ID/IGDB_ACCESS_TOKEN directly.

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  let body: Body = {} as any;
  try { if (req.headers.get("content-type")?.includes("application/json")) body = await req.json(); } catch {}

  let userId: string | null = null;
  const { data: { user } } = await supabase.auth.getUser();
  
  if (user) {
    userId = user.id;
  } else if ((body as any).profile_id) {
    // Admin override (internal call)
    userId = (body as any).profile_id;
    console.log(`[steam_map_igdb] Admin override for profile ${userId}`);
  }

  if (!userId) return respondError("not_authenticated", "Faça login para mapear jogos.", 401);

  const upsertUserGame = !!body?.upsert_user_games;
  const status = (body?.status as Body["status"]) || "playing";
  const limit = Math.max(1, Math.min(50, Number(body?.limit) || 12));

  let appids: number[] = [];
  if (Array.isArray(body?.appids) && body!.appids!.length > 0) {
    appids = (body!.appids! as any[]).map((x) => Number(x)).filter(Number.isFinite);
  } else if (Number.isFinite(body?.appid)) {
    appids = [Number(body!.appid!)];
  } else if (body?.from_recent) {
    const { data: rows, error } = await supabase
      .from("steam_user_games")
      .select("steam_appid, playtime_forever, last_played")
      .eq("profile_id", userId)
      .gt("playtime_forever", 0)
      .order("last_played", { ascending: false, nullsFirst: false })
      .limit(limit);
    if (error) return respondError("db_error", "Erro ao carregar jogos recentes da Steam.", 500);
    appids = Array.from(new Set((rows || []).map((r: any) => Number(r.steam_appid)).filter(Number.isFinite)));
  } else {
    return respondError("invalid_request", "Informe 'appid', 'appids' ou 'from_recent'.", 400);
  }

  if (appids.length === 0) return respond({ mapped: [] });

  const results: any[] = [];
  for (const appid of appids) {
    try {
      const mapped = await mapSingleApp(supabase, userId, appid, upsertUserGame, status);
      results.push(mapped);
      // Tiny delay to be gentle with IGDB
      await new Promise((r) => setTimeout(r, 150));
    } catch (e: any) {
      console.error("[steam_map_igdb] map error", { appid, message: e?.message });
      results.push({ appid, mapped: false, reason: "error", message: e?.message || "unknown" });
    }
  }

  return respond({ mapped: results });
});
