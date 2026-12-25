import React, { useEffect, useState } from 'react';
import {
  Users,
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
} from 'lucide-react';
import {
  AUDIO_EVENTS,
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
} from '../data/storage';
import { soundEngine } from '../audio/soundEngine';
import ArenaPreviewCanvas from './ArenaPreviewCanvas';
import FighterAvatar from './FighterAvatar';

function newBlankFighter(moves) {
  const sig = moves.find((m) => m.type === 'signature')?.id || '';
  const sup = moves.find((m) => m.type === 'super')?.id || '';
  return {
    id: `fighter-${Date.now()}`,
    name: 'New Warrior',
    nickname: 'Campus Fighter',
    dept: 'CSE • A-Block',
    bio: 'Custom fighter created in SKU Warriors CMS Studio.',
    catchphrase: 'రెడీ నా? ఫైట్ స్టార్ట్!',
    photoUrl: '',
    skinColor: '#d4956a',
    hairColor: '#1b1414',
    primaryColor: '#e63946',
    secondaryColor: '#ffb703',
    accentColor: '#1d3557',
    auraColor: '#00f5d4',
    outfit: 'hoodie',
    accessory: 'shades',
    prop: 'chappal',
    stats: { hp: 100, power: 82, speed: 84, defense: 76 },
    signatureMoveId: sig,
    superMoveId: sup,
    audio: Object.fromEntries(
      AUDIO_EVENTS.map((ev) => [
        ev.id,
        {
          mode: 'tts',
          ttsText: ev.id === 'super' ? 'ఇప్పుడే చూడు నా పవర్!' : ev.id === 'win' ? 'గెలిచాం!' : 'తగ్గేదే లే!',
          audioUrl: '',
          voiceRate: 1.0,
          voicePitch: 1.0,
        },
      ])
    ),
  };
}

