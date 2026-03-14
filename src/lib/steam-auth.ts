import { buildAppUrl, getSupabaseConfigError, supabase } from './supabase';

const STEAM_STATE_KEY = 'ledgr:steam-auth-state';

type SteamState = {
  state: string;
  createdAt: number;
};

function getClient() {
  if (!supabase) throw new Error(getSupabaseConfigError());
  return supabase;
}

export function saveSteamAuthState(state: string) {
  if (typeof window === 'undefined') return;
  const payload: SteamState = { state, createdAt: Date.now() };
  window.sessionStorage.setItem(STEAM_STATE_KEY, JSON.stringify(payload));
}

export function getSteamAuthState() {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(STEAM_STATE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as SteamState;
  } catch {
    return null;
  }
}

export function clearSteamAuthState() {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(STEAM_STATE_KEY);
}

export async function beginSteamAuthFlow() {
  const client = getClient();
  const redirectTo = buildAppUrl('/steam-auth');
  const { data, error } = await client.functions.invoke('steam_openid', {
    body: { action: 'start', redirectTo },
  });

  if (error) throw error;
  if (!data?.url || !data?.state) {
    throw new Error('Nao foi possivel iniciar o login com Steam.');
  }

  saveSteamAuthState(data.state);
  window.location.assign(data.url);
}

export async function linkSteamAccount(steamid: string) {
  const client = getClient();
  const { data, error } = await client.functions.invoke('steam_link', {
    body: { steamid },
  });

  if (error) throw error;
  return data;
}

export async function startSteamSync(force = false) {
  const client = getClient();
  const { data, error } = await client.functions.invoke('steam_sync_start', {
    body: { force },
  });

  if (error) throw error;
  return data;
}

export async function getSteamSyncStatus(jobId?: number) {
  const client = getClient();
  const { data, error } = await client.functions.invoke('steam_sync_status', {
    body: jobId ? { job_id: jobId } : {},
  });

  if (error) throw error;
  return data;
}
