import React from 'react';
import { Flame, Home, Users, Trophy, Wifi, Sliders, Volume2, VolumeX } from 'lucide-react';

export default function Navbar({
  view,
  onNavigate,
  gameTitle,
  sfxEnabled,
  onToggleSound,
  roomCode,
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'select', label: 'Quick Fight', icon: Flame },
    { id: 'tournament', label: 'Story / Tourney', icon: Trophy },
    { id: 'online', label: 'Online Room', icon: Wifi },
    { id: 'cms', label: 'CMS Studio', icon: Sliders, accent: true },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-white/10 bg-sku-ink/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="group flex items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-black bg-gradient-to-br from-amber-300 via-orange-500 to-sku-oxide shadow-arcade-sm transition-transform group-hover:rotate-6">
            <Flame className="h-6 w-6 text-sku-ink" strokeWidth={2.8} />
          </div>
          <div>
            <div className="font-display text-lg leading-none tracking-wide text-sku-gold text-stroke">
              {gameTitle || 'SKU WARRIORS'}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300/90">
              SKUCET • ANANTAPUR
            </div>
          </div>
        </button>

        {/* Nav Buttons */}
        <nav className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  active
                    ? 'border-black bg-sku-gold text-sku-ink shadow-arcade-sm'
                    : item.accent
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                    : 'border-white/10 bg-sku-panel text-white/85 hover:border-sku-gold/50 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}

          {roomCode && (
            <button
              onClick={() => onNavigate('online')}
              className="hidden items-center gap-1.5 rounded-xl border-2 border-emerald-400/60 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-200 md:inline-flex"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {roomCode}
            </button>
          )}

          <button
            onClick={onToggleSound}
            title={sfxEnabled ? 'Mute Audio' : 'Unmute Audio'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white/10 bg-sku-panel text-white/90 hover:border-sku-gold/60"
          >
            {sfxEnabled ? <Volume2 className="h-4 w-4 text-sku-gold" /> : <VolumeX className="h-4 w-4 text-red-400" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