function newBlankTheme() {
  return {
    id: `theme-${Date.now()}`,
    name: 'Custom SKUCET Photo Arena',
    subtitle: 'Uploaded Corridor Photo Theme',
    location: 'SKUCET, Anantapur',
    kind: 'procedural',
    blockPreset: 'a-block',
    signText: 'SKUCET • CUSTOM',
    subSignText: 'SRI KRISHNADEVARAYA UNIVERSITY COLLEGE OF ENGG. & TECH.',
    filter: 'anime',
    weather: 'sunbeams',
    intensity: 0.8,
    parallax: true,
    crowd: true,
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

export default function CmsStudio({ cms, onUpdateCms, onResetCms, onBack }) {
  const [tab, setTab] = useState('fighters');
  const [selectedFighterId, setSelectedFighterId] = useState(cms.fighters[0]?.id);
  const [selectedThemeId, setSelectedThemeId] = useState(cms.themes[0]?.id);
  const [selectedMoveId, setSelectedMoveId] = useState(cms.moves[0]?.id);
  const [selectedVfxId, setSelectedVfxId] = useState(cms.vfx[0]?.id);
  const [notice, setNotice] = useState('');
  const [testPhrase, setTestPhrase] = useState('ఎస్‌కేయూ వారియర్స్ కు స్వాగతం! తగ్గేదే లే!');
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const load = () => setVoices(soundEngine.getAllVoices());
    load();
    const timer = setTimeout(load, 600);
    return () => clearTimeout(timer);
  }, []);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2800);
  };

  const fighter = cms.fighters.find((f) => f.id === selectedFighterId) || cms.fighters[0];
  const theme = cms.themes.find((t) => t.id === selectedThemeId) || cms.themes[0];
  const move = cms.moves.find((m) => m.id === selectedMoveId) || cms.moves[0];
  const vfx = cms.vfx.find((v) => v.id === selectedVfxId) || cms.vfx[0];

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

  const handleFighterPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 320, 320, 0.86);
      updateFighterField({ photoUrl: dataUrl });
      flash('Character photo uploaded & cropped!');
    } catch (err) {
      flash(`⚠️ ${err.message}`);
    }
  };

  const handleFighterAudioUpload = async (eventId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readAudioFileAsDataUrl(file);
      updateFighterAudio(eventId, { audioUrl: url, mode: 'audio' });
      flash(`Audio uploaded for "${eventId}"!`);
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
      const dataUrl = await compressImageFile(file, 1152, 648, 0.82);
      updateThemeField({ photoUrl: dataUrl, kind: 'photo' });
      flash('Background photo transformed into an animated arena!');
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
          flash('⚠️ Invalid CMS JSON format.');
          return;
        }
        onUpdateCms(parsed);
        if (parsed.fighters[0]) setSelectedFighterId(parsed.fighters[0].id);
        if (parsed.themes[0]) setSelectedThemeId(parsed.themes[0].id);
        flash('CMS backup imported successfully!');
      } catch {
        flash('⚠️ Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const tabs = [
    { id: 'fighters', label: 'Characters & Audio', icon: Users },
    { id: 'themes', label: 'SKUCET Themes & Photo FX', icon: ImageIcon },
    { id: 'moves', label: 'Signatures & Supers', icon: Zap },
    { id: 'vfx', label: 'VFX Effects', icon: Sparkles },
    { id: 'settings', label: 'Settings & Telugu TTS', icon: Settings },
  ];

  const teluguVoices = voices.filter((v) => /te[-_]?in|telugu/i.test(`${v.lang} ${v.name}`));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Studio Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="font-display text-2xl text-cyan-300 text-stroke sm:text-3xl">
              Developer CMS Studio
            </h1>
            <p className="text-xs text-white/70">
              Create & edit characters, upload SKUCET corridor photos into animated themes, add moves/VFX & Telugu TTS.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportCmsJson(cms)}
            className="btn-arcade-dark py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-sku-gold" /> Export JSON
          </button>
          <label className="btn-arcade-dark cursor-pointer py-2 text-xs">
            <Upload className="h-3.5 w-3.5 text-cyan-300" /> Import JSON
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            onClick={() => {
              if (window.confirm('Reset all characters, themes, moves & settings back to defaults?')) {
                onResetCms();
                flash('Reset to SKU Warriors defaults.');
              }
            }}
            className="btn-arcade-oxide py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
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

      {/* ============================ TAB: FIGHTERS ============================ */}
      {tab === 'fighters' && fighter && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Fighter List Sidebar */}
          <div className="card-arcade p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                Fighters ({cms.fighters.length})
              </span>
              <button
                onClick={() => {
                  const created = newBlankFighter(cms.moves);
                  mutate((d) => {
                    d.fighters.push(created);
                    return d;
                  }, 'New character created!');
                  setSelectedFighterId(created.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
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

          {/* Fighter Editor */}
          <div className="space-y-5 lg:col-span-9">
            <div className="card-arcade p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FighterAvatar fighter={fighter} size="lg" />
                  <div>
                    <h2 className="font-display text-xl text-white">{fighter.name}</h2>
                    <div className="text-xs font-bold text-cyan-300">{fighter.dept}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-arcade-cyan cursor-pointer py-1.5 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload Face Photo
                    <input type="file" accept="image/*" onChange={handleFighterPhotoUpload} className="hidden" />
                  </label>
                  {fighter.photoUrl && (
                    <button
                      onClick={() => updateFighterField({ photoUrl: '' })}
                      className="btn-arcade-dark py-1.5 text-xs"
                    >
                      Clear Photo
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const clone = {
                        ...structuredClone(fighter),
                        id: `fighter-${Date.now()}`,
                        name: `${fighter.name} Copy`,
                      };
                      mutate((d) => {
                        d.fighters.push(clone);
                        return d;
                      }, 'Fighter duplicated!');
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
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Live Fighter Preview inside active theme */}
              <div className="mb-4 overflow-hidden rounded-xl border-2 border-black aspect-[21/7]">
                <ArenaPreviewCanvas theme={theme} leftFighter={fighter} showFighters />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Fighter Name</label>
                  <input
                    value={fighter.name}
                    onChange={(e) => updateFighterField({ name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Department / Block Tag</label>
                  <input
                    value={fighter.dept}
                    onChange={(e) => updateFighterField({ dept: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Nickname</label>
                  <input
                    value={fighter.nickname || ''}
                    onChange={(e) => updateFighterField({ nickname: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="text-[10px] font-bold uppercase text-white/60">Catchphrase (Telugu / English)</label>
                  <input
                    value={fighter.catchphrase || ''}
                    onChange={(e) => updateFighterField({ catchphrase: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-telugu text-sm text-sku-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Outfit Style</label>
                  <select
                    value={fighter.outfit}
                    onChange={(e) => updateFighterField({ outfit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  >
                    {OUTFIT_STYLES.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Accessory</label>
                  <select
                    value={fighter.accessory}
                    onChange={(e) => updateFighterField({ accessory: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  >
                    {ACCESSORY_OPTIONS.map((a) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/60">Weapon / Campus Prop</label>
                  <select
                    value={fighter.prop}
                    onChange={(e) => updateFighterField({ prop: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                  >
                    {PROP_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>

                {/* Colors */}
                <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-3">
                  {[
                    ['primaryColor', 'Outfit'],
                    ['secondaryColor', 'Trim'],
                    ['accentColor', 'Belt'],
                    ['auraColor', 'Super Aura'],
                    ['skinColor', 'Skin'],
                  ].map(([field, label]) => (
                    <label key={field} className="flex items-center gap-2 rounded-xl border border-white/10 bg-sku-ink px-3 py-1.5 text-xs">
                      <input
                        type="color"
                        value={fighter[field] || '#ffb703'}
                        onChange={(e) => updateFighterField({ [field]: e.target.value })}
                        className="h-6 w-7 cursor-pointer rounded bg-transparent"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                {/* Signature & Super Move assignment */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-cyan-300">Signature Move [H]</label>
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

              {/* Stats Sliders */}
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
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

            {/* Audio Clips & Telugu Text-to-Audio Bank */}
            <div className="card-arcade p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg text-sku-gold">
                    Character Audio & Telugu Text-to-Speech (TTS)
                  </h3>
                  <p className="text-xs text-white/65">
                    For every event, choose <b>Telugu TTS</b>, <b>Custom Audio Upload (.mp3/.wav)</b>, or <b>Both</b>!
                  </p>
                </div>
              </div>

              <div className="space-y-3">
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
                          placeholder="Type Telugu dialogue (e.g., తగ్గేదే లే!)"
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
                      {entry.audioUrl && (
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-emerald-300">
                          <span>Custom audio clip attached</span>
                          <button
                            onClick={() => updateFighterAudio(ev.id, { audioUrl: '', mode: 'tts' })}
                            className="text-red-300 hover:underline"
                          >
                            Remove clip
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: THEMES & PHOTO CONVERTER ============================ */}
      {tab === 'themes' && theme && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="card-arcade p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                Arenas ({cms.themes.length})
              </span>
              <button
                onClick={() => {
                  const created = newBlankTheme();
                  mutate((d) => {
                    d.themes.push(created);
                    return d;
                  }, 'New theme added!');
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
                    {t.photoUrl ? '📷 Photo Theme' : `🏛 ${t.blockPreset}`} • {t.filter}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card-arcade p-5 lg:col-span-9">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-white">Photo → Animated Theme Converter</h2>
                <p className="text-xs text-white/65">
                  Upload any real photo of SKUCET A-Block, B-Block, C-Block (or any place) to animate & stylize it live!
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn-arcade-gold cursor-pointer py-2 text-xs">
                  <Upload className="h-4 w-4" /> Upload Corridor Photo
                  <input type="file" accept="image/*" onChange={handleThemePhotoUpload} className="hidden" />
                </label>
                {theme.photoUrl && (
                  <button
                    onClick={() => updateThemeField({ photoUrl: '', kind: 'procedural' })}
                    className="btn-arcade-dark py-2 text-xs"
                  >
                    Use SKUCET Built-in Block
                  </button>
                )}
                {cms.themes.length > 1 && (
                  <button
                    onClick={() => {
                      const next = cms.themes.find((x) => x.id !== theme.id);
                      mutate((d) => {
                        d.themes = d.themes.filter((x) => x.id !== theme.id);
                        return d;
                      }, 'Theme removed.');
                      if (next) setSelectedThemeId(next.id);
                    }}
                    className="btn-arcade-oxide py-2 text-xs"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Live Animated Theme Preview */}
            <div className="mb-4 overflow-hidden rounded-2xl border-4 border-black aspect-video shadow-arcade">
              <ArenaPreviewCanvas theme={theme} leftFighter={cms.fighters[0]} rightFighter={cms.fighters[1]} showFighters />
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
                <label className="text-[10px] font-bold uppercase text-white/60">Subtitle / Area</label>
                <input
                  value={theme.subtitle || ''}
                  onChange={(e) => updateThemeField({ subtitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Building Sign Text</label>
                <input
                  value={theme.signText || ''}
                  onChange={(e) => updateThemeField({ signText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-sku-gold"
                />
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
                <label className="text-[10px] font-bold uppercase text-white/60">Built-in Block Layout</label>
                <select
                  value={theme.blockPreset || 'a-block'}
                  onChange={(e) => updateThemeField({ blockPreset: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="a-block">A-Block Outer Corridor</option>
                  <option value="b-block">B-Block Arched Lab Corridor</option>
                  <option value="c-block">C-Block Courtyard & Lights</option>
                </select>
              </div>

              <div className="rounded-xl border border-white/10 bg-sku-ink/70 p-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>Filter & FX Intensity</span>
                  <span className="text-sku-gold">{Math.round((theme.intensity ?? 0.78) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={theme.intensity ?? 0.78}
                  onChange={(e) => updateThemeField({ intensity: Number(e.target.value) })}
                  className="mt-1 w-full accent-amber-400"
                />
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-sku-ink/70 p-3 text-xs font-bold">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={theme.parallax !== false}
                    onChange={(e) => updateThemeField({ parallax: e.target.checked })}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  Parallax
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={theme.crowd !== false}
                    onChange={(e) => updateThemeField({ crowd: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                  Student Crowd
                </label>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-sku-ink/70 p-2 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={theme.glowColor || '#ffb703'}
                    onChange={(e) => updateThemeField({ glowColor: e.target.value })}
                    className="h-6 w-7"
                  />
                  Glow
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={theme.trimColor || '#b9312a'}
                    onChange={(e) => updateThemeField({ trimColor: e.target.value })}
                    className="h-6 w-7"
                  />
                  Trim
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={theme.facadeColor || '#f5ead2'}
                    onChange={(e) => updateThemeField({ facadeColor: e.target.value })}
                    className="h-6 w-7"
                  />
                  Wall
                </label>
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
                Moves Library ({cms.moves.length})
              </span>
              <button
                onClick={() => {
                  const created = {
                    id: `move-${Date.now()}`,
                    name: 'New Campus Special',
                    type: 'signature',
                    damage: 18,
                    range: 360,
                    cooldown: 2.3,
                    knockback: 460,
                    startup: 0.16,
                    vfxId: cms.vfx[0]?.id || '',
                    callText: 'MEGA ATTACK!',
                  };
                  mutate((d) => {
                    d.moves.push(created);
                    return d;
                  }, 'New move added!');
                  setSelectedMoveId(created.id);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sku-gold px-2.5 py-1 text-[11px] font-black text-sku-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add Move
              </button>
            </div>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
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
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl text-white">{move.name}</h2>
              {cms.moves.length > 2 && (
                <button
                  onClick={() => {
                    const next = cms.moves.find((x) => x.id !== move.id);
                    mutate((d) => {
                      d.moves = d.moves.filter((x) => x.id !== move.id);
                      return d;
                    }, 'Move deleted.');
                    if (next) setSelectedMoveId(next.id);
                  }}
                  className="btn-arcade-oxide py-1.5 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Move Name</label>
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
                  <option value="signature">Signature Move [H]</option>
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
                <label className="text-[10px] font-bold uppercase text-white/60">Linked VFX Effect</label>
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
                VFX Effects ({cms.vfx.length})
              </span>
              <button
                onClick={() => {
                  const created = {
                    id: `vfx-${Date.now()}`,
                    name: 'Custom Neon Burst',
                    kind: 'projectile',
                    primaryColor: '#ff006e',
                    secondaryColor: '#00f5d4',
                    screenShake: 14,
                    particleCount: 30,
                    glow: true,
                    label: 'BURST',
                  };
                  mutate((d) => {
                    d.vfx.push(created);
                    return d;
                  }, 'New VFX effect created!');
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
                <label className="text-[10px] font-bold uppercase text-white/60">Visual Kind</label>
                <select
                  value={vfx.kind}
                  onChange={(e) => updateVfxField({ kind: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value="projectile">Projectile / Spinning Orb</option>
                  <option value="beam">Laser / Lightning Beam</option>
                  <option value="shockwave">Ground Shockwave</option>
                  <option value="tornado">Cyclone / Tornado</option>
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
              <div className="rounded-xl border border-white/10 bg-sku-ink/70 p-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>Screen Shake</span>
                  <span className="text-sku-gold">{vfx.screenShake}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="28"
                  value={vfx.screenShake}
                  onChange={(e) => updateVfxField({ screenShake: Number(e.target.value) })}
                  className="mt-1 w-full accent-amber-400"
                />
              </div>
              <div className="rounded-xl border border-white/10 bg-sku-ink/70 p-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>Particle Count</span>
                  <span className="text-cyan-300">{vfx.particleCount}</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="60"
                  value={vfx.particleCount}
                  onChange={(e) => updateVfxField({ particleCount: Number(e.target.value) })}
                  className="mt-1 w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================ TAB: SETTINGS & TELUGU TTS ============================ */}
      {tab === 'settings' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card-arcade p-5 space-y-4">
            <h2 className="font-display text-xl text-sku-gold">Global Game Settings</h2>
            <div>
              <label className="text-[10px] font-bold uppercase text-white/60">Game Title</label>
              <input
                value={cms.settings.gameTitle}
                onChange={(e) => mutate((d) => { d.settings.gameTitle = e.target.value; return d; })}
                className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 font-display text-sm text-sku-gold"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Best of Rounds</label>
                <select
                  value={cms.settings.bestOf}
                  onChange={(e) => mutate((d) => { d.settings.bestOf = Number(e.target.value); return d; })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                >
                  <option value={1}>Best of 1</option>
                  <option value={3}>Best of 3</option>
                  <option value={5}>Best of 5</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/60">Round Timer (s)</label>
                <input
                  type="number"
                  min={30}
                  max={180}
                  value={cms.settings.roundTime}
                  onChange={(e) => mutate((d) => { d.settings.roundTime = Number(e.target.value) || 99; return d; })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-sku-ink px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                ['sfxEnabled', 'Arcade SFX'],
                ['musicEnabled', 'Battle Beat Music'],
                ['ttsEnabled', 'Telugu TTS Voices'],
                ['showTeluguSubtitles', 'Telugu Subtitles'],
                ['screenShakeEnabled', 'Screen Shake FX'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-sku-ink/70 p-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(cms.settings[key])}
                    onChange={(e) => mutate((d) => { d.settings[key] = e.target.checked; return d; })}
                    className="h-4 w-4 accent-amber-400"
                  />
                  {label}
                </label>
              ))}
            </div>
            <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
              <Save className="h-3.5 w-3.5" /> All CMS changes auto-save in your browser! Export JSON to back up.
            </div>
          </div>

          <div className="card-arcade p-5 space-y-4">
            <h2 className="font-display text-xl text-cyan-300">Telugu Text-to-Audio (TTS) Tester</h2>
            <p className="text-xs text-white/70">
              Detected Telugu voices on this browser: <b className="text-sku-gold">{teluguVoices.length}</b>
              {teluguVoices.length === 0 && ' (Tip: Chrome/Edge on Windows or Android supports Telugu te-IN voices; if none appear, upload .mp3/.wav clips in Characters → Audio!)'}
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
              <label className="text-[10px] font-bold uppercase text-white/60">Test Telugu Phrase</label>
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
