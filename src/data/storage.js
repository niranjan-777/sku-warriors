import { INITIAL_CMS_DATA } from './defaults';
import { CAMPUS_RANKS } from '../game/types';

const STORAGE_KEY = 'sku_warriors_cms_v3';
const DEV_SESSION_KEY = 'sku_warriors_dev_unlocked';
const PROFILE_KEY = 'sku_warriors_player_profile_v1';

export function normalizeCmsData(parsed) {
  if (!parsed || typeof parsed !== 'object') return structuredClone(INITIAL_CMS_DATA);
  const mergedFighters = Array.isArray(parsed.fighters) && parsed.fighters.length > 0
    ? parsed.fighters.map((f, idx) => ({
        ...(INITIAL_CMS_DATA.fighters[idx % INITIAL_CMS_DATA.fighters.length] || INITIAL_CMS_DATA.fighters[0]),
        ...f,
      }))
    : structuredClone(INITIAL_CMS_DATA.fighters);

  return {
    version: 3,
    settings: { ...INITIAL_CMS_DATA.settings, ...(parsed.settings || {}) },
    referee: {
      ...structuredClone(INITIAL_CMS_DATA.referee),
      ...(parsed.referee || {}),
      audio: {
        ...structuredClone(INITIAL_CMS_DATA.referee.audio),
        ...(parsed.referee?.audio || {}),
      },
    },
    fighters: mergedFighters,
    themes: Array.isArray(parsed.themes) && parsed.themes.length > 0
      ? parsed.themes
      : structuredClone(INITIAL_CMS_DATA.themes),
    moves: Array.isArray(parsed.moves) && parsed.moves.length > 0
      ? parsed.moves
      : structuredClone(INITIAL_CMS_DATA.moves),
    vfx: Array.isArray(parsed.vfx) && parsed.vfx.length > 0
      ? parsed.vfx
      : structuredClone(INITIAL_CMS_DATA.vfx),
  };
}

export function loadCmsData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_CMS_DATA);
    return normalizeCmsData(JSON.parse(raw));
  } catch (err) {
    console.warn('Failed to load CMS data, using defaults:', err);
    return structuredClone(INITIAL_CMS_DATA);
  }
}

export async function fetchPublishedGameData() {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return null;
    const res = await fetch('./game-data.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json || !Array.isArray(json.fighters)) return null;
    return normalizeCmsData(json);
  } catch {
    return null;
  }
}

export function getCmsPayloadSizeKB(data) {
  try {
    const bytes = new Blob([JSON.stringify(data)]).size;
    return Math.round((bytes / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}

export function saveCmsData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save CMS data:', err);
    return {
      ok: false,
      error: 'Browser storage quota reached. Export game-data.json or remove heavy raw audio clips.',
    };
  }
}

export function resetCmsData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return structuredClone(INITIAL_CMS_DATA);
}

export function exportCmsJson(data, filename = 'game-data.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ================= PLAYER PROGRESSION (COINS, XP, RANKS, SUPER STYLES) =================
const DEFAULT_PROFILE = {
  coins: 200,
  xp: 0,
  wins: 0,
  matches: 0,
  streak: 0,
  unlockedStyles: ['style-default'],
  equippedStyleId: 'style-default',
  completedMuddas: [],
};

export function loadPlayerProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const p = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...p,
      unlockedStyles: Array.isArray(p.unlockedStyles) ? p.unlockedStyles : ['style-default'],
      completedMuddas: Array.isArray(p.completedMuddas) ? p.completedMuddas : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function savePlayerProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
  return profile;
}

export function getRankForXp(xp = 0) {
  let current = CAMPUS_RANKS[0];
  let next = null;
  for (let i = 0; i < CAMPUS_RANKS.length; i += 1) {
    if (xp >= CAMPUS_RANKS[i].minXp) {
      current = CAMPUS_RANKS[i];
      next = CAMPUS_RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

export function recordMatchOutcome(profile, { won, bonusCoins = 0, muddaId = null }) {
  const earnedCoins = (won ? 75 : 25) + (won ? bonusCoins : 0);
  const earnedXp = won ? 95 : 30;
  const completedMuddas = muddaId && won && !profile.completedMuddas.includes(muddaId)
    ? [...profile.completedMuddas, muddaId]
    : profile.completedMuddas;

  const updated = {
    ...profile,
    coins: profile.coins + earnedCoins,
    xp: profile.xp + earnedXp,
    wins: profile.wins + (won ? 1 : 0),
    matches: profile.matches + 1,
    streak: won ? profile.streak + 1 : 0,
    completedMuddas,
  };
  savePlayerProfile(updated);
  return { updated, earnedCoins, earnedXp };
}

// ================= DEVELOPER AUTH =================
export function isDevSessionUnlocked() {
  try {
    return sessionStorage.getItem(DEV_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function unlockDevSession(inputCode, expectedCode = 'SKU777') {
  const cleanInput = String(inputCode || '').trim();
  const cleanExpected = String(expectedCode || 'SKU777').trim();
  if (cleanInput && cleanInput === cleanExpected) {
    try {
      sessionStorage.setItem(DEV_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    return true;
  }
  return false;
}

export function lockDevSession() {
  try {
    sessionStorage.removeItem(DEV_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function compressImageFile(file, maxWidth = 960, maxHeight = 540, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function readAudioFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 1.5 * 1024 * 1024) {
      reject(new Error('Keep audio clips under 1.5 MB so your custom roster stays fast & compact.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read audio file'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
