import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Keyboard, Smartphone, Wifi } from 'lucide-react';
import { ARENA_WIDTH, ARENA_HEIGHT, DEFAULT_CONTROLS_P1, DEFAULT_CONTROLS_P2, EMPTY_INPUT } from '../game/types';
import { FightEngine } from '../game/engine';
import { soundEngine } from '../audio/soundEngine';
import FighterAvatar from './FighterAvatar';

export default function FightArena({
  cms,
  matchConfig,
  socket = null,
  roomCode = null,
  onExit,
  onRematch,
}) {
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const engineRef = useRef(null);
  const p1InputRef = useRef(EMPTY_INPUT());
  const p2InputRef = useRef(EMPTY_INPUT());
  const touchInputRef = useRef(EMPTY_INPUT());
  const cmsRef = useRef(cms);
  cmsRef.current = cms;

  const [hud, setHud] = useState({
    round: 1,
    wins: [0, 0],
    roundsToWin: Math.ceil((cms.settings.bestOf || 3) / 2),
    timer: cms.settings.roundTime || 99,
    phase: 'intro',
    p1: { hp: 100, maxHp: 100, meter: 25, combo: 0, sigReady: true },
    p2: { hp: 100, maxHp: 100, meter: 25, combo: 0, sigReady: true },
  });
  const [banner, setBanner] = useState(null);
  const [subtitle, setSubtitle] = useState(null);
  const [result, setResult] = useState(null);
  const [showTouch, setShowTouch] = useState(false);

  const { p1, p2, theme, mode, aiDifficulty } = matchConfig;
  const isOnlineHost = mode === 'online_host';
  const isOnlineGuest = mode === 'online_guest';

  useEffect(() => {
    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) setShowTouch(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const currentCms = cmsRef.current;
    soundEngine.applySettings(currentCms.settings);
    soundEngine.onSubtitle = (sub) => setSubtitle(sub);
    if (currentCms.settings.musicEnabled) soundEngine.startMusic();

    const engine = new FightEngine(canvas, overlayCanvasRef.current, {
      fighters: [p1, p2],
      referee: currentCms.referee,
      theme,
      moves: currentCms.moves,
      vfx: currentCms.vfx,
      mode,
      aiDifficulty,
      bestOf: currentCms.settings.bestOf || 3,
      roundTime: currentCms.settings.roundTime || 99,
      screenShakeEnabled: currentCms.settings.screenShakeEnabled !== false,
      onHudUpdate: (nextHud) => setHud(nextHud),
      onBanner: (b) => {
        setBanner(b);
        setTimeout(() => {
          setBanner((cur) => (cur && cur.id === b.id ? null : cur));
        }, 1250);
      },
      onMatchEnd: (res) => {
        setResult(res);
      },
      onSendState: isOnlineHost && socket
        ? (snap) => socket.emit('fight:state', snap)
        : null,
      onSendEvent: isOnlineHost && socket
        ? (evt) => socket.emit('fight:event', evt)
        : null,
    });

    engineRef.current = engine;
    engine.start();

    // Online Socket Listeners
    const onRemoteInput = ({ input }) => {
      if (isOnlineHost && engineRef.current) {
        engineRef.current.setInput(1, input);
      }
    };
    const onRemoteState = (snap) => {
      if (isOnlineGuest && engineRef.current) {
        engineRef.current.applySnapshot(snap);
      }
    };
    const onRemoteEvent = (evt) => {
      if (isOnlineGuest && engineRef.current) {
        engineRef.current.handleRemoteEvent(evt);
      }
    };

    if (socket) {
      socket.on('fight:input', onRemoteInput);
      socket.on('fight:state', onRemoteState);
      socket.on('fight:event', onRemoteEvent);
    }

    const syncLocalInputs = () => {
      const mergedP1 = {};
      Object.keys(p1InputRef.current).forEach((k) => {
        mergedP1[k] = Boolean(p1InputRef.current[k] || touchInputRef.current[k]);
      });

      if (isOnlineGuest && socket) {
        socket.emit('fight:input', mergedP1);
      } else if (engineRef.current) {
        engineRef.current.setInput(0, mergedP1);
        if (mode === 'local') {
          engineRef.current.setInput(1, p2InputRef.current);
        }
      }
    };

    const handleKey = (e, down) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      let changed = false;
      Object.entries(DEFAULT_CONTROLS_P1).forEach(([action, code]) => {
        if (e.code === code) {
          p1InputRef.current[action] = down;
          changed = true;
        }
      });
      if (mode === 'local') {
        Object.entries(DEFAULT_CONTROLS_P2).forEach(([action, code]) => {
          if (e.code === code) {
            p2InputRef.current[action] = down;
            changed = true;
          }
        });
      }
      // Allow single-player users to also use Arrow keys for P1
      if (mode !== 'local') {
        const arrowMap = {
          ArrowLeft: 'left',
          ArrowRight: 'right',
          ArrowUp: 'up',
          ArrowDown: 'down',
        };
        if (arrowMap[e.code]) {
          p1InputRef.current[arrowMap[e.code]] = down;
          changed = true;
        }
      }
      if (changed) syncLocalInputs();
    };

    const onKeyDown = (e) => handleKey(e, true);
    const onKeyUp = (e) => handleKey(e, false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (socket) {
        socket.off('fight:input', onRemoteInput);
        socket.off('fight:state', onRemoteState);
        socket.off('fight:event', onRemoteEvent);
      }
      engine.stop();
      soundEngine.stopMusic();
      soundEngine.onSubtitle = null;
    };
  }, [p1, p2, theme, mode, aiDifficulty, socket, isOnlineHost, isOnlineGuest]);

  const setTouchKey = (key, pressed) => {
    touchInputRef.current[key] = pressed;
    const merged = {};
    Object.keys(p1InputRef.current).forEach((k) => {
      merged[k] = Boolean(p1InputRef.current[k] || touchInputRef.current[k]);
    });
    if (isOnlineGuest && socket) {
      socket.emit('fight:input', merged);
    } else if (engineRef.current) {
      engineRef.current.setInput(0, merged);
    }
  };

  const p1Pct = Math.max(0, Math.min(100, (hud.p1.hp / Math.max(1, hud.p1.maxHp)) * 100));
  const p2Pct = Math.max(0, Math.min(100, (hud.p2.hp / Math.max(1, hud.p2.maxHp)) * 100));

  return (
    <div className="relative flex min-h-[calc(100vh-64px)] flex-col bg-sku-ink">
      {/* Top Bar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-sku-panel px-4 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <button onClick={onExit} className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-bold hover:bg-white/20">
            <ArrowLeft className="h-3.5 w-3.5" /> Exit
          </button>
          <span className="font-bold text-sku-gold">{theme.name}</span>
          {roomCode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300">
              <Wifi className="h-3 w-3" /> {roomCode}
            </span>
          )}
        </div>
        <button
          onClick={() => setShowTouch((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-bold text-cyan-300 hover:bg-white/20"
        >
          <Smartphone className="h-3.5 w-3.5" />
          {showTouch ? 'Hide Touch Pad' : 'Touch Controls'}
        </button>
      </div>

      {/* Arena Container */}
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-center p-2 sm:p-4">
        <div className="relative w-full overflow-hidden rounded-2xl border-4 border-black shadow-[0_12px_40px_rgba(0,0,0,0.8)]">
          <canvas
            ref={canvasRef}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            className="block h-auto w-full bg-sku-ink"
          />
          <canvas
            ref={overlayCanvasRef}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* ARCADE HUD OVERLAY */}
          <div className="pointer-events-none absolute inset-x-0 top-0 p-2 sm:p-4">
            <div className="grid grid-cols-12 items-start gap-2 sm:gap-3">
              {/* P1 HUD */}
              <div className="col-span-5 flex items-start gap-2">
                <FighterAvatar fighter={p1} size="md" className="hidden sm:block border-sku-gold" />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="truncate font-display text-xs text-white text-stroke sm:text-base">
                      {p1.name}
                    </span>
                    <div className="flex gap-1">
                      {Array.from({ length: hud.roundsToWin }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-3 w-3 rounded-full border-2 border-black ${
                            i < hud.wins[0] ? 'bg-sku-gold shadow-glowGold' : 'bg-black/60'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="h-4 overflow-hidden rounded-full border-2 border-black bg-black/75 sm:h-6">
                    <div
                      className={`h-full transition-all duration-100 ${
                        p1Pct > 35 ? 'bg-gradient-to-r from-amber-500 to-lime-400' : 'bg-gradient-to-r from-red-600 to-orange-500 animate-pulse'
                      }`}
                      style={{ width: `${p1Pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-black bg-black/75">
                      <div
                        className={`h-full transition-all ${
                          hud.p1.meter >= 100
                            ? 'bg-gradient-to-r from-pink-500 via-amber-300 to-cyan-300 animate-pulse'
                            : 'bg-gradient-to-r from-cyan-500 to-blue-400'
                        }`}
                        style={{ width: `${hud.p1.meter}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-black ${hud.p1.meter >= 100 ? 'text-sku-gold animate-pulse' : 'text-cyan-300'}`}>
                      {hud.p1.meter >= 100 ? 'SUPER READY [J]' : `${Math.round(hud.p1.meter)}%`}
                    </span>
                  </div>
                  {hud.p1.combo >= 2 && (
                    <div className="mt-1 font-display text-sm text-sku-gold text-stroke">
                      {hud.p1.combo} HIT COMBO!
                    </div>
                  )}
                </div>
              </div>

              {/* Timer */}
              <div className="col-span-2 flex flex-col items-center">
                <div className="rounded-xl border-2 border-black bg-sku-ink/90 px-3 py-1 text-center shadow-arcade-sm">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-sku-gold">R{hud.round}</div>
                  <div className="font-display text-xl leading-none text-white sm:text-3xl">
                    {String(hud.timer).padStart(2, '0')}
                  </div>
                </div>
              </div>

              {/* P2 HUD */}
              <div className="col-span-5 flex flex-row-reverse items-start gap-2">
                <FighterAvatar fighter={p2} size="md" className="hidden sm:block border-cyan-400" />
                <div className="min-w-0 flex-1 text-right">
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex gap-1">
                      {Array.from({ length: hud.roundsToWin }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-3 w-3 rounded-full border-2 border-black ${
                            i < hud.wins[1] ? 'bg-cyan-400 shadow-glowCyan' : 'bg-black/60'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="truncate font-display text-xs text-white text-stroke sm:text-base">
                      {p2.name}
                    </span>
                  </div>
                  <div className="flex h-4 justify-end overflow-hidden rounded-full border-2 border-black bg-black/75 sm:h-6">
                    <div
                      className={`h-full transition-all duration-100 ${
                        p2Pct > 35 ? 'bg-gradient-to-l from-cyan-400 to-blue-500' : 'bg-gradient-to-l from-red-600 to-orange-500 animate-pulse'
                      }`}
                      style={{ width: `${p2Pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-end gap-2">
                    <span className={`text-[10px] font-black ${hud.p2.meter >= 100 ? 'text-sku-gold animate-pulse' : 'text-cyan-300'}`}>
                      {hud.p2.meter >= 100 ? 'SUPER READY' : `${Math.round(hud.p2.meter)}%`}
                    </span>
                    <div className="flex h-2.5 flex-1 justify-end overflow-hidden rounded-full border border-black bg-black/75">
                      <div
                        className={`h-full transition-all ${
                          hud.p2.meter >= 100
                            ? 'bg-gradient-to-l from-pink-500 via-amber-300 to-cyan-300 animate-pulse'
                            : 'bg-gradient-to-l from-pink-500 to-purple-500'
                        }`}
                        style={{ width: `${hud.p2.meter}%` }}
                      />
                    </div>
                  </div>
                  {hud.p2.combo >= 2 && (
                    <div className="mt-1 font-display text-sm text-cyan-300 text-stroke">
                      {hud.p2.combo} HIT COMBO!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Center Dramatic Banner (ROUND / FIGHT / SUPER / K.O.) */}
          {banner && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="animate-slam-in text-center">
                <div
                  className="font-display text-4xl tracking-wide text-stroke-lg sm:text-7xl"
                  style={{ color: banner.color || '#ffb703' }}
                >
                  {banner.title}
                </div>
                {banner.subtitle && (
                  <div className="mt-1 font-telugu text-lg font-extrabold text-white text-stroke sm:text-2xl">
                    {banner.subtitle}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Telugu / Voice Subtitle Bar */}
          {cms.settings.showTeluguSubtitles !== false && subtitle && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
              <div className="rounded-xl border-2 border-sku-gold bg-sku-ink/90 px-4 py-1.5 text-center shadow-arcade-sm">
                <span className="mr-2 text-xs font-extrabold uppercase text-cyan-300">
                  {subtitle.fighterName}:
                </span>
                <span className="font-telugu text-sm font-bold text-sku-gold sm:text-base">
                  "{subtitle.text}"
                </span>
              </div>
            </div>
          )}

          {/* Match Over Overlay */}
          {result && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
              <div className="card-arcade animate-slam-in max-w-md w-full border-sku-gold p-6 text-center shadow-glowGold">
                <div className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                  Match Complete
                </div>
                <div className="mt-2 font-display text-4xl text-sku-gold text-stroke">
                  VICTORY!
                </div>
                <div className="mt-4 flex flex-col items-center">
                  <FighterAvatar fighter={result.winner} size="xl" className="border-sku-gold" />
                  <div className="mt-3 font-display text-2xl text-white">{result.winner.name}</div>
                  <div className="font-telugu text-sm font-bold text-amber-300">
                    "{result.winner.audio?.win?.ttsText || result.winner.catchphrase}"
                  </div>
                  <div className="mt-2 text-xs font-bold text-white/70">
                    Score: {result.wins[0]} - {result.wins[1]}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setResult(null);
                      onRematch(result);
                    }}
                    className="btn-arcade-gold"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {mode === 'tournament' ? 'Next Round' : 'Rematch'}
                  </button>
                  <button onClick={onExit} className="btn-arcade-dark">
                    Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Touch Controls */}
      {showTouch && (
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 pb-4">
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              onPointerDown={() => setTouchKey('up', true)}
              onPointerUp={() => setTouchKey('up', false)}
              onPointerLeave={() => setTouchKey('up', false)}
              className="touch-pad-btn flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/20 bg-sku-card font-bold"
            >
              ▲
            </button>
            <div />
            <button
              onPointerDown={() => setTouchKey('left', true)}
              onPointerUp={() => setTouchKey('left', false)}
              onPointerLeave={() => setTouchKey('left', false)}
              className="touch-pad-btn flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/20 bg-sku-card font-bold"
            >
              ◀
            </button>
            <button
              onPointerDown={() => setTouchKey('block', true)}
              onPointerUp={() => setTouchKey('block', false)}
              onPointerLeave={() => setTouchKey('block', false)}
              className="touch-pad-btn flex h-12 w-12 items-center justify-center rounded-xl border-2 border-cyan-400/50 bg-cyan-500/20 text-[10px] font-bold text-cyan-200"
            >
              BLK
            </button>
            <button
              onPointerDown={() => setTouchKey('right', true)}
              onPointerUp={() => setTouchKey('right', false)}
              onPointerLeave={() => setTouchKey('right', false)}
              className="touch-pad-btn flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/20 bg-sku-card font-bold"
            >
              ▶
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onPointerDown={() => setTouchKey('light', true)}
              onPointerUp={() => setTouchKey('light', false)}
              className="touch-pad-btn h-12 rounded-xl border-2 border-black bg-amber-400 px-4 text-xs font-black text-sku-ink"
            >
              PUNCH
            </button>
            <button
              onPointerDown={() => setTouchKey('heavy', true)}
              onPointerUp={() => setTouchKey('heavy', false)}
              className="touch-pad-btn h-12 rounded-xl border-2 border-black bg-orange-500 px-4 text-xs font-black text-white"
            >
              KICK
            </button>
            <button
              onPointerDown={() => setTouchKey('signature', true)}
              onPointerUp={() => setTouchKey('signature', false)}
              className="touch-pad-btn h-12 rounded-xl border-2 border-black bg-cyan-400 px-4 text-xs font-black text-sku-ink"
            >
              SIG
            </button>
            <button
              onPointerDown={() => setTouchKey('super', true)}
              onPointerUp={() => setTouchKey('super', false)}
              className={`touch-pad-btn h-12 rounded-xl border-2 border-black px-4 text-xs font-black text-white ${
                hud.p1.meter >= 100 ? 'bg-pink-500 animate-pulse shadow-glowGold' : 'bg-pink-900/70'
              }`}
            >
              SUPER
            </button>
          </div>
        </div>
      )}

      {/* Keyboard Controls Strip */}
      <div className="border-t border-white/10 bg-sku-panel px-4 py-2 text-[11px] text-white/75">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Keyboard className="h-4 w-4 text-sku-gold" />
            <span className="font-bold text-sku-gold">P1:</span>
            <span>Move <b>WASD</b>{mode !== 'local' ? ' / Arrows' : ''}</span>
            <span>• Block <b>E</b></span>
            <span>• Light <b>F</b></span>
            <span>• Heavy <b>G</b></span>
            <span>• Sig <b>H</b></span>
            <span>• Super <b>J</b></span>
          </div>
          {mode === 'local' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-cyan-300">P2:</span>
              <span>Move <b>Arrows</b></span>
              <span>• Block <b>R-Shift</b></span>
              <span>• Light <b>K</b></span>
              <span>• Heavy <b>L</b></span>
              <span>• Sig <b>;</b></span>
              <span>• Super <b>'</b></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
