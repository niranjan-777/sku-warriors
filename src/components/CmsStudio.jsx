import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Image as ImageIcon,
  Zap,
  Sparkles,
  Settings,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  Volume2,
  Save,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Camera,
  HardDrive,
} from 'lucide-react';
import {
  AUDIO_EVENTS,
  REFEREE_AUDIO_EVENTS,
  GENDERS,
  BODY_BUILDS,
  FACE_SHAPES,
  HAIR_STYLES,
  FACIAL_HAIR_STYLES,
  OUTFIT_STYLES,
  ACCESSORY_OPTIONS,
  PROP_OPTIONS,
  THEME_FILTERS,
  WEATHER_OPTIONS,
} from '../game/types';
import {
  compressImageFile,
  readAudioFileAsDataUrl,
  exportCmsJson,
  normalizeCmsData,
  getCmsPayloadSizeKB,
} from '../data/storage';
import { buildPhoto3DCaricature, readFileAsDataUrl } from '../game/photoCaricature';
import { soundEngine } from '../audio/soundEngine';
import ArenaPreviewCanvas from './ArenaPreviewCanvas';
import Avatar3DPreview from './Avatar3DPreview';
import FighterAvatar from './FighterAvatar';

function newBlankFighter(moves, isFemale = false) {
  const sig = moves.find((m) => m.type === 'signature')?.id || '';
  const sup = moves.find((m) => m.type === 'super')?.id || '';
  return {
    id: `fighter-${Date.now()}`,
    name: isFemale ? 'Divya "Spark"' : 'Kiran "Volt"',
    nickname: isFemale ? 'Anantapur Star' : 'EEE Brawler',
    dept: isFemale ? 'EEE • School/College' : 'EEE • A-Block',
    gender: isFemale ? 'female' : 'male',
    bio: 'Custom 3D warrior built in Private Developer Studio.',
    catchphrase: 'అనంతపురం బిడ్డ ఈడ... తగ్గేదే లే సామీ!',
    build: isFemale ? 'lean' : 'athletic',
    heightScale: isFemale ? 0.96 : 1.01,
    faceShape: isFemale ? 'round' : 'chiseled',
    hairStyle: isFemale ? 'twin_braids_ribbons' : 'spiky',
    facialHair: 'none',
    bindi: isFemale,
    jhumkas: isFemale,
    bangles: isFemale,
    eyeColor: '#241811',
    skinColor: '#cf8e62',
    hairColor: '#161214',
    primaryColor: isFemale ? '#be185d' : '#e63946',
    secondaryColor: '#ffb703',
    accentColor: '#f8fafc',
    pantsColor: isFemale ? '#f8fafc' : '#1e293b',
    shoeColor: '#111827',
    auraColor: '#00f5d4',
    outfit: isFemale ? 'school_uniform' : 'varsity',
    accessory: 'none',
    prop: 'screwdriver',
    usePhotoCaricature: false,
    caricatureTexUrl: '',
    photoBlend: 0.85,
    glbUrl: '',
    stats: { hp: 100, power: 84, speed: 86, defense: 76 },
    signatureMoveId: sig,
    superMoveId: sup,
    audio: Object.fromEntries(
      AUDIO_EVENTS.map((ev) => [
        ev.id,
        {
          mode: 'tts',
          ttsText: ev.id === 'super'
            ? 'అనంతపురం పవర్ చూడు సామీ!'
            : ev.id === 'win'
              ? 'గెలిచినాం అబ్బా!'
              : 'తగ్గేదే లే సామీ!',
          audioUrl: '',
          voiceRate: 1.04,
          voicePitch: isFemale ? 1.22 : 0.98,
        },
      ])
    ),
  };
}

function newBlankTheme() {
  return {
    id: `theme-${Date.now()}`,
    name: 'Custom Anantapur Photo Arena',
    subtitle: 'Uploaded School / Campus Photo Theme',
    location: 'Anantapur, AP',
    kind: 'procedural',
    blockPreset: 'indian-school',
    signText: 'ANANTAPUR • CUSTOM ARENA',
    subSignText: 'RAW SCHOOL & SKUCET SHOWDOWN',
    filter: 'anime',
    weather: 'sunbeams',
    intensity: 0.8,
    parallax: true,
    crowd: true,
    hazardType: 'electric_panel',
    photoUrl: '',
    skyTop: '#2f1f4e',
    skyMid: '#c84b31',
    skyBottom: '#f7b267',
    facadeColor: '#f5ead2',
    trimColor: '#b9312a',
    pillarColor: '#e8d7b6',
    floorColor: '#5c5b63',
    floorAccent: '#ffb703',
    glowColor: '#ffb703',
  };
}

