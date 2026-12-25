import React, { useState } from 'react';
import { Trophy, Flame, CheckCircle2, Lock, ArrowLeft } from 'lucide-react';
import FighterAvatar from './FighterAvatar';

export default function TournamentScreen({ cms, onBack, onLaunchStage, progress }) {
  const [selectedHeroId, setSelectedHeroId] = useState(progress?.heroId || cms.fighters[0]?.id);
  const hero = cms.fighters.find((f) => f.id === selectedHeroId) || cms.fighters[0];

  const opponents = cms.fighters.filter((f) => f.id !== hero.id);
  const stageThemes = [
    cms.themes[0],
    cms.themes[1] || cms.themes[0],
    cms.themes[2] || cms.themes[0],
  ];

  const stages = [
    {
      index: 0,
      title: 'Stage 1: A-Block Qualifier',
      difficulty: 'easy',
      theme: stageThemes[0],
      opponent: opponents[0] || cms.fighters[0],
    },
    {
      index: 1,
      title: 'Stage 2: B-Block Semifinal',
      difficulty: 'medium',
      theme: stageThemes[1],
      opponent: opponents[1] || opponents[0] || cms.fighters[0],
    },
    {
      index: 2,
      title: 'Final: C-Block Boss Showdown',
      difficulty: 'hard',
      theme: stageThemes[2],
      opponent: opponents[opponents.length - 1] || cms.fighters[0],
    },
  ];

  const cleared = progress?.heroId === hero.id ? progress.cleared || 0 : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="font-display text-2xl text-sku-gold text-stroke sm:text-3xl">
              SKUCET Story & Tournament
            </h1>
            <p className="text-xs text-white/70">
              Conquer A-Block, B-Block, and C-Block to become the undisputed campus legend.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-sku-gold/50 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-sku-gold">
          <Trophy className="h-4 w-4" />
          Progress: {Math.min(3, cleared)} / 3 Cleared
        </div>
      </div>

      {/* Hero selection */}
      <div className="card-arcade mb-6 p-4">
        <div className="mb-3 text-xs font-bold uppercase tracking-widest text-cyan-300">
          Choose Your Champion
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {cms.fighters.map((f) => {
            const active = f.id === hero.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedHeroId(f.id)}
                className={`flex flex-col items-center rounded-xl border-2 p-2.5 transition-all ${
                  active
                    ? 'border-sku-gold bg-amber-500/15 shadow-glowGold'
                    : 'border-white/10 bg-sku-ink/60 hover:border-white/30'
                }`}
              >
                <FighterAvatar fighter={f} size="md" />
                <div className="mt-1.5 w-full truncate text-[11px] font-bold text-white">{f.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Stage Bracket */}
      <div className="grid gap-4 md:grid-cols-3">
        {stages.map((st) => {
          const isCleared = cleared > st.index;
          const isUnlocked = cleared >= st.index;
          return (
            <div
              key={st.index}
              className={`card-arcade flex flex-col overflow-hidden transition-all ${
                isUnlocked ? 'border-white/20 hover:border-sku-gold' : 'opacity-60'
              }`}
            >
              <div
                className="relative h-28 w-full p-3"
                style={{
                  background: st.theme.photoUrl
                    ? `center/cover url(${st.theme.photoUrl})`
                    : `linear-gradient(135deg, ${st.theme.skyTop}, ${st.theme.skyMid}, ${st.theme.trimColor})`,
                }}
              >
                <div className="absolute inset-0 bg-black/45" />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase text-sku-gold">
                      {st.theme.signText}
                    </span>
                    <span className="rounded bg-sku-oxide px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {st.difficulty}
                    </span>
                  </div>
                  <div className="font-display text-base text-white text-stroke">{st.title}</div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-center text-center">
                    <FighterAvatar fighter={hero} size="md" />
                    <span className="mt-1 text-[10px] font-bold text-sku-gold">YOU</span>
                  </div>
                  <span className="font-display text-lg text-white/60">VS</span>
                  <div className="flex flex-col items-center text-center">
                    <FighterAvatar fighter={st.opponent} size="md" />
                    <span className="mt-1 text-[10px] font-bold text-cyan-300">{st.opponent.name}</span>
                  </div>
                </div>

                <div className="mt-auto pt-4">
                  {isCleared ? (
                    <button
                      onClick={() => onLaunchStage({ p1: hero, p2: st.opponent, theme: st.theme, aiDifficulty: st.difficulty, stageIndex: st.index, heroId: hero.id })}
                      className="btn-arcade-dark w-full text-xs text-emerald-300 border-emerald-400/50"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Cleared • Replay
                    </button>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => onLaunchStage({ p1: hero, p2: st.opponent, theme: st.theme, aiDifficulty: st.difficulty, stageIndex: st.index, heroId: hero.id })}
                      className="btn-arcade-gold w-full text-xs"
                    >
                      <Flame className="h-4 w-4" /> Fight Stage {st.index + 1}
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-sku-ink py-2.5 text-xs font-bold text-white/40">
                      <Lock className="h-4 w-4" /> Beat Stage {st.index} First
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
