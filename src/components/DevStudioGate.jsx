import React, { useState } from 'react';
import { Lock, ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { unlockDevSession } from '../data/storage';

export default function DevStudioGate({ expectedPasscode, onUnlocked, onBack }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (unlockDevSession(code, expectedPasscode)) {
      setError('');
      onUnlocked();
    } else {
      setError('Invalid Developer Passcode. Only the game developer can modify 3D avatars & arenas.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-md items-center justify-center px-4 py-10">
      <div className="card-arcade w-full border-cyan-400/50 p-6">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={onBack} className="btn-arcade-dark px-3 py-1.5 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" /> Game
          </button>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
            <Lock className="h-3 w-3" /> Restricted Route
          </span>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-gradient-to-br from-cyan-400 to-blue-600 shadow-arcade-sm">
            <KeyRound className="h-7 w-7 text-sku-ink" />
          </div>
          <h1 className="mt-3 font-display text-2xl text-white text-stroke">
            Developer 3D Studio
          </h1>
          <p className="mt-1 text-xs text-white/70">
            Protected developer-only workspace for sculpting 3D Fighter Avatars, 3D Referee Avatar, SKUCET Arenas, Moves & Telugu Audio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Developer Passcode
            </label>
            <input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter developer passcode..."
              autoFocus
              className="mt-1 w-full rounded-xl border-2 border-white/15 bg-sku-ink px-3.5 py-2.5 text-sm font-bold tracking-widest text-white outline-none focus:border-cyan-400"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/60 bg-red-500/15 px-3 py-2 text-xs font-bold text-red-200">
              {error}
            </div>
          )}

          <button type="submit" className="btn-arcade-cyan w-full">
            <ShieldCheck className="h-4 w-4" /> Unlock Developer Studio
          </button>
        </form>
      </div>
    </div>
  );
}
