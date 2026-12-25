import React, { useEffect, useRef } from 'react';
import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y } from '../game/types';
import { renderArenaBackground } from '../game/themeRenderer';
import { renderFighter } from '../game/fighterRenderer';

export default function ArenaPreviewCanvas({
  theme,
  leftFighter = null,
  rightFighter = null,
  className = '',
  showFighters = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    const start = performance.now();

    const draw = (now) => {
      const t = (now - start) / 1000;
      const camX = Math.sin(t * 0.45) * 95;
      ctx.clearRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
      renderArenaBackground(ctx, theme, t, camX);

      if (showFighters && leftFighter) {
        renderFighter(
          ctx,
          { slot: 0, x: 380, y: GROUND_Y, facing: 1, state: 'idle', meter: 50, hitFlash: 0, stateTimer: 0 },
          leftFighter,
          t
        );
      }
      if (showFighters && rightFighter) {
        renderFighter(
          ctx,
          { slot: 1, x: 900, y: GROUND_Y, facing: -1, state: 'idle', meter: 100, hitFlash: 0, stateTimer: 0 },
          rightFighter,
          t
        );
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [theme, leftFighter, rightFighter, showFighters]);

  return (
    <canvas
      ref={canvasRef}
      width={ARENA_WIDTH}
      height={ARENA_HEIGHT}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
