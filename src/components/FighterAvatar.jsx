import React from 'react';

export default function FighterAvatar({ fighter, size = 'md', className = '' }) {
  if (!fighter) return null;
  const dims = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-14 w-14 text-lg',
    lg: 'h-20 w-20 text-2xl',
    xl: 'h-28 w-28 text-3xl',
  }[size] || 'h-14 w-14 text-lg';

  const initials = (fighter.name || 'W')
    .replace(/[^A-Za-z ]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'SW';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-black shadow-arcade-sm ${dims} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${fighter.primaryColor || '#d9382e'}, ${fighter.secondaryColor || '#ffb703'})`,
      }}
    >
      {fighter.photoUrl ? (
        <img
          src={fighter.photoUrl}
          alt={fighter.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-display text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]">
          {initials}
        </div>
      )}
    </div>
  );
}
