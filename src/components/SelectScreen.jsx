import React, { useState } from 'react';
import { Flame, Volume2, Users, Cpu, ArrowLeft, Sparkles } from 'lucide-react';
import FighterAvatar from './FighterAvatar';
import ArenaPreviewCanvas from './ArenaPreviewCanvas';
import { soundEngine } from '../audio/soundEngine';
import { PROP_OPTIONS } from '../game/types';

function StatBar({ label, value, color }) {
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-14 font-bold uppercase text-white/70">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-black bg-sku-ink">
        <div className={`h-full ${color}`} style={{ width: `${Math.min(100, Math.max(12, value))}%` }} />
      </div>
      <span className="w-7 text-right font-bold text-white">{value}</span>
    </div>
  );
}

export default function SelectScreen({
  cms,
  initialMode = 'ai',
  onBack,
  onStartMatch,
}) {
  const [mode, setMode] = useState(initialMode);
  const [aiDifficulty, setAiDifficulty] = useState('medium');
  const [p1Id, setP1Id] = useState(cms.fighters[0]?.id);
  const [p2Id, setP2Id] = useState(cms.fighters[1]?.id || cms.fighters[0]?.id);
  const [themeId, setThemeId] = useState(cms.themes[0]?.id);
  const [activeSlot, setActiveSlot] = useState(0);

  const p1 = cms.fighters.find((f) => f.id === p1Id) || cms.fighters[0];
  const p2 = cms.fighters.find((f) => f.id === p2Id) || cms.fighters[1] || cms.fighters[0];
  const theme = cms.themes.find((t) => t.id === themeId) || cms.themes[0];

  const getMoveName = (id) => cms.moves.find((m) => m.id === id)?.name || 'Custom Move';
  const getPropName = (id) => PROP_OPTIONS.find((p) => p.id === id)?.label || 'Bare Hands';

  const pickFighter = (fighter) => {
    soundEngine.playSfx('ui');
    if (activeSlot === 0) {
      setP1Id(fighter.id);
      if (mode === 'local') setActiveSlot(1);
    } else {
      setP2Id(fighter.id);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <div>
            <h1 className="font-display text-2xl text-sku-gold text-stroke sm:text-3xl">
              Select Fighters & Arena
            </h1>
            <p className="text-xs text-white/70">Pick P1, P2, and a SKUCET Anantapur battle corridor.</p>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setMode('ai')}
            className={mode === 'ai' ? 'btn-arcade-gold py-2 text-xs' : 'btn-arcade-dark py-2 text-xs'}
          >
            <Cpu className="h-4 w-4" /> vs AI
          </button>
          <button
            onClick={() => setMode('local')}
            className={mode === 'local' ? 'btn-arcade-cyan py-2 text-xs' : 'btn-arcade-dark py-2 text-xs'}
          >
            <Users className="h-4 w-4" /> Local 1v1
          </button>
          {mode === 'ai' && (
            <select
              value={aiDifficulty}
              onChange={(e) => setAiDifficulty(e.target.value)}
              className="rounded-xl border-2 border-white/15 bg-sku-panel px-3 py-2 text-xs font-bold uppercase text-white outline-none focus:border-sku-gold"
            >
              <option value="easy">AI: Easy</option>
              <option value="medium">AI: Medium</option>
              <option value="hard">AI: Hard</option>
            </select>
          )}
        </div>
      </div>

      {/* Live Preview Stage + Versus Panels */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* P1 Card */}
        <div
          onClick={() => setActiveSlot(0)}
          className={`card-arcade cursor-pointer p-4 transition-all lg:col-span-3 ${
            activeSlot === 0 ? 'border-sku-gold shadow-glowGold' : 'opacity-90'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="skew-badge rounded bg-sku-gold px-2.5 py-0.5 text-[10px] font-black uppercase text-sku-ink">
              <span>Player 1</span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.triggerFighterEvent(p1, 'intro');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-cyan-300 hover:bg-white/20"
            >
              <Volume2 className="h-3 w-3" /> Voice
            </button>
          </div>
          <div className="flex items-center gap-3">
            <FighterAvatar fighter={p1} size="lg" />
            <div className="min-w-0">
              <div className="truncate font-display text-lg text-white">{p1.name}</div>
              <div className="text-[11px] font-bold uppercase text-cyan-300">{p1.dept}</div>
              <div className="mt-1 truncate font-telugu text-xs text-sku-gold">{p1.catchphrase}</div>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <StatBar label="HP" value={p1.stats?.hp || 100} color="bg-emerald-400" />
            <StatBar label="PWR" value={p1.stats?.power || 80} color="bg-red-500" />
            <StatBar label="SPD" value={p1.stats?.speed || 80} color="bg-cyan-400" />
            <StatBar label="DEF" value={p1.stats?.defense || 75} color="bg-amber-400" />
          </div>
          <div className="mt-3 rounded-xl border border-white/10 bg-sku-ink/70 p-2 text-[11px]">
            <div className="text-white/60">Tool: <span className="font-bold text-amber-300">{getPropName(p1.prop)}</span></div>
            <div className="text-white/60">Skill: <span className="font-bold text-cyan-300">{getMoveName(p1.signatureMoveId)}</span></div>
            <div className="text-white/60">Super: <span className="font-bold text-sku-gold">{getMoveName(p1.superMoveId)}</span></div>
          </div>
        </div>

        {/* Center Live Arena Preview */}
        <div className="card-arcade relative overflow-hidden lg:col-span-6">
          <div className="aspect-video w-full">
            <ArenaPreviewCanvas
              theme={theme}
              leftFighter={p1}
              rightFighter={p2}
              referee={cms.referee}
              showFighters
            />
          </div>
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 py-2.5">
            <div>
              <div className="font-display text-sm text-sku-gold sm:text-base">{theme.name}</div>
              <div className="text-[11px] font-semibold text-white/80">{theme.subtitle}</div>
            </div>
            <span className="rounded-lg border border-cyan-400/50 bg-sku-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase text-cyan-300">
              {theme.filter} • {theme.weather}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-black bg-sku-panel px-4 py-3">
            <div className="text-[11px] font-bold text-white/75">
              Click <span className="text-sku-gold">P1</span> or <span className="text-cyan-300">P2</span> card, then pick a fighter below.
            </div>
            <button
              onClick={() => onStartMatch({ p1, p2, theme, mode, aiDifficulty })}
              className="btn-arcade-gold px-6 py-2.5 text-sm"
            >
              <Flame className="h-4 w-4" />
              Fight!
            </button>
          </div>
        </div>

        {/* P2 Card */}
        <div
          onClick={() => setActiveSlot(1)}
          className={`card-arcade cursor-pointer p-4 transition-all lg:col-span-3 ${
            activeSlot === 1 ? 'border-cyan-400 shadow-glowCyan' : 'opacity-90'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="skew-badge rounded bg-cyan-400 px-2.5 py-0.5 text-[10px] font-black uppercase text-sku-ink">
              <span>{mode === 'ai' ? 'CPU / P2' : 'Player 2'}</span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.triggerFighterEvent(p2, 'intro');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-cyan-300 hover:bg-white/20"
            >
              <Volume2 className="h-3 w-3" /> Voice
            </button>
          </div>
          <div className="flex items-center gap-3">
            <FighterAvatar fighter={p2} size="lg" />
            <div className="min-w-0">
              <div className="truncate font-display text-lg text-white">{p2.name}</div>
              <div className="text-[11px] font-bold uppercase text-cyan-300">{p2.dept}</div>
              <div className="mt-1 truncate font-telugu text-xs text-sku-gold">{p2.catchphrase}</div>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <StatBar label="HP" value={p2.stats?.hp || 100} color="bg-emerald-400" />
            <StatBar label="PWR" value={p2.stats?.power || 80} color="bg-red-500" />
            <StatBar label="SPD" value={p2.stats?.speed || 80} color="bg-cyan-400" />
            <StatBar label="DEF" value={p2.stats?.defense || 75} color="bg-amber-400" />
          </div>
          <div className="mt-3 rounded-xl border border-white/10 bg-sku-ink/70 p-2 text-[11px]">
            <div className="text-white/60">Tool: <span className="font-bold text-amber-300">{getPropName(p2.prop)}</span></div>
            <div className="text-white/60">Skill: <span className="font-bold text-cyan-300">{getMoveName(p2.signatureMoveId)}</span></div>
            <div className="text-white/60">Super: <span className="font-bold text-sku-gold">{getMoveName(p2.superMoveId)}</span></div>
          </div>
        </div>
      </div>

      {/* Roster Grid */}
      <div className="mt-6">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-lg text-white">Warriors Roster</h2>
          <span className="text-xs font-bold text-white/60">
            Selecting for: <span className={activeSlot === 0 ? 'text-sku-gold' : 'text-cyan-300'}>{activeSlot === 0 ? 'Player 1' : 'Player 2'}</span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {cms.fighters.map((f) => {
            const isP1 = f.id === p1Id;
            const isP2 = f.id === p2Id;
            return (
              <button
                key={f.id}
                onClick={() => pickFighter(f)}
                className={`card-arcade relative flex flex-col items-center p-3 text-center transition-all hover:-translate-y-1 ${
                  isP1 && isP2
                    ? 'border-purple-400'
                    : isP1
                    ? 'border-sku-gold shadow-glowGold'
                    : isP2
                    ? 'border-cyan-400 shadow-glowCyan'
                    : 'hover:border-white/40'
                }`}
              >
                {isP1 && (
                  <span className="absolute left-2 top-2 rounded bg-sku-gold px-1.5 py-0.5 text-[9px] font-black text-black">P1</span>
                )}
                {isP2 && (
                  <span className="absolute right-2 top-2 rounded bg-cyan-400 px-1.5 py-0.5 text-[9px] font-black text-black">P2</span>
                )}
                <FighterAvatar fighter={f} size="lg" />
                <div className="mt-2 w-full truncate text-xs font-extrabold text-white">{f.name}</div>
                <div className="w-full truncate text-[10px] font-semibold text-white/60">{f.dept}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Arena Theme Picker */}
      <div className="mt-6">
        <h2 className="mb-2.5 flex items-center gap-2 font-display text-lg text-white">
          <Sparkles className="h-5 w-5 text-sku-gold" />
          SKUCET Campus Arenas & Custom Themes
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cms.themes.map((t) => {
            const selected = t.id === themeId;
            return (
              <button
                key={t.id}
                onClick={() => {
                  soundEngine.playSfx('ui');
                  setThemeId(t.id);
                }}
                className={`card-arcade overflow-hidden text-left transition-all hover:-translate-y-1 ${
                  selected ? 'border-sku-gold shadow-glowGold' : 'hover:border-white/40'
                }`}
              >
                <div
                  className="relative h-24 w-full"
                  style={{
                    background: t.photoUrl
                      ? `center/cover url(${t.photoUrl})`
                      : `linear-gradient(135deg, ${t.skyTop || '#2f1f4e'}, ${t.skyMid || '#c84b31'}, ${t.trimColor || '#b9312a'})`,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="truncate rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase text-sku-gold">
                      {t.signText || t.name}
                    </span>
                    <span className="rounded bg-cyan-500/30 px-1.5 py-0.5 text-[9px] font-bold uppercase text-cyan-200">
                      {t.filter}
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <div className="truncate text-sm font-bold text-white">{t.name}</div>
                  <div className="truncate text-[11px] text-white/65">{t.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
