import React from 'react';
import { Flame, Users, Trophy, Wifi, ArrowRight, Zap, Coins, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import ArenaPreviewCanvas from './ArenaPreviewCanvas';
import FighterAvatar from './FighterAvatar';
import { DAILY_CHALLENGES, SUPER_STYLES } from '../game/types';
import { getRankForXp } from '../data/storage';

export default function HomeScreen({
  cms,
  playerProfile,
  onUnlockOrEquipStyle,
  onLaunchDailyMudda,
  onStartQuickMode,
  onNavigate,
}) {
  const defaultTheme = cms.themes[0];
  const f1 = cms.fighters[0];
  const f2 = cms.fighters[1] || cms.fighters[0];
  const { current: rank, next: nextRank } = getRankForXp(playerProfile?.xp || 0);

  const modes = [
    {
      id: 'ai',
      title: 'VS Computer',
      subtitle: 'Easy / Medium / Hard AI',
      desc: 'Test 440V Tester stabs, Piller wire cuts & Anantapur Telugu supers across School & SKUCET!',
      icon: Flame,
      color: 'from-amber-400 to-orange-600',
      action: () => onStartQuickMode('ai'),
    },
    {
      id: 'local',
      title: 'Local 1v1',
      subtitle: 'Same Keyboard + Touch',
      desc: 'Grab your friend on one PC or mobile screen and settle the Rayalaseema rivalry live.',
      icon: Users,
      color: 'from-cyan-400 to-blue-600',
      action: () => onStartQuickMode('local'),
    },
    {
      id: 'online',
      title: 'Online Room ID',
      subtitle: 'Play With Friends',
      desc: 'Create a live room (e.g. SKU-4821), share the Room ID, and fight head-to-head.',
      icon: Wifi,
      color: 'from-emerald-400 to-teal-600',
      action: () => onNavigate('online'),
    },
    {
      id: 'tournament',
      title: 'Story / Tourney',
      subtitle: 'School → SKUCET Bosses',
      desc: 'Climb from ZP High School & Transformer Yard through A, B & C-Block champions!',
      icon: Trophy,
      color: 'from-pink-500 to-sku-oxide',
      action: () => onNavigate('tournament'),
    },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-halftone">
      {/* Live 3D Animated Hero Stage */}
      <section className="relative overflow-hidden border-b-4 border-black">
        <div className="absolute inset-0">
          <ArenaPreviewCanvas
            theme={defaultTheme}
            leftFighter={f1}
            rightFighter={f2}
            referee={cms.referee}
            showFighters
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sku-ink via-sku-ink/40 to-sku-ink/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-sku-ink/85 via-transparent to-sku-ink/65" />
        </div>

        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-12 md:flex-row md:items-center md:py-16">
          <div className="max-w-2xl">
            <div className="skew-badge mb-4 inline-flex items-center gap-2 rounded-lg border-2 border-black bg-sku-gold px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-sku-ink shadow-arcade-sm">
              <span>⚡ ANANTAPUR • RAW SCHOOL & SKUCET 3D BRAWLER</span>
            </div>

            <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-white text-stroke-lg sm:text-6xl lg:text-7xl">
              <span className="block text-sku-gold">{cms.settings.gameTitle || 'SKU WARRIORS'}</span>
              <span className="mt-2 block text-2xl font-bold tracking-wide text-cyan-300 text-stroke sm:text-3xl">
                440V ELECTRICAL SKILLS • RAYALASEEMA SLANG
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base font-medium text-white/90 sm:text-lg">
              Battle across the <b>ZP High School Courtyard</b>, <b>11kV Transformer Yard</b>, and <b>SKUCET A/B/C Blocks</b> with 3D Warriors wielding Line Testers, Pillers & Multimeters in authentic
              <span className="font-telugu font-bold text-sku-gold"> అనంతపురం తెలుగు</span> style!
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => onStartQuickMode('ai')} className="btn-arcade-gold text-base">
                <Flame className="h-5 w-5" />
                Play Now
              </button>
              <button onClick={() => onLaunchDailyMudda(DAILY_CHALLENGES[0])} className="btn-arcade-oxide text-base">
                <Zap className="h-5 w-5" />
                Today’s Mudda
              </button>
              <button onClick={() => onNavigate('online')} className="btn-arcade-cyan text-base">
                <Wifi className="h-5 w-5" />
                Online Room ID
              </button>
            </div>
          </div>

          {/* 3D Warriors Roster Preview Card */}
          <div className="card-arcade w-full max-w-sm p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                3D Warriors ({cms.fighters.length})
              </span>
              <button
                onClick={() => onStartQuickMode('ai')}
                className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-cyan-200"
              >
                Select Fighter <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {cms.fighters.slice(0, 6).map((fighter) => (
                <button
                  key={fighter.id}
                  onClick={() => onStartQuickMode('ai')}
                  className="flex flex-col items-center rounded-xl border border-white/10 bg-sku-ink/70 p-2 text-center transition-transform hover:-translate-y-0.5 hover:border-sku-gold/60"
                >
                  <FighterAvatar fighter={fighter} size="md" />
                  <div className="mt-1.5 w-full truncate text-[11px] font-bold text-white">
                    {fighter.name}
                  </div>
                  <div className="w-full truncate text-[9px] font-semibold uppercase text-cyan-300/80">
                    {fighter.dept}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Marquee */}
      <div className="overflow-hidden border-b-2 border-black bg-sku-oxide py-2">
        <div className="flex w-[200%] animate-marquee items-center gap-8 whitespace-nowrap font-display text-xs tracking-widest text-amber-100">
          <span>★ ZP HIGH SCHOOL COURTYARD</span>
          <span>★ 11KV EEE TRANSFORMER YARD</span>
          <span>★ 440V TESTER & PILLER SKILLS</span>
          <span>★ LANGA VONI & SCHOOL UNIFORM 3D WARRIORS</span>
          <span>★ ANANTAPUR TELUGU TAUNTS</span>
          <span>★ ONLINE ROOM IDs</span>
          <span>★ ZP HIGH SCHOOL COURTYARD</span>
          <span>★ 11KV EEE TRANSFORMER YARD</span>
          <span>★ 440V TESTER & PILLER SKILLS</span>
          <span>★ LANGA VONI & SCHOOL UNIFORM 3D WARRIORS</span>
          <span>★ ANANTAPUR TELUGU TAUNTS</span>
          <span>★ ONLINE ROOM IDs</span>
        </div>
      </div>

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-10">
        {/* Modes Grid */}
        <div>
          <div className="mb-5">
            <h2 className="font-display text-2xl text-white text-stroke sm:text-3xl">
              Battle Modes
            </h2>
            <p className="text-sm text-white/70">Solo AI, Local 2-Player, Story Bracket, or Live Online Room Codes.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modes.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={m.action}
                  className="card-arcade group flex flex-col items-start p-5 text-left transition-all hover:-translate-y-1 hover:border-sku-gold"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-gradient-to-br ${m.color} shadow-arcade-sm transition-transform group-hover:scale-110`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-sku-gold">
                    {m.subtitle}
                  </div>
                  <h3 className="mt-1 font-display text-xl text-white">{m.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">{m.desc}</p>
                  <div className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Enter <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* FightKaro-Style "నేటి సవాల్ • TODAY'S MUDDA" Daily Challenges */}
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-pink-400">
                ⚡ FightKaro Special Mode
              </span>
              <h2 className="font-display text-2xl text-white text-stroke sm:text-3xl">
                నేటి సవాల్ • Today’s Campus Mudda
              </h2>
            </div>
            <span className="text-xs font-bold text-white/65">
              Beat special rules challenges to earn big SKU Coins!
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {DAILY_CHALLENGES.map((ch) => {
              const cleared = playerProfile?.completedMuddas?.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className="card-arcade flex flex-col justify-between border-pink-500/35 p-5 transition-all hover:border-sku-gold"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-pink-500/20 px-2 py-0.5 font-telugu text-[10px] font-extrabold text-pink-300">
                        {ch.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-black text-sku-gold">
                        <Coins className="h-3.5 w-3.5" /> +{ch.rewardCoins}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-lg text-white">{ch.title}</h3>
                    <div className="font-telugu text-xs font-bold text-amber-300">{ch.teluguTitle}</div>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">{ch.desc}</p>
                  </div>

                  <button
                    onClick={() => onLaunchDailyMudda(ch)}
                    className={`mt-4 w-full text-xs ${cleared ? 'btn-arcade-dark border-emerald-400/50 text-emerald-300' : 'btn-arcade-gold'}`}
                  >
                    {cleared ? <CheckCircle2 className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                    {cleared ? 'Completed • Play Again' : 'Fight Mudda Challenge'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Player Rank & Unlockable FightKaro "Super Styles" */}
        {playerProfile && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-arcade flex flex-col justify-between p-5 lg:col-span-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                  Your Warrior Profile
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-gradient-to-br from-amber-400 to-sku-oxide text-2xl shadow-arcade-sm">
                    {rank.icon}
                  </div>
                  <div>
                    <div className="font-display text-xl text-white">{rank.title}</div>
                    <div className="text-xs font-bold text-sku-gold">
                      {playerProfile.xp} XP • {playerProfile.wins} Wins • {playerProfile.streak} Streak 🔥
                    </div>
                  </div>
                </div>
                {nextRank && (
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-bold text-white/70">
                      <span>Next Rank: {nextRank.icon} {nextRank.title}</span>
                      <span>{playerProfile.xp} / {nextRank.minXp} XP</span>
                    </div>
                    <div className="mt-1 h-3 overflow-hidden rounded-full border border-black bg-sku-ink">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-sku-gold"
                        style={{ width: `${Math.min(100, (playerProfile.xp / nextRank.minXp) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-400/30 bg-sku-ink/80 px-4 py-2.5">
                <span className="text-xs font-bold uppercase text-white/70">Available Balance</span>
                <span className="inline-flex items-center gap-1.5 font-display text-lg text-sku-gold">
                  <Coins className="h-5 w-5" /> {playerProfile.coins}
                </span>
              </div>
            </div>

            <div className="card-arcade p-5 lg:col-span-8">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-xl text-sku-gold">
                    <Sparkles className="h-5 w-5" /> Unlockable Super Styles
                  </h3>
                  <p className="text-xs text-white/70">
                    Spend SKU Coins earned from fights to upgrade your Super Move aura, voltage colors & damage!
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {SUPER_STYLES.map((st) => {
                  const unlocked = playerProfile.unlockedStyles.includes(st.id);
                  const equipped = playerProfile.equippedStyleId === st.id;
                  const canAfford = playerProfile.coins >= st.cost;
                  return (
                    <div
                      key={st.id}
                      className={`flex flex-col justify-between rounded-xl border-2 p-3.5 transition-all ${
                        equipped
                          ? 'border-sku-gold bg-amber-500/15 shadow-glowGold'
                          : 'border-white/10 bg-sku-ink/75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm text-white">{st.name}</span>
                          {st.primaryOverride && (
                            <span
                              className="h-4 w-8 rounded-full border border-black"
                              style={{ background: `linear-gradient(90deg, ${st.primaryOverride}, ${st.secondaryOverride})` }}
                            />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-white/70">{st.desc}</p>
                      </div>
                      <button
                        onClick={() => onUnlockOrEquipStyle(st)}
                        disabled={!unlocked && !canAfford}
                        className={`mt-3 w-full rounded-xl border-2 border-black py-1.5 text-xs font-black uppercase transition-all ${
                          equipped
                            ? 'bg-emerald-400 text-sku-ink'
                            : unlocked
                            ? 'bg-sku-gold text-sku-ink hover:bg-amber-300'
                            : canAfford
                            ? 'bg-cyan-400 text-sku-ink hover:bg-cyan-300'
                            : 'cursor-not-allowed bg-white/10 text-white/40'
                        }`}
                      >
                        {equipped ? (
                          '✓ Equipped'
                        ) : unlocked ? (
                          'Equip Style'
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Lock className="h-3 w-3" /> Unlock ({st.cost} Coins)
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
