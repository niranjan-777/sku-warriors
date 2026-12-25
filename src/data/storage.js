import { INITIAL_CMS_DATA } from './defaults';

const STORAGE_KEY = 'sku_warriors_cms_v2';
const DEV_SESSION_KEY = 'sku_warriors_dev_unlocked';

export function normalizeCmsData(parsed) {
  if (!parsed || typeof parsed !== 'object') return structuredClone(INITIAL_CMS_DATA);
  const mergedFighters = Array.isArray(parsed.fighters) && parsed.fighters.length > 0
    ? parsed.fighters.map((f, idx) => ({
        ...(INITIAL_CMS_DATA.fighters[idx % INITIAL_CMS_DATA.fighters.length] || INITIAL_CMS_DATA.fighters[0]),
        ...f,
        photoUrl: '', // 3D FightKaro-style sculpted avatars only (no pasted 2D photo faces)
      }))
    : structuredClone(INITIAL_CMS_DATA.fighters);

  return {
    version: 2,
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

/**
 * Loads published `public/game-data.json` if the developer committed one to GitHub,
 * unless local developer draft overrides exist in localStorage.
 */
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

export function saveCmsData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save CMS data:', err);
    return {
      ok: false,
      error: 'Browser storage is full. Use smaller background/audio files or export game-data.json.',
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
  const cleanPayload = {
    ...data,
    settings: {
      ...data.settings,
    },
  };
  const blob = new Blob([JSON.stringify(cleanPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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

export function compressImageFile(file, maxWidth = 1024, maxHeight = 576, quality = 0.82) {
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
    if (file.size > 2.2 * 1024 * 1024) {
      reject(new Error('Audio clip should be under 2.2 MB for smooth browser storage & room sync.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read audio file'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