export default function CmsStudio({ cms, onUpdateCms, onResetCms, onLockDev, onBack }) {
  const [tab, setTab] = useState('fighters');
  const [selectedFighterId, setSelectedFighterId] = useState(cms.fighters[0]?.id);
  const [selectedThemeId, setSelectedThemeId] = useState(cms.themes[0]?.id);
  const [selectedMoveId, setSelectedMoveId] = useState(cms.moves[0]?.id);
  const [selectedVfxId, setSelectedVfxId] = useState(cms.vfx[0]?.id);
  const [fighterPreviewAnim, setFighterPreviewAnim] = useState('idle');
  const [refPreviewAnim, setRefPreviewAnim] = useState('ref_idle');
  const [autoRotate3D, setAutoRotate3D] = useState(false);
  const [photoSourceCache, setPhotoSourceCache] = useState({});
  const [cropZoom, setCropZoom] = useState(1.1);
  const [cropY, setCropY] = useState(0);
  const [notice, setNotice] = useState('');
  const [testPhrase, setTestPhrase] = useState('ఏందబ్బా! టెస్టర్ పెడితే ఫ్యూజులు ఎగిరిపోతాయ్ సామీ!');
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const load = () => setVoices(soundEngine.getAllVoices());
    load();
    const timer = setTimeout(load, 600);
    return () => clearTimeout(timer);
  }, []);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3200);
  };

  const fighter = cms.fighters.find((f) => f.id === selectedFighterId) || cms.fighters[0];
  const referee = cms.referee;
  const theme = cms.themes.find((t) => t.id === selectedThemeId) || cms.themes[0];
  const move = cms.moves.find((m) => m.id === selectedMoveId) || cms.moves[0];
  const vfx = cms.vfx.find((v) => v.id === selectedVfxId) || cms.vfx[0];
  const payloadKB = getCmsPayloadSizeKB(cms);

  const mutate = (updater, msg = '') => {
    const next = updater(structuredClone(cms));
    const res = onUpdateCms(next);
    if (res && !res.ok) {
      flash(`⚠️ ${res.error}`);
    } else if (msg) {
      flash(msg);
    }
  };

  const updateFighterField = (patch) => {
    if (!fighter) return;
    mutate((draft) => {
      const idx = draft.fighters.findIndex((f) => f.id === fighter.id);
      if (idx >= 0) draft.fighters[idx] = { ...draft.fighters[idx], ...patch };
      return draft;
    });
  };

  const updateFighterAudio = (eventId, patch) => {
    if (!fighter) return;
    mutate((draft) => {
      const target = draft.fighters.find((f) => f.id === fighter.id);
      if (!target) return draft;
      target.audio = target.audio || {};
      target.audio[eventId] = {
        mode: 'tts',
        ttsText: '',
        audioUrl: '',
        voiceRate: 1.0,
        voicePitch: 1.0,
        ...(target.audio[eventId] || {}),
        ...patch,
      };
      return draft;
    });
  };

  const handleFighterAudioUpload = async (eventId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readAudioFileAsDataUrl(file);
      updateFighterAudio(eventId, { audioUrl: url, mode: 'audio' });
      flash(`Audio clip uploaded for "${eventId}"!`);
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  const updateRefereeField = (patch) => {
    mutate((draft) => {
      draft.referee = { ...draft.referee, ...patch };
      return draft;
    });
  };

  const updateRefereeAudio = (eventId, patch) => {
    mutate((draft) => {
      draft.referee.audio = draft.referee.audio || {};
      draft.referee.audio[eventId] = {
        mode: 'tts',
        ttsText: '',
        audioUrl: '',
        voiceRate: 1.0,
        voicePitch: 1.0,
        ...(draft.referee.audio[eventId] || {}),
        ...patch,
      };
      return draft;
    });
  };

  const handleRefereeAudioUpload = async (eventId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readAudioFileAsDataUrl(file);
      updateRefereeAudio(eventId, { audioUrl: url, mode: 'audio' });
      flash(`Referee audio uploaded for "${eventId}"!`);
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  // ================= SMART PHOTO-TO-3D CARICATURE HANDLER =================
  const applyPhotoReferenceTo3D = async (entity, onPatch, rawDataUrl, zoomVal = 1.1, yOffset = 0, blendVal = 0.86) => {
    try {
      const res = await buildPhoto3DCaricature(rawDataUrl, {
        gender: entity.gender || 'male',
        zoom: zoomVal,
        offsetY: yOffset,
        blend: blendVal,
      });
      const patch = {
        usePhotoCaricature: true,
        caricatureTexUrl: res.caricatureTexUrl,
        photoBlend: blendVal,
        skinColor: res.detected.skinColor,
        hairColor: res.detected.hairColor,
      };
      if (entity.gender !== 'female' && res.detected.facialHair) {
        patch.facialHair = res.detected.facialHair;
      }
      onPatch(patch);
      flash('✨ Smart Photo-to-3D Caricature applied! Matched skin/hair & wrapped 3D sculpted head!');
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  const handlePhotoCaricatureUpload = async (entity, onPatch, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawUrl = await readFileAsDataUrl(file);
      setPhotoSourceCache((prev) => ({ ...prev, [entity.id]: rawUrl }));
      await applyPhotoReferenceTo3D(entity, onPatch, rawUrl, cropZoom, cropY, entity.photoBlend || 0.86);
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  const updateThemeField = (patch) => {
    if (!theme) return;
    mutate((draft) => {
      const idx = draft.themes.findIndex((t) => t.id === theme.id);
      if (idx >= 0) draft.themes[idx] = { ...draft.themes[idx], ...patch };
      return draft;
    });
  };

  const handleThemePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1024, 576, 0.78);
      updateThemeField({ photoUrl: dataUrl, kind: 'photo' });
      flash('Background photo transformed into a 3D animated arena!');
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  const updateMoveField = (patch) => {
    if (!move) return;
    mutate((draft) => {
      const idx = draft.moves.findIndex((m) => m.id === move.id);
      if (idx >= 0) draft.moves[idx] = { ...draft.moves[idx], ...patch };
      return draft;
    });
  };

  const updateVfxField = (patch) => {
    if (!vfx) return;
    mutate((draft) => {
      const idx = draft.vfx.findIndex((v) => v.id === vfx.id);
      if (idx >= 0) draft.vfx[idx] = { ...draft.vfx[idx], ...patch };
      return draft;
    });
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.fighters) || !Array.isArray(parsed.themes)) {
          flash('⚠️ Invalid game-data JSON format.');
          return;
        }
        const clean = normalizeCmsData(parsed);
        onUpdateCms(clean);
        if (clean.fighters[0]) setSelectedFighterId(clean.fighters[0].id);
        if (clean.themes[0]) setSelectedThemeId(clean.themes[0].id);
        flash('game-data.json imported successfully!');
      } catch {
        flash('⚠️ Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const tabs = [
    { id: 'fighters', label: '3D Fighter Avatars', icon: Users },
    { id: 'referee', label: '3D Referee Avatar', icon: UserCheck },
    { id: 'themes', label: 'School & SKUCET Arenas', icon: ImageIcon },
    { id: 'moves', label: 'Electrical Skills & Supers', icon: Zap },
    { id: 'vfx', label: '3D Electric VFX', icon: Sparkles },
    { id: 'settings', label: 'Publish & Security', icon: Settings },
  ];

  const teluguVoices = voices.filter((v) => /te[-_]?in|telugu/i.test(`${v.lang} ${v.name}`));

  const renderPhotoCaricaturePanel = (entity, onPatch) => {
    const cachedRaw = photoSourceCache[entity.id];
    return (
      <div className="rounded-xl border-2 border-cyan-400/35 bg-cyan-500/10 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black uppercase text-cyan-300">
              <Camera className="h-4 w-4" /> Smart Photo-Reference → 3D Caricature Builder
            </div>
            <p className="mt-0.5 text-[11px] text-white/75">
              Upload a face photo to auto-match skin/hair/beard & wrap a stylized cel-shaded 3D caricature onto the sculpted 3D head (~20 KB)!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="btn-arcade-cyan cursor-pointer py-1.5 text-xs">
              <Camera className="h-3.5 w-3.5" /> Upload Reference Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoCaricatureUpload(entity, onPatch, e)}
                className="hidden"
              />
            </label>
            {entity.caricatureTexUrl && (
              <button
                type="button"
                onClick={() => onPatch({ usePhotoCaricature: !entity.usePhotoCaricature })}
                className="btn-arcade-dark py-1.5 text-xs"
              >
                {entity.usePhotoCaricature ? 'Disable 3D Wrap' : 'Enable 3D Wrap'}
              </button>
            )}
            {entity.caricatureTexUrl && (
              <button
                type="button"
                onClick={() => onPatch({ usePhotoCaricature: false, caricatureTexUrl: '' })}
                className="rounded-lg border border-red-400/40 bg-red-500/15 px-2.5 py-1.5 text-[11px] font-bold text-red-200"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {cachedRaw && entity.usePhotoCaricature && (
          <div className="mt-3 grid gap-3 border-t border-white/10 pt-2.5 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/70">
                <span>Face Crop Zoom</span>
                <span>{cropZoom.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.65"
                step="0.05"
                value={cropZoom}
                onChange={(e) => {
                  const z = Number(e.target.value);
                  setCropZoom(z);
                  applyPhotoReferenceTo3D(entity, onPatch, cachedRaw, z, cropY, entity.photoBlend || 0.86);
                }}
                className="w-full accent-cyan-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/70">
                <span>Vertical Align</span>
                <span>{cropY.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-0.4"
                max="0.4"
                step="0.04"
                value={cropY}
                onChange={(e) => {
                  const yv = Number(e.target.value);
                  setCropY(yv);
                  applyPhotoReferenceTo3D(entity, onPatch, cachedRaw, cropZoom, yv, entity.photoBlend || 0.86);
                }}
                className="w-full accent-cyan-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/70">
                <span>Caricature Blend</span>
                <span>{Math.round((entity.photoBlend || 0.86) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.35"
                max="1"
                step="0.05"
                value={entity.photoBlend || 0.86}
                onChange={(e) => {
                  const bv = Number(e.target.value);
                  applyPhotoReferenceTo3D(entity, onPatch, cachedRaw, cropZoom, cropY, bv);
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSculptControls = (entity, onPatch, includeAura = true) => (
    <div className="space-y-4">
      {renderPhotoCaricaturePanel(entity, onPatch)}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="text-[10px] font-bold uppercase text-pink-300">3D Gender & Rig</label>
          <select
            value={entity.gender || 'male'}
            onChange={(e) => {
              const g = e.target.value;
              onPatch({
                gender: g,
                ...(g === 'female'
                  ? { facialHair: 'none', bindi: true, bangles: true }
                  : { bindi: false, jhumkas: false, bangles: false }),
              });
            }}
            className="mt-1 w-full rounded-xl border border-pink-400/40 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {GENDERS.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-cyan-300">3D Body Build</label>
          <select
            value={entity.build || 'athletic'}
            onChange={(e) => onPatch({ build: e.target.value })}
            className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {BODY_BUILDS.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-cyan-300">3D Face Sculpt</label>
          <select
            value={entity.faceShape || 'chiseled'}
            onChange={(e) => onPatch({ faceShape: e.target.value })}
            className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {FACE_SHAPES.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-sku-gold">3D Outfit / Cultural Attire</label>
          <select
            value={entity.outfit || 'varsity'}
            onChange={(e) => onPatch({ outfit: e.target.value })}
            className="mt-1 w-full rounded-xl border border-sku-gold/40 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {OUTFIT_STYLES.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-white/60">3D Hairstyle (Plaits / Gajra / Fade)</label>
          <select
            value={entity.hairStyle || 'spiky'}
            onChange={(e) => onPatch({ hairStyle: e.target.value })}
            className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {HAIR_STYLES.map((h) => (
              <option key={h.id} value={h.id}>{h.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-amber-300">⚡ Electrical Tool / Hand Weapon</label>
          <select
            value={entity.prop || 'screwdriver'}
            onChange={(e) => onPatch({ prop: e.target.value })}
            className="mt-1 w-full rounded-xl border border-amber-400/45 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {PROP_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>

        {entity.gender !== 'female' && (
          <div>
            <label className="text-[10px] font-bold uppercase text-white/60">3D Beard / Mustache</label>
            <select
              value={entity.facialHair || 'none'}
              onChange={(e) => onPatch({ facialHair: e.target.value })}
              className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
            >
              {FACIAL_HAIR_STYLES.map((fh) => (
                <option key={fh.id} value={fh.id}>{fh.label}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-[10px] font-bold uppercase text-white/60">3D Eyewear / Headwear</label>
          <select
            value={entity.accessory || 'none'}
            onChange={(e) => onPatch({ accessory: e.target.value })}
            className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
          >
            {ACCESSORY_OPTIONS.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-white/10 bg-sku-ink/80 px-3 py-1.5">
          <div className="flex justify-between text-[10px] font-bold uppercase text-white/70">
            <span>Height Scale</span>
            <span className="text-sku-gold">{Number(entity.heightScale || 1.0).toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.88"
            max="1.15"
            step="0.01"
            value={entity.heightScale || 1.0}
            onChange={(e) => onPatch({ heightScale: Number(e.target.value) })}
            className="mt-1.5 w-full accent-amber-400"
          />
        </div>
      </div>

      {/* Indian Cultural Ornaments Checkboxes */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink px-3 py-1.5">
          <input
            type="checkbox"
            checked={Boolean(entity.bindi)}
            onChange={(e) => onPatch({ bindi: e.target.checked })}
            className="h-4 w-4 accent-red-500"
          />
          🔴 Forehead Bindi (Bottu)
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink px-3 py-1.5">
          <input
            type="checkbox"
            checked={Boolean(entity.jhumkas)}
            onChange={(e) => onPatch({ jhumkas: e.target.checked })}
            className="h-4 w-4 accent-amber-400"
          />
          ✨ Golden Jhumkas
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink px-3 py-1.5">
          <input
            type="checkbox"
            checked={Boolean(entity.bangles)}
            onChange={(e) => onPatch({ bangles: e.target.checked })}
            className="h-4 w-4 accent-pink-500"
          />
          💫 Wrist Glass Bangles
        </label>
      </div>

      {/* PBR Color Swatches */}
      <div className="flex flex-wrap gap-2.5">
        {[
          ['skinColor', 'Skin Tone'],
          ['hairColor', 'Hair'],
          ['eyeColor', 'Eyes'],
          ['primaryColor', 'Outfit / Saree'],
          ['secondaryColor', 'Dupatta / Zari'],
          ['accentColor', 'Blouse / Belt'],
          ['pantsColor', 'Salwar / Pants'],
          ['shoeColor', 'Footwear'],
          ...(includeAura ? [['auraColor', 'Super Aura']] : []),
        ].map(([field, label]) => (
          <label
            key={field}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink px-2.5 py-1.5 text-xs font-semibold"
          >
            <input
              type="color"
              value={entity[field] || '#ffb703'}
              onChange={(e) => onPatch({ [field]: e.target.value })}
              className="h-6 w-7 cursor-pointer rounded bg-transparent"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Private Developer Web App Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-cyan-400/35 bg-sku-panel p-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Open Public Game
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl text-cyan-300 text-stroke sm:text-2xl">
                SKU Warriors — Private Developer Studio
              </h1>
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                <HardDrive className="h-3 w-3" /> {payloadKB} KB / 1500 KB
              </span>
            </div>
            <p className="text-xs text-white/70">
              Separate private developer portal (<code className="text-cyan-300">/dev-admin.html</code>) — Photo-to-3D Caricatures, Electrical Weapons, Indian Cultural Female Warriors & Referee.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              exportCmsJson(cms, 'game-data.json');
              flash('Downloaded game-data.json! Drop into public/game-data.json to publish to GitHub.');
            }}
            className="btn-arcade-gold py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" /> Publish game-data.json
          </button>
          <label className="btn-arcade-dark cursor-pointer py-2 text-xs">
            <Upload className="h-3.5 w-3.5 text-cyan-300" /> Import JSON
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            onClick={onLockDev}
            className="btn-arcade-dark border-red-400/40 py-2 text-xs text-red-200"
          >
            <Lock className="h-3.5 w-3.5" /> Lock Studio
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border-2 border-emerald-400/60 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={active ? 'btn-arcade-gold py-2 text-xs' : 'btn-arcade-dark py-2 text-xs'}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ============================ TAB: 3D FIGHTERS ============================ */}
      {tab === 'fighters' && fighter && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="card-arcade p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between gap-1">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                Roster ({cms.fighters.length})
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    const created = newBlankFighter(cms.moves, false);
                    mutate((d) => { d.fighters.push(created); return d; }, 'New Male 3D Warrior added!');
                    setSelectedFighterId(created.id);
                  }}
                  className="rounded-lg bg-cyan-400 px-2 py-1 text-[10px] font-black text-sku-ink"
                >
                  + Male
                </button>
                <button
                  onClick={() => {
                    const created = newBlankFighter(cms.moves, true);
                    mutate((d) => { d.fighters.push(created); return d; }, 'New Female Indian 3D Warrior added!');
                    setSelectedFighterId(created.id);
                  }}
                  className="rounded-lg bg-pink-400 px-2 py-1 text-[10px] font-black text-sku-ink"
                >
                  + Female
                </button>
              </div>
            </div>
            <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
              {cms.fighters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFighterId(f.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border-2 p-2 text-left transition-all ${
                    f.id === fighter.id
                      ? 'border-sku-gold bg-amber-500/15'
                      : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                  }`}
                >
                  <FighterAvatar fighter={f} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-white">{f.name}</div>
                    <div className="truncate text-[10px] text-cyan-300/80">{f.dept}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-9">
            <div className="card-arcade p-5">
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="flex flex-col lg:col-span-5">
                  <Avatar3DPreview
                    avatarConfig={fighter}
                    animState={fighterPreviewAnim}
                    autoRotate={autoRotate3D}
                    className="aspect-[6/7] w-full"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      ['idle', 'Stance'],
                      ['walk', 'Walk'],
                      ['light', 'Punch'],
                      ['heavy', 'Tool Hit'],
                      ['taunt', 'Taunt'],
                      ['signature', 'Skill'],
                      ['super', 'Super'],
                      ['win', 'Win'],
                    ].map(([st, lbl]) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setFighterPreviewAnim(st)}
                        className={`rounded-lg border px-2 py-1 text-[10px] font-bold uppercase ${
                          fighterPreviewAnim === st
                            ? 'border-black bg-sku-gold text-sku-ink'
                            : 'border-white/15 bg-sku-ink text-white/80 hover:border-sku-gold/60'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setAutoRotate3D((v) => !v)}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-bold uppercase ${
                        autoRotate3D
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-white/15 bg-sku-ink text-white/60'
                      }`}
                    >
                      Spin 360°
                    </button>
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl text-white">{fighter.name}</h2>
                      <span className="text-xs font-bold text-cyan-300">{fighter.dept}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const clone = {
                            ...structuredClone(fighter),
                            id: `fighter-${Date.now()}`,
                            name: `${fighter.name} II`,
                          };
                          mutate((d) => { d.fighters.push(clone); return d; }, '3D Fighter cloned!');
                          setSelectedFighterId(clone.id);
                        }}
                        className="btn-arcade-dark py-1.5 text-xs"
                      >
                        <Copy className="h-3.5 w-3.5" /> Clone
                      </button>
                      {cms.fighters.length > 2 && (
                        <button
                          onClick={() => {
                            const fallback = cms.fighters.find((x) => x.id !== fighter.id);
                            mutate((d) => {
                              d.fighters = d.fighters.filter((x) => x.id !== fighter.id);
                              return d;
                            }, 'Fighter deleted.');
                            if (fallback) setSelectedFighterId(fallback.id);
                          }}
                          className="btn-arcade-oxide py-1.5 text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-white/60">Fighter Name</label>
                      <input
                        value={fighter.name}
                        onChange={(e) => updateFighterField({ name: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-white/60">School / Dept Tag</label>
                      <input
                        value={fighter.dept}
                        onChange={(e) => updateFighterField({ dept: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-white/60">Anantapur Slang Catchphrase</label>
                      <input
                        value={fighter.catchphrase || ''}
                        onChange={(e) => updateFighterField({ catchphrase: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-telugu text-sm text-sku-gold"
                      />
                    </div>
                  </div>

                  {renderSculptControls(fighter, updateFighterField, true)}
                </div>
              </div>

              <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-cyan-300">Electrical / Signature Skill [H]</label>
                  <select
                    value={fighter.signatureMoveId}
                    onChange={(e) => updateFighterField({ signatureMoveId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-cyan-400/40 bg-sku-ink px-3 py-2 text-sm text-white"
                  >
                    {cms.moves.filter((m) => m.type === 'signature').map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.damage} dmg)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-sku-gold">Super Move [J]</label>
                  <select
                    value={fighter.superMoveId}
                    onChange={(e) => updateFighterField({ superMoveId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-sku-gold/40 bg-sku-ink px-3 py-2 text-sm text-white"
                  >
                    {cms.moves.filter((m) => m.type === 'super').map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.damage} dmg)</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                {[
                  ['hp', 'HP', 60, 140],
                  ['power', 'Power', 50, 110],
                  ['speed', 'Speed', 50, 110],
                  ['defense', 'Defense', 50, 110],
                ].map(([key, label, min, max]) => (
                  <div key={key} className="rounded-xl border border-white/10 bg-sku-ink/70 p-2.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-white/70">{label}</span>
                      <span className="text-sku-gold">{fighter.stats?.[key] ?? 80}</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={fighter.stats?.[key] ?? 80}
                      onChange={(e) =>
                        updateFighterField({
                          stats: { ...fighter.stats, [key]: Number(e.target.value) },
                        })
                      }
                      className="mt-1 w-full accent-amber-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Fighter Audio & Anantapur Telugu TTS */}
            <div className="card-arcade p-5">
              <h3 className="font-display text-lg text-sku-gold">
                Anantapur Voice Slang (Telugu TTS & Custom Audio Clips)
              </h3>
              <div className="mt-3 space-y-3">
                {AUDIO_EVENTS.map((ev) => {
                  const entry = fighter.audio?.[ev.id] || { mode: 'tts', ttsText: '', audioUrl: '', voiceRate: 1.0, voicePitch: 1.0 };
                  return (
                    <div key={ev.id} className="rounded-xl border border-white/10 bg-sku-ink/75 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-white">{ev.label}</span>
                          <span className="ml-2 text-[10px] text-white/50">{ev.hint}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={entry.mode || 'tts'}
                            onChange={(e) => updateFighterAudio(ev.id, { mode: e.target.value })}
                            className="rounded-lg border border-white/15 bg-sku-panel px-2 py-1 text-[11px] font-bold text-cyan-300"
                          >
                            <option value="tts">Telugu TTS</option>
                            <option value="audio">Audio Clip</option>
                            <option value="both">Both</option>
                          </select>
                          <label className="cursor-pointer rounded-lg border border-white/15 bg-sku-panel px-2.5 py-1 text-[11px] font-bold hover:border-cyan-400">
                            <Upload className="mr-1 inline h-3 w-3" />
                            {entry.audioUrl ? 'Replace Clip' : 'Upload Clip'}
                            <input type="file" accept="audio/*" onChange={(e) => handleFighterAudioUpload(ev.id, e)} className="hidden" />
                          </label>
                          <button
                            type="button"
                            onClick={() => soundEngine.triggerFighterEvent(fighter, ev.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
                          >
                            <Volume2 className="h-3 w-3" /> Test
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-12">
                        <input
                          value={entry.ttsText || ''}
                          onChange={(e) => updateFighterAudio(ev.id, { ttsText: e.target.value })}
                          placeholder="Type Anantapur Telugu dialogue..."
                          className="rounded-lg border border-white/15 bg-sku-panel px-3 py-1.5 font-telugu text-sm text-sku-gold sm:col-span-8"
                        />
                        <div className="flex items-center gap-2 text-[10px] sm:col-span-4">
                          <span>Rate {Number(entry.voiceRate || 1).toFixed(1)}</span>
                          <input
                            type="range"
                            min="0.6"
                            max="1.5"
                            step="0.1"
                            value={entry.voiceRate || 1}
                            onChange={(e) => updateFighterAudio(ev.id, { voiceRate: Number(e.target.value) })}
                            className="flex-1 accent-cyan-400"
                          />
                          <span>Pitch {Number(entry.voicePitch || 1).toFixed(1)}</span>
                          <input
                            type="range"
                            min="0.6"
                            max="1.5"
                            step="0.1"
                            value={entry.voicePitch || 1}
                            onChange={(e) => updateFighterAudio(ev.id, { voicePitch: Number(e.target.value) })}
                            className="flex-1 accent-amber-400"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: 3D REFEREE AVATAR ============================ */}
      {tab === 'referee' && referee && (
        <div className="space-y-5">
          <div className="card-arcade p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-sku-gold">
                  3D Referee Avatar (Saree Madam / PT Master / Photo Caricature)
                </h2>
                <p className="text-xs text-white/70">
                  Switch 1-click Referee presets or upload a real photo reference to create your own 3D Referee!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateRefereeField({
                      name: 'Madam Padmavathi',
                      roleTitle: 'Headmistress & Chief Referee',
                      gender: 'female',
                      outfit: 'traditional_saree',
                      hairStyle: 'saree_bun_gajra',
                      facialHair: 'none',
                      bindi: true,
                      jhumkas: true,
                      bangles: true,
                      primaryColor: '#991b1b',
                      secondaryColor: '#fbbf24',
                      accentColor: '#14532d',
                      accessory: 'specs',
                      prop: 'whistle',
                    })
                  }
                  className="btn-arcade-dark py-1.5 text-xs text-pink-200"
                >
                  Preset: Silk Saree Madam
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateRefereeField({
                      name: 'Master Narasimha',
                      roleTitle: 'PT Master & Chief Referee',
                      gender: 'male',
                      outfit: 'referee_stripes',
                      hairStyle: 'side_part',
                      facialHair: 'handlebar',
                      bindi: false,
                      jhumkas: false,
                      bangles: false,
                      primaryColor: '#f8fafc',
                      secondaryColor: '#111827',
                      accentColor: '#ffb703',
                      accessory: 'shades',
                      prop: 'whistle',
                    })
                  }
                  className="btn-arcade-dark py-1.5 text-xs text-cyan-200"
                >
                  Preset: PT Master Referee
                </button>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-black uppercase text-cyan-200">
                  <input
                    type="checkbox"
                    checked={referee.enabled !== false}
                    onChange={(e) => updateRefereeField({ enabled: e.target.checked })}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  Active
                </label>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col lg:col-span-5">
                <Avatar3DPreview
                  avatarConfig={referee}
                  animState={refPreviewAnim}
                  autoRotate={autoRotate3D}
                  className="aspect-[6/7] w-full"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {[
                    ['ref_idle', 'Watch'],
                    ['ref_intro', 'Round Ready'],
                    ['ref_fight_chop', 'Fight! Chop'],
                    ['ref_walk', 'Sidestep'],
                    ['ref_react', 'Super Shock!'],
                    ['ref_ko_wave', 'K.O. Wave'],
                    ['ref_point_winner', 'Point Winner'],
                  ].map(([st, lbl]) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setRefPreviewAnim(st)}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-bold uppercase ${
                        refPreviewAnim === st
                          ? 'border-black bg-cyan-400 text-sku-ink'
                          : 'border-white/15 bg-sku-ink text-white/80 hover:border-cyan-400'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-white/60">Referee Name</label>
                    <input
                      value={referee.name || ''}
                      onChange={(e) => updateRefereeField({ name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-white/60">Title / Badge</label>
                    <input
                      value={referee.roleTitle || ''}
                      onChange={(e) => updateRefereeField({ roleTitle: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-cyan-300"
                    />
                  </div>
                </div>

                {renderSculptControls(referee, updateRefereeField, false)}
              </div>
            </div>
          </div>

          <div className="card-arcade p-5">
            <h3 className="font-display text-lg text-cyan-300">
              Referee Anantapur Telugu Voice Calls
            </h3>
            <div className="mt-3 space-y-3">
              {REFEREE_AUDIO_EVENTS.map((ev) => {
                const entry = referee.audio?.[ev.id] || { mode: 'tts', ttsText: '', audioUrl: '', voiceRate: 1.0, voicePitch: 1.0 };
                return (
                  <div key={ev.id} className="rounded-xl border border-white/10 bg-sku-ink/75 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-white">{ev.label}</span>
                        <span className="ml-2 text-[10px] text-white/50">{ev.hint}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={entry.mode || 'tts'}
                          onChange={(e) => updateRefereeAudio(ev.id, { mode: e.target.value })}
                          className="rounded-lg border border-white/15 bg-sku-panel px-2 py-1 text-[11px] font-bold text-cyan-300"
                        >
                          <option value="tts">Telugu TTS</option>
                          <option value="audio">Audio Clip</option>
                          <option value="both">Both</option>
                        </select>
                        <label className="cursor-pointer rounded-lg border border-white/15 bg-sku-panel px-2.5 py-1 text-[11px] font-bold hover:border-cyan-400">
                          <Upload className="mr-1 inline h-3 w-3" />
                          {entry.audioUrl ? 'Replace Clip' : 'Upload Clip'}
                          <input type="file" accept="audio/*" onChange={(e) => handleRefereeAudioUpload(ev.id, e)} className="hidden" />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (ev.id === 'fight_call' || ev.id === 'ko_call') soundEngine.playSfx('whistle');
                            soundEngine.triggerFighterEvent(referee, ev.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-cyan-400 px-2.5 py-1 text-[11px] font-black text-sku-ink"
                        >
                          <Volume2 className="h-3 w-3" /> Test Call
                        </button>
                      </div>
                    </div>
                    <div className="mt-2">
                      <input
                        value={entry.ttsText || ''}
                        onChange={(e) => updateRefereeAudio(ev.id, { ttsText: e.target.value })}
                        className="w-full rounded-lg border border-white/15 bg-sku-panel px-3 py-1.5 font-telugu text-sm text-sku-gold"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: THEMES ============================ */}
      {tab === 'themes' && theme && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="card-arcade p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                3D Arenas ({cms.themes.length})
              </span>
              <button
                onClick={() => {
                  const created = newBlankTheme();
                  mutate((d) => { d.themes.push(created); return d; }, 'New 3D arena added!');
                  setSelectedThemeId(created.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {cms.themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedThemeId(t.id)}
                  className={`w-full rounded-xl border-2 p-2.5 text-left transition-all ${
                    t.id === theme.id
                      ? 'border-sku-gold bg-amber-500/15'
                      : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                  }`}
                >
                  <div className="truncate text-xs font-bold text-white">{t.name}</div>
                  <div className="truncate text-[10px] text-cyan-300">
                    {t.photoUrl ? '📷 Photo 3D Stage' : `🏛 ${t.blockPreset}`}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card-arcade p-5 lg:col-span-9">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-white">Indian School, EEE Yard & SKUCET 3D Stage</h2>
                <p className="text-xs text-white/65">
                  Pick built-in 3D environments OR upload any real school/campus photo to animate & stylize it live!
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn-arcade-gold cursor-pointer py-2 text-xs">
                  <Upload className="h-4 w-4" /> Upload Photo Background
                  <input type="file" accept="image/*" onChange={handleThemePhotoUpload} className="hidden" />
                </label>
                {theme.photoUrl && (
                  <button
                    onClick={() => updateThemeField({ photoUrl: '', kind: 'procedural' })}
                    className="btn-arcade-dark py-2 text-xs"
                  >
                    Use Built-in Layout
                  </button>
                )}
              </div>
            </div>

            <div className="mb-4 aspect-video overflow-hidden rounded-2xl border-4 border-black shadow-arcade">
              <ArenaPreviewCanvas
                theme={theme}
                leftFighter={cms.fighters[0]}
                rightFighter={cms.fighters[1]}
                referee={cms.referee}
                showFighters
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Arena Name</label>
                <input
                  value={theme.name}
                  onChange={(e) => updateThemeField({ name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Signboard Text</label>
                <input
                  value={theme.signText || ''}
                  onChange={(e) => updateThemeField({ signText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-telugu text-sm text-sku-gold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Built-in Environment Preset</label>
                <select
                  value={theme.blockPreset || 'indian-school'}
                  onChange={(e) =>
                    updateThemeField({
                      blockPreset: e.target.value,
                      hazardType: e.target.value === 'indian-school' ? 'school_bell' : 'electric_panel',
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="indian-school">Raw Indian ZP High School Courtyard</option>
                  <option value="transformer-yard">EEE 11kV Transformer & Workshop Yard</option>
                  <option value="a-block">SKUCET A-Block Outer Corridor</option>
                  <option value="b-block">SKUCET B-Block Arched Lab Corridor</option>
                  <option value="c-block">SKUCET C-Block Courtyard & Lights</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-cyan-300">Animated Filter Style</label>
                <select
                  value={theme.filter}
                  onChange={(e) => updateThemeField({ filter: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-cyan-400/40 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  {THEME_FILTERS.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-sku-gold">Animated Weather / FX</label>
                <select
                  value={theme.weather}
                  onChange={(e) => updateThemeField({ weather: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-sku-gold/40 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  {WEATHER_OPTIONS.map((w) => (
                    <option key={w.id} value={w.id}>{w.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Center Interactive Hazard</label>
                <select
                  value={theme.hazardType || 'electric_panel'}
                  onChange={(e) => updateThemeField({ hazardType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="electric_panel">⚡ 440V Sparking Junction Panel</option>
                  <option value="school_bell">🔔 Brass School Bell Post</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: MOVES ============================ */}
      {tab === 'moves' && move && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="card-arcade p-4 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                Skills & Supers ({cms.moves.length})
              </span>
              <button
                onClick={() => {
                  const created = {
                    id: `move-${Date.now()}`,
                    name: 'New 440V Skill',
                    type: 'signature',
                    damage: 18,
                    range: 390,
                    cooldown: 2.2,
                    knockback: 460,
                    startup: 0.15,
                    vfxId: cms.vfx[0]?.id || '',
                    callText: '440V SHOCK!',
                  };
                  mutate((d) => { d.moves.push(created); return d; }, 'New skill added!');
                  setSelectedMoveId(created.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add Skill
              </button>
            </div>
            <div className="max-h-[500px] space-y-2 overflow-y-auto">
              {cms.moves.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMoveId(m.id)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 p-2.5 text-left ${
                    m.id === move.id
                      ? 'border-sku-gold bg-amber-500/15'
                      : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white">{m.name}</div>
                    <div className="text-[10px] uppercase text-white/60">{m.damage} DMG • {m.range}px</div>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                      m.type === 'super' ? 'bg-sku-gold text-sku-ink' : 'bg-cyan-400 text-sku-ink'
                    }`}
                  >
                    {m.type}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="card-arcade p-5 lg:col-span-8">
            <h2 className="mb-4 font-display text-xl text-white">{move.name}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Skill Name</label>
                <input
                  value={move.name}
                  onChange={(e) => updateMoveField({ name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Type</label>
                <select
                  value={move.type}
                  onChange={(e) => updateMoveField({ type: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="signature">Signature Skill [H]</option>
                  <option value="super">Super Move [J]</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Banner Callout Text</label>
                <input
                  value={move.callText || ''}
                  onChange={(e) => updateMoveField({ callText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-sku-gold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Linked 3D VFX</label>
                <select
                  value={move.vfxId}
                  onChange={(e) => updateMoveField({ vfxId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-cyan-300"
                >
                  {cms.vfx.map((v) => (
                    <option key={v.id} value={v.id}>{v.name} ({v.kind})</option>
                  ))}
                </select>
              </div>
              {[
                ['damage', 'Damage', 6, 65, 1],
                ['range', 'Range (px)', 160, 750, 10],
                ['knockback', 'Knockback', 150, 950, 20],
                ['cooldown', 'Cooldown (s)', 0, 6, 0.1],
              ].map(([field, label, min, max, step]) => (
                <div key={field} className="rounded-xl border border-white/10 bg-sku-ink/70 p-3">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{label}</span>
                    <span className="text-sku-gold">{move[field]}</span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={move[field]}
                    onChange={(e) => updateMoveField({ [field]: Number(e.target.value) })}
                    className="mt-1 w-full accent-amber-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: VFX ============================ */}
      {tab === 'vfx' && vfx && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="card-arcade p-4 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                3D VFX ({cms.vfx.length})
              </span>
              <button
                onClick={() => {
                  const created = {
                    id: `vfx-${Date.now()}`,
                    name: 'Custom 440V Arc',
                    kind: 'electric_arc',
                    primaryColor: '#00f5d4',
                    secondaryColor: '#ffbe0b',
                    screenShake: 15,
                    particleCount: 32,
                    glow: true,
                    label: 'ARC',
                  };
                  mutate((d) => { d.vfx.push(created); return d; }, 'New 3D VFX added!');
                  setSelectedVfxId(created.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add VFX
              </button>
            </div>
            <div className="space-y-2">
              {cms.vfx.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVfxId(v.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 p-2.5 text-left ${
                    v.id === vfx.id
                      ? 'border-sku-gold bg-amber-500/15'
                      : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                  }`}
                >
                  <span
                    className="h-6 w-6 rounded-full border-2 border-black"
                    style={{ background: `linear-gradient(135deg, ${v.primaryColor}, ${v.secondaryColor})` }}
                  />
                  <div>
                    <div className="text-xs font-bold text-white">{v.name}</div>
                    <div className="text-[10px] uppercase text-cyan-300">{v.kind}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card-arcade p-5 lg:col-span-8">
            <h2 className="mb-4 font-display text-xl text-white">{vfx.name}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Effect Name</label>
                <input
                  value={vfx.name}
                  onChange={(e) => updateVfxField({ name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">3D Mesh Kind</label>
                <select
                  value={vfx.kind}
                  onChange={(e) => updateVfxField({ kind: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="electric_arc">⚡ 3D Jagged High-Voltage Lightning Arc</option>
                  <option value="overload_dome">⚡ 3D Electromagnetic Overload Dome</option>
                  <option value="spark_shower">⚡ 3D Molten Solder / Welding Spark Shower</option>
                  <option value="beam">3D Laser / Substation Beam</option>
                  <option value="shockwave">3D Expanding Torus Shockwave</option>
                  <option value="tornado">3D Swirling Dust Cyclone</option>
                  <option value="projectile">3D Agni / Plasma Orb</option>
                </select>
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-sku-ink p-3 text-xs font-bold">
                <input type="color" value={vfx.primaryColor} onChange={(e) => updateVfxField({ primaryColor: e.target.value })} className="h-7 w-10" />
                Primary Color ({vfx.primaryColor})
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-sku-ink p-3 text-xs font-bold">
                <input type="color" value={vfx.secondaryColor} onChange={(e) => updateVfxField({ secondaryColor: e.target.value })} className="h-7 w-10" />
                Secondary Color ({vfx.secondaryColor})
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: PUBLISH & SECURITY ============================ */}
      {tab === 'settings' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card-arcade space-y-4 p-5">
            <h2 className="font-display text-xl text-sku-gold">Private Studio Security & Global Publish</h2>
            <p className="text-xs text-white/70">
              Your public game (<code className="text-cyan-300">index.html</code>) has <b>zero</b> CMS UI. Only you can open this separate private developer app at <code className="text-cyan-300">/dev-admin.html</code>.
            </p>
            <div>
              <label className="text-[10px] font-bold uppercase text-cyan-300">Developer Passcode</label>
              <input
                value={cms.settings.devPasscode || 'SKU777'}
                onChange={(e) => mutate((d) => { d.settings.devPasscode = e.target.value; return d; })}
                className="mt-1 w-full rounded-xl border border-cyan-400/40 bg-sku-ink px-3 py-2 font-mono text-sm font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-white/60">Game Title</label>
              <input
                value={cms.settings.gameTitle}
                onChange={(e) => mutate((d) => { d.settings.gameTitle = e.target.value; return d; })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-display text-sm text-sku-gold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                ['vsIntroEnabled', 'FightKaro VS Intro'],
                ['interactiveHazards', 'Arena 440V/Bell Hazard'],
                ['showTeluguSubtitles', 'Telugu Subtitles'],
                ['screenShakeEnabled', 'Screen Shake FX'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink/70 p-2.5">
                  <input
                    type="checkbox"
                    checked={cms.settings[key] !== false}
                    onChange={(e) => mutate((d) => { d.settings[key] = e.target.checked; return d; })}
                    className="h-4 w-4 accent-amber-400"
                  />
                  {label}
                </label>
              ))}
            </div>
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100">
              <b>Publish to all players on GitHub:</b>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-white/85">
                <li>Click <b>Publish game-data.json</b> in the top bar (current size: <b>{payloadKB} KB</b>).</li>
                <li>Save it as <code className="text-cyan-300">public/game-data.json</code> in your repo and run <code className="text-cyan-300">git push</code>.</li>
              </ol>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Reset all 3D avatars, referee, arenas & electrical skills to defaults?')) {
                  onResetCms();
                  flash('Reset to default Anantapur 3D data.');
                }
              }}
              className="btn-arcade-oxide py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset All to Defaults
            </button>
          </div>

          <div className="card-arcade space-y-4 p-5">
            <h2 className="font-display text-xl text-cyan-300">Anantapur Telugu TTS Voice Tester</h2>
            <p className="text-xs text-white/70">
              Detected Telugu voices on this browser: <b className="text-sku-gold">{teluguVoices.length}</b>
            </p>
            <div>
              <label className="text-[10px] font-bold uppercase text-white/60">Preferred Browser Voice</label>
              <select
                value={cms.settings.ttsVoiceName || ''}
                onChange={(e) => mutate((d) => { d.settings.ttsVoiceName = e.target.value; return d; })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-xs text-white"
              >
                <option value="">Auto (Best Telugu te-IN Voice)</option>
                {voices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-white/60">Test Anantapur Slang</label>
              <textarea
                rows={3}
                value={testPhrase}
                onChange={(e) => setTestPhrase(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-telugu text-sm text-sku-gold"
              />
            </div>
            <button
              onClick={() => soundEngine.speakTelugu(testPhrase, { voiceName: cms.settings.ttsVoiceName })}
              className="btn-arcade-cyan w-full"
            >
              <Volume2 className="h-4 w-4" /> Speak Telugu Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
