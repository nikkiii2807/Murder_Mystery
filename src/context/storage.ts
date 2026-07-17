// ============================================================
// Persistent account storage for SQL Detective Academy
// ------------------------------------------------------------
// All detective profiles + their progress live in localStorage under a single
// versioned key. This module is the ONE place that touches localStorage, so
// persistence stays consistent and testable. It also transparently migrates
// data saved by the older ad-hoc format (`sql_detective_profiles`).
// ============================================================

import type { PlayerState, InvestigationState } from '../types/game';

const STORE_KEY = 'sql_detective_v2';
const OLD_PROFILES_KEY = 'sql_detective_profiles';
const OLD_CURRENT_KEY = 'sql_detective_current_name';

export interface Account {
  name: string;
  pinHash: string | null; // null = no PIN required to sign in
  avatar: string; // emoji badge
  player: PlayerState;
  investigation: InvestigationState | null;
}

export interface Store {
  version: 2;
  currentUser: string | null; // name of the auto-login account
  accounts: Record<string, Account>;
}

/** Compact summary used to render the account picker. */
export interface AccountSummary {
  name: string;
  avatar: string;
  xp: number;
  rank: string;
  solvedCount: number;
  hasPin: boolean;
  lastPlayedAt: string;
}

export const AVATAR_CHOICES = [
  '🕵️', '🕵️‍♀️', '👮', '👮‍♀️', '🦉', '🐺', '🦅', '🐍',
  '🎩', '🧣', '🔦', '🗝️', '🧠', '⚖️', '🐈‍⬛', '🦊',
];

function emptyStore(): Store {
  return { version: 2, currentUser: null, accounts: {} };
}

/**
 * Lightweight, non-cryptographic hash. This is client-side obfuscation for a
 * learning game — NOT real security. It just avoids storing the PIN verbatim.
 */
export function hashPin(pin: string): string {
  let h = 2166136261;
  const s = 'ravenwood:' + pin;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Build a store from the legacy `sql_detective_profiles` format, if present. */
function migrateLegacy(): Store {
  const store = emptyStore();
  try {
    const oldRaw = localStorage.getItem(OLD_PROFILES_KEY);
    if (oldRaw) {
      const profiles = JSON.parse(oldRaw) as Record<
        string,
        { player: PlayerState; investigation: InvestigationState | null }
      >;
      for (const name of Object.keys(profiles)) {
        const p = profiles[name];
        if (!p || !p.player) continue;
        store.accounts[name] = {
          name,
          pinHash: null,
          avatar: '🕵️',
          player: p.player,
          investigation: p.investigation ?? null,
        };
      }
    }
    const oldCurrent = localStorage.getItem(OLD_CURRENT_KEY);
    if (oldCurrent && store.accounts[oldCurrent]) {
      store.currentUser = oldCurrent;
    }
  } catch (e) {
    console.warn('Legacy save migration failed:', e);
  }
  return store;
}

/** Load the store, migrating legacy data on first run. Always returns a valid store. */
export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.accounts) {
        return {
          version: 2,
          currentUser: parsed.currentUser ?? null,
          accounts: parsed.accounts,
        };
      }
    }
  } catch (e) {
    console.warn('Failed to read save store:', e);
  }
  // No v2 store yet — attempt legacy migration and persist the result.
  const migrated = migrateLegacy();
  saveStore(migrated);
  return migrated;
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) {
    console.warn('Failed to persist save store:', e);
  }
}

export function summarize(accounts: Record<string, Account>): AccountSummary[] {
  return Object.values(accounts)
    .map(a => ({
      name: a.name,
      avatar: a.avatar,
      xp: a.player.xp,
      rank: a.player.rank,
      solvedCount: a.player.solvedCases.length,
      hasPin: a.pinHash !== null,
      lastPlayedAt: a.player.lastPlayedAt,
    }))
    .sort((x, y) => (y.lastPlayedAt > x.lastPlayedAt ? 1 : -1));
}
