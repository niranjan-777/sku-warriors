import { INITIAL_CMS_DATA } from './defaults';

const STORAGE_KEY = 'sku_warriors_cms_v1';

export function loadCmsData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_CMS_DATA);
    const parsed = JSON.parse(raw);
    return {
      version: parsed.version || 1,
      settings: { ...INITIAL_CMS_DATA.settings, ...(parsed.settings || {}) },
      fighters: Array.isArray(parsed.fighters) && parsed.fighters.length > 0 ? parsed.fighters : structuredClone(INITIAL_CMS_DATA.fighters),
      themes: Array.isArray(parsed.themes) && parsed.themes.length > 0 ? parsed.themes : structuredClone(INITIAL_CMS_DATA.themes),
      moves: Array.isArray(parsed.moves) && parsed.moves.length > 0 ? parsed.moves : structuredClone(INITIAL_CMS_DATA.moves),
      vfx: Array.isArray(parsed.vfx) && parsed.vfx.length > 0 ? parsed.vfx : structuredClone(INITIAL_CMS_DATA.vfx),
    };
  } catch (err) {
    console.warn('Failed to load CMS data, using defaults:', err);
    return structuredClone(INITIAL_CMS_DATA);
  }
}

export function saveCmsData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save CMS data (possibly storage quota exceeded):', err);
    return {
      ok: false,
      error: 'Browser storage is full. Try using smaller compressed images/audio clips or export JSON backup.',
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

export function exportCmsJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sku-warriors-cms-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Compress an uploaded image to a crisp data URL so it saves smoothly inside localStorage
 * and transfers cleanly over Socket.IO multiplayer rooms.
 */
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
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng && maxWidth <= 320 ? 'image/png' : 'image/jpeg', quality));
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
