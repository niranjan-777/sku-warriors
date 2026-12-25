import React, { useEffect, useRef } from 'react';
import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y } from '../game/types';
import { ArenaScene3D } from '../game/scene3d';

export default function ArenaPreviewCanvas({
  theme,
  leftFighter = null,
  rightFighter = null,
  referee = null,
  className = '',
  showFighters = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !theme) return undefined;

    const fightersList = showFighters
      ? [leftFighter, rightFighter].filter(Boolean)
      : [];

    const scene3d = new ArenaScene3D(canvas, {
      theme,
      fighters: fightersList,
      referee: showFighters ? referee : null,
    });

    let rafId = null;
    const start = performance.now();
    let prev = start;

    const draw = (now) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const camX = Math.sin(t * 0.45) * 75;

      const fighterStates = [];
      if (showFighters && leftFighter) {
        fighterStates.push({
          slot: 0,
          x: rightFighter ? 410 : 640,
          y: GROUND_Y,
          facing: 1,
          state: 'idle',
          meter: 50,
        });
      }
      if (showFighters && rightFighter) {
        fighterStates.push({
          slot: 1,
          x: 870,
          y: GROUND_Y,
          facing: -1,
          state: 'idle',
          meter: 100,
        });
      }

      scene3d.renderFrame({
        time: t,
        dt,
        camX,
        fighters: fighterStates,
        referee: showFighters && referee && referee.enabled !== false
          ? { x: 640, state: 'ref_idle', yaw: 0, lookYaw: Math.sin(t * 1.4) * 0.25 }
          : null,
        projectiles: [],
        particles: [],
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scene3d.dispose();
    };
  }, [theme, leftFighter, rightFighter, referee, showFighters]);

  return (
    <canvas
      ref={canvasRef}
      width={ARENA_WIDTH}
      height={ARENA_HEIGHT}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
