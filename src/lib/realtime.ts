import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import mockData from '../data/mockData.json';
import type { BetaFeedbackEntry, LaunchPartyAttendee } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.trim().length > 0 &&
    SUPABASE_ANON_KEY.trim().length > 0,
);

let supabase: SupabaseClient | null = null;
if (isSupabaseConfigured && SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

const CLIENT_ID_KEY = 'erasmate_client_id_v1';
const LOCAL_RSVP_KEY = 'erasmate_launch_rsvps_v1';
const LOCAL_FEEDBACK_KEY = 'erasmate_beta_feedback_v1';
const CHANNEL_NAME = 'erasmate-santander-sync-v1';

export function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing) return existing;
    const generated = `stu-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
    localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return `stu-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function readLocalRsvps(): LaunchPartyAttendee[] {
  try {
    const raw = localStorage.getItem(LOCAL_RSVP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LaunchPartyAttendee[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return mockData.seedLaunchAttendees as LaunchPartyAttendee[];
}

function writeLocalRsvps(list: LaunchPartyAttendee[]) {
  try {
    localStorage.setItem(LOCAL_RSVP_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function readLocalFeedback(): BetaFeedbackEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_FEEDBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BetaFeedbackEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return mockData.seedBetaFeedback as BetaFeedbackEntry[];
}

function writeLocalFeedback(list: BetaFeedbackEntry[]) {
  try {
    localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function broadcastLocal(type: 'rsvp' | 'feedback') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type });
      ch.close();
    }
  } catch {
    // ignore
  }
}

export async function fetchLaunchPartyRsvps(): Promise<LaunchPartyAttendee[]> {
  if (!supabase) {
    return readLocalRsvps();
  }
  try {
    const { data, error } = await supabase
      .from('launch_party_rsvps')
      .select('client_id, name, university, role_type, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error || !data) {
      return readLocalRsvps();
    }

    const mapped: LaunchPartyAttendee[] = data.map((row) => ({
      clientId: row.client_id,
      name: row.name,
      university: row.university,
      roleType: row.role_type,
      createdAt: row.created_at,
    }));

    // Merge with seed attendees only if DB is still completely empty
    if (mapped.length === 0) {
      return mockData.seedLaunchAttendees as LaunchPartyAttendee[];
    }
    return mapped;
  } catch {
    return readLocalRsvps();
  }
}

export async function joinLaunchPartyLive(attendee: {
  name: string;
  university: string;
  roleType: string;
}): Promise<LaunchPartyAttendee[]> {
  const clientId = getOrCreateClientId();
  const entry: LaunchPartyAttendee = {
    clientId,
    name: attendee.name.trim() || 'Student',
    university: attendee.university,
    roleType: attendee.roleType,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    try {
      await supabase.from('launch_party_rsvps').upsert(
        {
          client_id: entry.clientId,
          name: entry.name,
          university: entry.university,
          role_type: entry.roleType,
        },
        { onConflict: 'client_id' },
      );
      return await fetchLaunchPartyRsvps();
    } catch {
      // Fallback to local
    }
  }

  const current = readLocalRsvps().filter((a) => a.clientId !== clientId);
  const next = [entry, ...current];
  writeLocalRsvps(next);
  broadcastLocal('rsvp');
  return next;
}

export async function leaveLaunchPartyLive(): Promise<LaunchPartyAttendee[]> {
  const clientId = getOrCreateClientId();

  if (supabase) {
    try {
      await supabase.from('launch_party_rsvps').delete().eq('client_id', clientId);
      return await fetchLaunchPartyRsvps();
    } catch {
      // Fallback
    }
  }

  const next = readLocalRsvps().filter((a) => a.clientId !== clientId);
  writeLocalRsvps(next);
  broadcastLocal('rsvp');
  return next;
}

export async function fetchBetaFeedback(): Promise<BetaFeedbackEntry[]> {
  if (!supabase) {
    return readLocalFeedback();
  }
  try {
    const { data, error } = await supabase
      .from('beta_feedback')
      .select('client_id, user_name, university, rating, favorite_feature, comment, created_at')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error || !data) {
      return readLocalFeedback();
    }

    const mapped: BetaFeedbackEntry[] = data.map((row) => ({
      clientId: row.client_id,
      userName: row.user_name,
      university: row.university,
      rating: row.rating,
      favoriteFeature: row.favorite_feature as BetaFeedbackEntry['favoriteFeature'],
      comment: row.comment ?? '',
      createdAt: row.created_at,
    }));

    if (mapped.length === 0) {
      return mockData.seedBetaFeedback as BetaFeedbackEntry[];
    }
    return mapped;
  } catch {
    return readLocalFeedback();
  }
}

export async function submitBetaFeedback(payload: {
  userName: string;
  university: string;
  rating: number;
  favoriteFeature: BetaFeedbackEntry['favoriteFeature'];
  comment: string;
}): Promise<BetaFeedbackEntry[]> {
  const clientId = getOrCreateClientId();
  const entry: BetaFeedbackEntry = {
    clientId,
    userName: payload.userName.trim() || 'Student',
    university: payload.university,
    rating: payload.rating,
    favoriteFeature: payload.favoriteFeature,
    comment: payload.comment.trim(),
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    try {
      await supabase.from('beta_feedback').upsert(
        {
          client_id: entry.clientId,
          user_name: entry.userName,
          university: entry.university,
          rating: entry.rating,
          favorite_feature: entry.favoriteFeature,
          comment: entry.comment,
        },
        { onConflict: 'client_id' },
      );
      return await fetchBetaFeedback();
    } catch {
      // Fallback
    }
  }

  const current = readLocalFeedback().filter((f) => f.clientId !== clientId);
  const next = [entry, ...current];
  writeLocalFeedback(next);
  broadcastLocal('feedback');
  return next;
}

export function subscribeToPilotRealtime(handlers: {
  onRsvpsUpdate: (list: LaunchPartyAttendee[]) => void;
  onFeedbackUpdate: (list: BetaFeedbackEntry[]) => void;
}): () => void {
  const cleanups: Array<() => void> = [];

  if (supabase) {
    const channel = supabase
      .channel('erasmate-pilot-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'launch_party_rsvps' },
        () => {
          void fetchLaunchPartyRsvps().then(handlers.onRsvpsUpdate);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'beta_feedback' },
        () => {
          void fetchBetaFeedback().then(handlers.onFeedbackUpdate);
        },
      )
      .subscribe();

    cleanups.push(() => {
      void supabase?.removeChannel(channel);
    });
  } else {
    // Local multi-tab sync so presenter tab + mobile preview tab sync live without keys
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => {
        if (ev.data?.type === 'rsvp') {
          handlers.onRsvpsUpdate(readLocalRsvps());
        } else if (ev.data?.type === 'feedback') {
          handlers.onFeedbackUpdate(readLocalFeedback());
        }
      };
      cleanups.push(() => bc.close());
    }

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === LOCAL_RSVP_KEY) {
        handlers.onRsvpsUpdate(readLocalRsvps());
      } else if (ev.key === LOCAL_FEEDBACK_KEY) {
        handlers.onFeedbackUpdate(readLocalFeedback());
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => window.removeEventListener('storage', onStorage));
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
