import React from 'react';
import { Flame, Users, Trophy, Wifi, Sliders, Sparkles, Volume2, Image as ImageIcon, ArrowRight } from 'lucide-react';
import ArenaPreviewCanvas from './ArenaPreviewCanvas';
import FighterAvatar from './FighterAvatar';

export default function HomeScreen({ cms, onStartQuickMode, onNavigate }) {
  const defaultTheme = cms.themes[0];
  const f1 = cms.fighters[0];
  const f2 = cms.fighters[1] || cms.fighters[0];

  const modes = [
    {
      id: 'ai',
      title: 'VS Computer',
      subtitle: 'Easy / Medium / Hard AI',
      desc: 'Test your combos & Telugu super moves right inside SKUCET A, B & C blocks.',
      icon: Flame,
      color: 'from-amber-400 to-orange-600',
      action: () => onStartQuickMode('ai'),
    },
    {
      id: 'local',
      title: 'Local 1v1',
      subtitle: 'Same Keyboard + Touch',
      desc: 'Grab your friend on one PC or mobile screen and settle the campus rivalry.',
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
      subtitle: 'SKUCET Block Bracket',
      desc: 'Fight from A-Block to B-Block to C-Block to become the undisputed campus champion.',
      icon: Trophy,
      color: 'from-pink-500 to-sku-oxide',
      action: () => onNavigate('tournament'),
    },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-halftone">
      {/* Live Animated SKUCET Hero Stage */}
      <section className="relative overflow-hidden border-b-4 border-black">
        <div className="absolute inset-0">
          <ArenaPreviewCanvas theme={defaultTheme} leftFighter={f1} rightFighter={f2} showFighters />
          <div className="absolute inset-0 bg-gradient-to-t from-sku-ink via-sku-ink/45 to-sku-ink/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-sku-ink/85 via-transparent to-sku-ink/70" />
        </div>

        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-12 md:flex-row md:items-center md:py-16">
          <div className="max-w-2xl">
            <div className="skew-badge mb-4 inline-flex items-center gap-2 rounded-lg border-2 border-black bg-sku-gold px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-sku-ink shadow-arcade-sm">
              <span>⚡ SKUCET • ANANTAPUR EDITION</span>
            </div>

            <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-white text-stroke-lg sm:text-6xl lg:text-7xl">
              <span className="block text-sku-gold">{cms.settings.gameTitle || 'SKU WARRIORS'}</span>
              <span className="mt-2 block text-2xl font-bold tracking-wide text-cyan-300 text-stroke sm:text-3xl">
                A-BLOCK • B-BLOCK • C-BLOCK
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base font-medium text-white/90 sm:text-lg">
              Build your own squad, convert real college photos into animated fighting arenas, trigger
              <span className="font-telugu font-bold text-sku-gold"> తెలుగు</span> voice dialogues, and battle
              your friends online with Room IDs!
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => onStartQuickMode('ai')} className="btn-arcade-gold text-base">
                <Flame className="h-5 w-5" />
                Play Now
              </button>
              <button onClick={() => onNavigate('online')} className="btn-arcade-cyan text-base">
                <Wifi className="h-5 w-5" />
                Online Room ID
              </button>
              <button onClick={() => onNavigate('cms')} className="btn-arcade-dark text-base">
                <Sliders className="h-5 w-5 text-sku-gold" />
                Open CMS Studio
              </button>
            </div>
          </div>

          {/* Highlighted Roster Preview Card */}
          <div className="card-arcade w-full max-w-sm p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-sku-gold">
                Active Roster ({cms.fighters.length})
              </span>
              <button
                onClick={() => onNavigate('cms')}
                className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-cyan-200"
              >
                + Customize <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {cms.fighters.slice(0, 6).map((fighter) => (
                <div
                  key={fighter.id}
                  className="flex flex-col items-center rounded-xl border border-white/10 bg-sku-ink/70 p-2 text-center"
                >
                  <FighterAvatar fighter={fighter} size="md" />
                  <div className="mt-1.5 w-full truncate text-[11px] font-bold text-white">
                    {fighter.name}
                  </div>
                  <div className="w-full truncate text-[9px] font-semibold uppercase text-cyan-300/80">
                    {fighter.dept}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Campus Marquee */}
      <div className="overflow-hidden border-b-2 border-black bg-sku-oxide py-2">
        <div className="flex w-[200%] animate-marquee items-center gap-8 whitespace-nowrap font-display text-xs tracking-widest text-amber-100">
          <span>★ SKUCET A-BLOCK CORRIDOR</span>
          <span>★ SKUCET B-BLOCK LABS</span>
          <span>★ SKUCET C-BLOCK COURTYARD</span>
          <span>★ PHOTO TO ANIMATED THEME</span>
          <span>★ TELUGU TEXT-TO-AUDIO</span>
          <span>★ ONLINE ROOM IDs</span>
          <span>★ DEVELOPER CMS STUDIO</span>
          <span>★ SKUCET A-BLOCK CORRIDOR</span>
          <span>★ SKUCET B-BLOCK LABS</span>
          <span>★ SKUCET C-BLOCK COURTYARD</span>
          <span>★ PHOTO TO ANIMATED THEME</span>
          <span>★ TELUGU TEXT-TO-AUDIO</span>
          <span>★ ONLINE ROOM IDs</span>
          <span>★ DEVELOPER CMS STUDIO</span>
        </div>
      </div>

      {/* Modes Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl text-white text-stroke sm:text-3xl">
              Choose Your Battle Mode
            </h2>
            <p className="text-sm text-white/70">Pick a mode or customize everything in the CMS Studio.</p>
          </div>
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
                <div className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Enter <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        {/* CMS Feature Banner */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="card-arcade flex items-start gap-3 p-4">
            <div className="rounded-xl border border-black bg-amber-400 p-2.5 text-sku-ink">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold text-white">Photo → Animated Arena</h4>
              <p className="mt-1 text-xs text-white/70">
                Upload any SKUCET corridor photo and transform it with Anime, Neon, Sunset, Comic Halftone,
                or Dusk filters + live weather particles.
              </p>
            </div>
          </div>
          <div className="card-arcade flex items-start gap-3 p-4">
            <div className="rounded-xl border border-black bg-cyan-400 p-2.5 text-sku-ink">
              <Volume2 className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold text-white">Audio Clips + Telugu TTS</h4>
              <p className="mt-1 text-xs text-white/70">
                Assign custom <code className="text-cyan-300">.mp3/.wav</code> clips or type Telugu text
                like <span className="font-telugu text-sku-gold">"తగ్గేదే లే!"</span> for instant voice lines.
              </p>
            </div>
          </div>
          <div className="card-arcade flex items-start gap-3 p-4">
            <div className="rounded-xl border border-black bg-pink-500 p-2.5 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold text-white">Custom Moves & VFX CMS</h4>
              <p className="mt-1 text-xs text-white/70">
                Add new characters, edit stats, invent signature & super moves, and customize shockwave,
                laser, fire, or cyclone effects anytime.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
