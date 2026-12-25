import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y } from './types';

// Cache loaded HTMLImageElements so photos render smoothly at 60 FPS
const imageCache = new Map();

export function getCachedImage(url) {
  if (!url) return null;
  const cached = imageCache.get(url);
  if (cached) return cached;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const entry = { img, loaded: false, error: false };
  img.onload = () => {
    entry.loaded = true;
  };
  img.onerror = () => {
    entry.error = true;
  };
  img.src = url;
  imageCache.set(url, entry);
  return entry;
}

function getCssFilterForTheme(filter, intensity = 0.75) {
  const k = Math.max(0.2, Math.min(1, intensity));
  switch (filter) {
    case 'anime':
      return `contrast(${1 + 0.25 * k}) saturate(${1 + 0.55 * k}) brightness(${1 + 0.06 * k})`;
    case 'neon':
      return `contrast(${1 + 0.35 * k}) saturate(${1 + 0.45 * k}) brightness(${0.82 - 0.14 * k}) hue-rotate(${Math.round(18 * k)}deg)`;
    case 'sunset':
      return `contrast(${1 + 0.2 * k}) saturate(${1 + 0.35 * k}) sepia(${0.28 * k}) brightness(${0.98})`;
    case 'retro':
      return `contrast(${1 + 0.22 * k}) sepia(${0.48 * k}) saturate(${1 + 0.15 * k}) brightness(0.95)`;
    case 'comic':
      return `contrast(${1 + 0.55 * k}) saturate(${1 + 0.35 * k}) brightness(1.02)`;
    case 'dusk':
      return `contrast(${1 + 0.25 * k}) saturate(${0.85}) brightness(${0.75 - 0.12 * k})`;
    case 'natural':
    default:
      return `contrast(${1 + 0.12 * k}) saturate(${1 + 0.18 * k}) brightness(1.02)`;
  }
}

function drawFilterOverlay(ctx, theme, time) {
  const k = Math.max(0.2, Math.min(1, theme.intensity ?? 0.75));
  const f = theme.filter || 'anime';

  ctx.save();
  if (f === 'neon') {
    const grad = ctx.createLinearGradient(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
    grad.addColorStop(0, `rgba(0, 245, 212, ${0.24 * k})`);
    grad.addColorStop(0.5, `rgba(98, 0, 234, ${0.22 * k})`);
    grad.addColorStop(1, `rgba(255, 0, 110, ${0.28 * k})`);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
    // Subtle scanlines
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(0,0,0,${0.14 * k})`;
    for (let y = 0; y < ARENA_HEIGHT; y += 6) {
      ctx.fillRect(0, y, ARENA_WIDTH, 2);
    }
  } else if (f === 'sunset') {
    const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
    grad.addColorStop(0, `rgba(255, 115, 0, ${0.28 * k})`);
    grad.addColorStop(0.55, `rgba(255, 183, 3, ${0.18 * k})`);
    grad.addColorStop(1, `rgba(88, 24, 69, ${0.24 * k})`);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  } else if (f === 'retro') {
    const grad = ctx.createRadialGradient(ARENA_WIDTH / 2, ARENA_HEIGHT * 0.4, 150, ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 760);
    grad.addColorStop(0, `rgba(255, 224, 130, ${0.14 * k})`);
    grad.addColorStop(1, `rgba(110, 38, 14, ${0.42 * k})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  } else if (f === 'comic') {
    ctx.fillStyle = `rgba(0, 0, 0, ${0.16 * k})`;
    const step = 18;
    for (let y = 0; y < ARENA_HEIGHT; y += step) {
      for (let x = (y % (step * 2) === 0 ? 0 : step / 2); x < ARENA_WIDTH; x += step) {
        const edgeDist = Math.abs(x - ARENA_WIDTH / 2) / (ARENA_WIDTH / 2);
        const r = 1.1 + edgeDist * 2.1 * k;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Animated speed-border lines
    ctx.strokeStyle = `rgba(255, 215, 0, ${0.18 * k})`;
    ctx.lineWidth = 3;
    const pulse = Math.sin(time * 4) * 6;
    ctx.strokeRect(12 + pulse * 0.2, 12 + pulse * 0.2, ARENA_WIDTH - 24 - pulse * 0.4, ARENA_HEIGHT - 24 - pulse * 0.4);
  } else if (f === 'dusk') {
    const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
    grad.addColorStop(0, `rgba(18, 10, 48, ${0.42 * k})`);
    grad.addColorStop(1, `rgba(166, 60, 72, ${0.24 * k})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  } else if (f === 'anime') {
    const grad = ctx.createRadialGradient(ARENA_WIDTH * 0.5, 160, 40, ARENA_WIDTH * 0.5, 320, 780);
    grad.addColorStop(0, `rgba(255, 248, 220, ${0.18 * k})`);
    grad.addColorStop(1, `rgba(20, 12, 48, ${0.22 * k})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  }
  ctx.restore();
}

function drawTree(ctx, x, baseY, scale, isPalm, time, colorLeaf) {
  ctx.save();
  ctx.translate(x, baseY);
  const sway = Math.sin(time * 1.4 + x * 0.02) * 5 * scale;
  if (isPalm) {
    // Curved palm trunk
    ctx.strokeStyle = '#5c4033';
    ctx.lineWidth = 14 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18 * scale, -110 * scale, 10 * scale + sway, -210 * scale);
    ctx.stroke();
    // Fronds
    const topX = 10 * scale + sway;
    const topY = -210 * scale;
    ctx.fillStyle = colorLeaf;
    for (let i = 0; i < 7; i += 1) {
      const ang = -Math.PI + (i * Math.PI) / 3 + Math.sin(time * 1.8 + i) * 0.05;
      ctx.save();
      ctx.translate(topX, topY);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(45 * scale, -24 * scale, 95 * scale, 12 * scale);
      ctx.quadraticCurveTo(45 * scale, -2 * scale, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Neem / campus shade tree
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(-10 * scale, -135 * scale, 20 * scale, 135 * scale);
    ctx.fillStyle = colorLeaf;
    const puffs = [
      { dx: -48, dy: -155, r: 44 },
      { dx: 0, dy: -185, r: 58 },
      { dx: 52, dy: -150, r: 46 },
      { dx: -20, dy: -128, r: 36 },
      { dx: 26, dy: -128, r: 34 },
    ];
    puffs.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.dx * scale + sway * 0.7, p.dy * scale, p.r * scale, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawStudentCrowd(ctx, baseY, time, glowColor, intensity = 0.7) {
  ctx.save();
  const count = 24;
  for (let i = 0; i < count; i += 1) {
    const x = 40 + (i / (count - 1)) * (ARENA_WIDTH - 80);
    // Keep center slightly more open so fighters pop
    const centerGap = Math.abs(x - ARENA_WIDTH / 2) < 150;
    if (centerGap && i % 2 === 0) continue;

    const bob = Math.abs(Math.sin(time * (3.2 + (i % 4) * 0.6) + i * 1.3)) * (5 + intensity * 6);
    const h = 44 + (i % 5) * 6;
    ctx.fillStyle = i % 3 === 0 ? '#1e182e' : i % 3 === 1 ? '#291f3d' : '#181426';

    // Shoulders/torso
    ctx.beginPath();
    ctx.roundRect(x - 11, baseY - h + 16 - bob, 22, h - 14, 7);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(x, baseY - h + 6 - bob, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Occasional raised cheering hand / glowing phone light
    if ((i + Math.floor(time * 0.7)) % 5 === 0) {
      ctx.strokeStyle = '#1e182e';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 8, baseY - h + 22 - bob);
      ctx.lineTo(x + 15, baseY - h - 6 - bob * 1.3);
      ctx.stroke();

      ctx.fillStyle = glowColor;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(x + 15, baseY - h - 8 - bob * 1.3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

function drawWeatherAndParticles(ctx, theme, time) {
  const weather = theme.weather || 'sunbeams';
  const intensity = Math.max(0.2, Math.min(1, theme.intensity ?? 0.75));
  const glow = theme.glowColor || '#ffb703';

  ctx.save();
  if (weather === 'sunbeams') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i += 1) {
      const x = 180 + i * 290 + Math.sin(time * 0.35 + i) * 35;
      const grad = ctx.createLinearGradient(x, 0, x - 180, GROUND_Y);
      grad.addColorStop(0, `rgba(255, 220, 140, ${0.22 * intensity})`);
      grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - 60, 0);
      ctx.lineTo(x + 90, 0);
      ctx.lineTo(x - 140, GROUND_Y);
      ctx.lineTo(x - 310, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // Floating golden dust motes
    for (let i = 0; i < 28; i += 1) {
      const px = ((i * 197 + time * (18 + (i % 5) * 6)) % (ARENA_WIDTH + 60)) - 30;
      const py = 80 + ((i * 89 + Math.sin(time * 1.2 + i) * 28) % (GROUND_Y - 120));
      ctx.fillStyle = `rgba(255, 232, 165, ${0.4 + 0.35 * Math.sin(time * 3 + i)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'sparks') {
    for (let i = 0; i < 38; i += 1) {
      const px = ((i * 173 + Math.sin(time * 1.5 + i) * 55) % ARENA_WIDTH + ARENA_WIDTH) % ARENA_WIDTH;
      const py = GROUND_Y - ((time * (65 + (i % 6) * 20) + i * 71) % (GROUND_Y - 20));
      ctx.fillStyle = i % 2 === 0 ? glow : '#ffbe0b';
      ctx.globalAlpha = 0.65 + 0.3 * Math.sin(time * 8 + i);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'leaves') {
    for (let i = 0; i < 22; i += 1) {
      const px = ((i * 211 + time * (80 + (i % 4) * 22)) % (ARENA_WIDTH + 100)) - 50;
      const py = ((i * 93 + time * (42 + (i % 3) * 14) + Math.sin(time * 2 + i) * 35) % GROUND_Y);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 2.5 + i);
      ctx.fillStyle = i % 3 === 0 ? '#52b788' : i % 3 === 1 ? '#f4a261' : '#95d5b2';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (weather === 'rain' || weather === 'neon_rain') {
    ctx.strokeStyle = weather === 'neon_rain' ? 'rgba(0, 245, 212, 0.45)' : 'rgba(205, 230, 255, 0.38)';
    ctx.lineWidth = weather === 'neon_rain' ? 2.2 : 1.5;
    for (let i = 0; i < 65; i += 1) {
      const rx = ((i * 97 - time * 320) % ARENA_WIDTH + ARENA_WIDTH) % ARENA_WIDTH;
      const ry = ((i * 131 + time * 980) % ARENA_HEIGHT);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 12, ry + 32);
      ctx.stroke();
    }
  } else if (weather === 'petals') {
    const palette = ['#ff006e', '#ffb703', '#00f5d4', '#ffbe0b', '#fb8500'];
    for (let i = 0; i < 34; i += 1) {
      const px = ((i * 167 + Math.sin(time * 1.4 + i) * 60 + time * 25) % ARENA_WIDTH);
      const py = ((i * 77 + time * (55 + (i % 5) * 14)) % ARENA_HEIGHT);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 3 + i);
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawSkucetBlock(ctx, theme, time, camX) {
  const skyTop = theme.skyTop || '#2f1f4e';
  const skyMid = theme.skyMid || '#c84b31';
  const skyBottom = theme.skyBottom || '#f7b267';
  const facade = theme.facadeColor || '#f5ead2';
  const trim = theme.trimColor || '#b9312a';
  const pillar = theme.pillarColor || '#e8d7b6';
  const floor = theme.floorColor || '#6f5c52';
  const floorAccent = theme.floorAccent || '#d9b382';
  const glow = theme.glowColor || '#ffb703';
  const preset = theme.blockPreset || 'a-block';
  const px = theme.parallax ? -camX * 0.14 : 0;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(0.55, skyMid);
  sky.addColorStop(1, skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Sun / Moon orb
  const orbX = preset === 'b-block' ? 980 : preset === 'c-block' ? 290 : 640;
  const orbY = preset === 'c-block' ? 145 : 175;
  const orbGrad = ctx.createRadialGradient(orbX + px * 0.3, orbY, 12, orbX + px * 0.3, orbY, 175);
  orbGrad.addColorStop(0, preset === 'c-block' ? '#ffe5ec' : '#fff8d6');
  orbGrad.addColorStop(0.28, glow);
  orbGrad.addColorStop(1, 'rgba(255,183,3,0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(orbX + px * 0.3, orbY, 175, 0, Math.PI * 2);
  ctx.fill();

  // Soft drifting clouds
  ctx.fillStyle = 'rgba(255, 245, 230, 0.22)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 310 + time * (10 + i * 2.5) + px * 0.4) % (ARENA_WIDTH + 260)) - 130;
    const cy = 78 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 85, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 42, cy + 6, 48, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 46, cy + 8, 52, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Anantapur rocky hills
  ctx.fillStyle = preset === 'b-block' ? '#2c4969' : '#321c38';
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.moveTo(-40, 390);
  ctx.lineTo(140 + px * 0.4, 285);
  ctx.lineTo(310 + px * 0.4, 345);
  ctx.lineTo(520 + px * 0.4, 260);
  ctx.lineTo(740 + px * 0.4, 330);
  ctx.lineTo(960 + px * 0.4, 270);
  ctx.lineTo(1180 + px * 0.4, 320);
  ctx.lineTo(1340, 390);
  ctx.lineTo(1340, 560);
  ctx.lineTo(-40, 560);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Campus Trees framing left & right
  const leafColor = preset === 'b-block' ? '#2d6a4f' : preset === 'c-block' ? '#1b4332' : '#386641';
  drawTree(ctx, 88 + px * 0.65, 530, 1.0, preset !== 'b-block', time, leafColor);
  drawTree(ctx, 1190 + px * 0.65, 530, 1.05, preset === 'a-block', time, leafColor);

  // Main SKUCET Academic Block Building + Outer Corridor Veranda
  ctx.save();
  ctx.translate(px, 0);

  const bLeft = 105;
  const bWidth = 1070;
  const bTop = 185;
  const bBottom = 532;

  // Building shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(bLeft - 14, bTop - 10, bWidth + 28, bBottom - bTop + 14);

  // Parapet roof band (oxide red / maroon)
  ctx.fillStyle = trim;
  ctx.fillRect(bLeft - 16, bTop - 28, bWidth + 32, 34);
  ctx.fillStyle = glow;
  ctx.fillRect(bLeft - 16, bTop + 2, bWidth + 32, 5);

  // Center raised pediment signboard (authentic university block look)
  const signW = 470;
  const signX = bLeft + bWidth / 2 - signW / 2;
  ctx.fillStyle = facade;
  ctx.fillRect(signX, bTop - 86, signW, 64);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 6;
  ctx.strokeRect(signX, bTop - 86, signW, 64);
  // Subtle neon/lit glow for night/dusk presets
  if (theme.filter === 'neon' || theme.filter === 'dusk') {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 16;
  }
  ctx.fillStyle = theme.filter === 'neon' ? glow : trim;
  ctx.font = '900 28px "Bungee", "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theme.signText || 'SKUCET • A-BLOCK', bLeft + bWidth / 2, bTop - 51);
  ctx.shadowBlur = 0;

  ctx.fillStyle = theme.filter === 'neon' ? '#ffffff' : '#2f251e';
  ctx.font = '700 10.5px "Chakra Petch", sans-serif';
  ctx.fillText(theme.subSignText || 'SRI KRISHNADEVARAYA UNIVERSITY COLLEGE OF ENGG. & TECH.', bLeft + bWidth / 2, bTop - 32);

  // Two-story outer corridor structure
  const floors = 2;
  const floorH = (bBottom - bTop) / floors;

  for (let fl = 0; fl < floors; fl += 1) {
    const fy = bTop + fl * floorH;
    // Recessed shaded inner corridor wall
    ctx.fillStyle = fl === 0 ? '#2b2229' : '#352a30';
    ctx.fillRect(bLeft, fy, bWidth, floorH);

    // Classroom windows & doors inside the corridor
    const bays = preset === 'b-block' ? 7 : 6;
    const bayW = bWidth / bays;
    for (let b = 0; b < bays; b += 1) {
      const bx = bLeft + b * bayW;
      const isCenterEntry = fl === 1 && (b === Math.floor(bays / 2) || (bays % 2 === 0 && b === bays / 2 - 1));

      // Warm interior corridor ceiling glow
      ctx.fillStyle = theme.filter === 'neon'
        ? 'rgba(0,245,212,0.12)'
        : preset === 'c-block'
          ? 'rgba(255,190,11,0.18)'
          : 'rgba(255,244,210,0.18)';
      ctx.fillRect(bx + 12, fy + 10, bayW - 24, floorH - 18);

      // Door / Window frames
      if (isCenterEntry && preset === 'a-block') {
        // Grand A-block stairwell archway
        ctx.fillStyle = '#4e352d';
        ctx.fillRect(bx + 26, fy + 38, bayW - 52, floorH - 38);
        ctx.strokeStyle = glow;
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 26, fy + 38, bayW - 52, floorH - 38);
      } else {
        // Classroom door + side window
        ctx.fillStyle = b % 2 === 0 ? '#5c3c31' : '#4a3731';
        ctx.fillRect(bx + 24, fy + 48, 42, floorH - 48);
        // Window with bars
        const winX = bx + 78;
        const winW = Math.max(36, bayW - 102);
        const lit = (b + fl + Math.floor(time * 0.4)) % 3 !== 0;
        ctx.fillStyle = lit
          ? (theme.filter === 'neon' ? '#00f5d444' : '#ffdf9144')
          : '#1f1b24';
        ctx.fillRect(winX, fy + 46, winW, 64);
        ctx.strokeStyle = trim;
        ctx.lineWidth = 3;
        ctx.strokeRect(winX, fy + 46, winW, 64);
        ctx.beginPath();
        ctx.moveTo(winX + winW / 2, fy + 46);
        ctx.lineTo(winX + winW / 2, fy + 110);
        ctx.moveTo(winX, fy + 78);
        ctx.lineTo(winX + winW, fy + 78);
        ctx.stroke();
      }

      // Outer veranda railing on upper floor
      if (fl === 0) {
        ctx.fillStyle = facade;
        ctx.fillRect(bx + 6, fy + floorH - 42, bayW - 12, 42);
        ctx.fillStyle = trim;
        ctx.fillRect(bx + 6, fy + floorH - 44, bayW - 12, 6);
        // Decorative cutout slots
        ctx.fillStyle = '#2b2229';
        for (let s = 0; s < 4; s += 1) {
          ctx.fillRect(bx + 18 + s * ((bayW - 44) / 4), fy + floorH - 30, 14, 22);
        }
      }

      // B-Block arches along corridor top
      if (preset === 'b-block') {
        ctx.fillStyle = facade;
        ctx.beginPath();
        ctx.moveTo(bx + 10, fy);
        ctx.lineTo(bx + bayW - 10, fy);
        ctx.lineTo(bx + bayW - 10, fy + 42);
        ctx.quadraticCurveTo(bx + bayW / 2, fy + 10, bx + 10, fy + 42);
        ctx.closePath();
        ctx.fill();
      }

      // Concrete Outer Corridor Pillar
      ctx.fillStyle = pillar;
      ctx.fillRect(bx - 10, fy, 22, floorH);
      ctx.fillStyle = trim;
      ctx.fillRect(bx - 11, fy, 24, 10);
      ctx.fillRect(bx - 11, fy + floorH - 12, 24, 12);
    }

    // Final right pillar
    ctx.fillStyle = pillar;
    ctx.fillRect(bLeft + bWidth - 12, fy, 22, floorH);
    ctx.fillStyle = trim;
    ctx.fillRect(bLeft + bWidth - 13, fy, 24, 10);

    // Slab overhang between floors
    ctx.fillStyle = facade;
    ctx.fillRect(bLeft - 18, fy + floorH - 6, bWidth + 36, 16);
    ctx.fillStyle = trim;
    ctx.fillRect(bLeft - 18, fy + floorH + 6, bWidth + 36, 5);
  }

  // Notice board & campus clock / block badge on ground corridor
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(bLeft + 46, bBottom - 104, 88, 56);
  ctx.strokeStyle = '#d4a373';
  ctx.lineWidth = 4;
  ctx.strokeRect(bLeft + 46, bBottom - 104, 88, 56);
  ctx.fillStyle = '#fff3b0';
  ctx.fillRect(bLeft + 56, bBottom - 94, 22, 28);
  ctx.fillRect(bLeft + 84, bBottom - 90, 26, 20);
  ctx.fillRect(bLeft + 114, bBottom - 94, 12, 26);

  // Subtle decorative string lights for C-block / Night Fest
  if (preset === 'c-block' || theme.filter === 'neon') {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = bLeft; x <= bLeft + bWidth; x += 18) {
      const sag = Math.abs(Math.sin((x / 180) * Math.PI)) * 18;
      if (x === bLeft) ctx.moveTo(x, bTop + 14 + sag);
      else ctx.lineTo(x, bTop + 14 + sag);
    }
    ctx.stroke();
    for (let x = bLeft + 12; x < bLeft + bWidth; x += 36) {
      const sag = Math.abs(Math.sin((x / 180) * Math.PI)) * 18;
      const blink = 0.7 + 0.3 * Math.sin(time * 5 + x * 0.1);
      ctx.fillStyle = (x / 36) % 2 === 0 ? glow : '#ff006e';
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(x, bTop + 17 + sag, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  // Optional cheering SKUCET student crowd along the outer corridor step
  if (theme.crowd !== false) {
    drawStudentCrowd(ctx, 542, time, glow, theme.intensity ?? 0.75);
  }

  // Corridor Courtyard Ground Floor (Perspective tiled walkway)
  const floorGrad = ctx.createLinearGradient(0, 532, 0, ARENA_HEIGHT);
  floorGrad.addColorStop(0, floor);
  floorGrad.addColorStop(1, '#1a1521');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 532, ARENA_WIDTH, ARENA_HEIGHT - 532);

  // Curb / step trim
  ctx.fillStyle = trim;
  ctx.fillRect(0, 532, ARENA_WIDTH, 10);
  ctx.fillStyle = floorAccent;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 542, ARENA_WIDTH, 4);
  ctx.globalAlpha = 1;

  // Perspective corridor tiles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  const vanishX = ARENA_WIDTH / 2 + px * 0.5;
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 95, 542);
    ctx.lineTo(vanishX + i * 210, ARENA_HEIGHT);
    ctx.stroke();
  }
  [575, 616, 668].forEach((hy) => {
    ctx.beginPath();
    ctx.moveTo(0, hy);
    ctx.lineTo(ARENA_WIDTH, hy);
    ctx.stroke();
  });

  // Glowing fighting line under feet
  ctx.strokeStyle = glow;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, GROUND_Y + 26);
  ctx.lineTo(ARENA_WIDTH - 70, GROUND_Y + 26);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawPhotoArena(ctx, theme, time, camX) {
  const entry = getCachedImage(theme.photoUrl);
  if (!entry || !entry.loaded || entry.error) {
    drawSkucetBlock(ctx, theme, time, camX);
    return;
  }

  const img = entry.img;
  const zoom = 1.08 + Math.sin(time * 0.35) * 0.015;
  const px = theme.parallax ? -camX * 0.09 : 0;

  // Cover-fit image
  const imgRatio = img.width / img.height;
  const canvasRatio = ARENA_WIDTH / ARENA_HEIGHT;
  let drawW = ARENA_WIDTH * zoom;
  let drawH = ARENA_HEIGHT * zoom;
  if (imgRatio > canvasRatio) {
    drawW = drawH * imgRatio;
  } else {
    drawH = drawW / imgRatio;
  }
  const drawX = (ARENA_WIDTH - drawW) / 2 + px;
  const drawY = (ARENA_HEIGHT - drawH) / 2 - 10;

  ctx.save();
  ctx.filter = getCssFilterForTheme(theme.filter || 'anime', theme.intensity ?? 0.78);
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.filter = 'none';
  ctx.restore();

  // Animated stylized floor plane so fighters always feel grounded on user photos
  const glow = theme.glowColor || '#ffb703';
  const floorGrad = ctx.createLinearGradient(0, 520, 0, ARENA_HEIGHT);
  floorGrad.addColorStop(0, 'rgba(13, 11, 20, 0)');
  floorGrad.addColorStop(0.42, 'rgba(13, 11, 20, 0.58)');
  floorGrad.addColorStop(1, 'rgba(13, 11, 20, 0.88)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 520, ARENA_WIDTH, ARENA_HEIGHT - 520);

  // Subtle glowing perspective grid on the fighting lane
  ctx.save();
  ctx.strokeStyle = glow;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  const vx = ARENA_WIDTH / 2 + px * 0.4;
  for (let i = -7; i <= 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vx + i * 95, 575);
    ctx.lineTo(vx + i * 210, ARENA_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 22);
  ctx.lineTo(ARENA_WIDTH, GROUND_Y + 22);
  ctx.stroke();
  ctx.restore();

  if (theme.crowd) {
    drawStudentCrowd(ctx, 570, time, glow, (theme.intensity ?? 0.7) * 0.65);
  }
}

function drawIndianSchoolCourtyard(ctx, theme, time, camX) {
  const px = theme.parallax ? -camX * 0.14 : 0;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, theme.skyTop || '#1e3a8a');
  sky.addColorStop(0.58, theme.skyMid || '#f59e0b');
  sky.addColorStop(1, theme.skyBottom || '#fde68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Warm Anantapur afternoon sun
  const sunGrad = ctx.createRadialGradient(980 + px * 0.3, 130, 12, 980 + px * 0.3, 130, 175);
  sunGrad.addColorStop(0, '#fffbeb');
  sunGrad.addColorStop(0.35, '#fbbf24');
  sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(980 + px * 0.3, 130, 175, 0, Math.PI * 2);
  ctx.fill();

  // Anantapur dry boulders & hills
  ctx.fillStyle = '#573d2b';
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(-40, 395);
  ctx.lineTo(180 + px * 0.4, 290);
  ctx.lineTo(390 + px * 0.4, 350);
  ctx.lineTo(680 + px * 0.4, 275);
  ctx.lineTo(950 + px * 0.4, 340);
  ctx.lineTo(1320, 395);
  ctx.lineTo(1320, 560);
  ctx.lineTo(-40, 560);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Big Raw Indian School Neem Tree + Stone Rachabanda on left
  drawTree(ctx, 130 + px * 0.7, 528, 1.32, false, time, '#2d6a4f');
  ctx.fillStyle = '#78716c';
  ctx.fillRect(55 + px * 0.7, 504, 150, 26);
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 3;
  ctx.strokeRect(55 + px * 0.7, 504, 150, 26);

  // Indian Flagpole fluttering in the school ground
  ctx.save();
  ctx.translate(250 + px * 0.85, 528);
  ctx.fillStyle = '#d6d3d1';
  ctx.fillRect(-20, -16, 40, 16);
  ctx.fillRect(-12, -28, 24, 12);
  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -340);
  ctx.stroke();
  const wave = Math.sin(time * 4.5) * 6;
  const flagBands = ['#ff9933', '#ffffff', '#138808'];
  flagBands.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(2, -338 + idx * 13);
    ctx.quadraticCurveTo(34, -338 + idx * 13 + wave, 68, -336 + idx * 13 - wave * 0.5);
    ctx.lineTo(68, -325 + idx * 13 - wave * 0.5);
    ctx.quadraticCurveTo(34, -325 + idx * 13 + wave, 2, -325 + idx * 13);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  // ZP High School Veranda Building (single-story raw Indian terracotta roof & whitewashed ochre walls)
  ctx.save();
  ctx.translate(px, 0);
  const sLeft = 295;
  const sWidth = 880;
  const sTop = 278;
  const sBottom = 532;

  // Pitched red-oxide Mangalore-tile roof
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.moveTo(sLeft - 32, sTop + 8);
  ctx.lineTo(sLeft + 25, sTop - 52);
  ctx.lineTo(sLeft + sWidth - 25, sTop - 52);
  ctx.lineTo(sLeft + sWidth + 32, sTop + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 3;
  for (let rx = sLeft - 10; rx < sLeft + sWidth + 15; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, sTop + 6);
    ctx.lineTo(rx + 14, sTop - 48);
    ctx.stroke();
  }

  // Yellow & Blue Govt School Signboard with Telugu + English
  const signW = 560;
  const signX = sLeft + sWidth / 2 - signW / 2;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(signX, sTop - 88, signW, 54);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 5;
  ctx.strokeRect(signX, sTop - 88, signW, 54);
  ctx.fillStyle = '#1e3a8a';
  ctx.font = '800 20px "Noto Sans Telugu", "Bungee", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theme.signText || 'జిల్లా పరిషత్ ఉన్నత పాఠశాల • Z.P. HIGH SCHOOL', sLeft + sWidth / 2, sTop - 61);
  ctx.fillStyle = '#991b1b';
  ctx.font = '700 11px "Chakra Petch", sans-serif';
  ctx.fillText(theme.subSignText || 'ANANTAPURAMU • GOVT. SCHOOL COURTYARD', sLeft + sWidth / 2, sTop - 42);

  // Veranda inner wall (whitewash top + red-ochre bottom band)
  ctx.fillStyle = theme.facadeColor || '#fef3c7';
  ctx.fillRect(sLeft, sTop + 8, sWidth, sBottom - sTop - 8);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(sLeft, sBottom - 78, sWidth, 78);

  // Outdoor Green Blackboard + Classroom Green Wooden Doors/Windows
  const bays = 5;
  const bayW = sWidth / bays;
  for (let b = 0; b < bays; b += 1) {
    const bx = sLeft + b * bayW;
    if (b === 1) {
      // Outdoor Chalkboard
      ctx.fillStyle = '#14532d';
      ctx.fillRect(bx + 22, sTop + 56, bayW - 44, 86);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx + 22, sTop + 56, bayW - 44, 86);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 13px "Noto Sans Telugu", sans-serif';
      ctx.fillText('శుభోదయం', bx + bayW / 2, sTop + 88);
      ctx.fillText('విద్యయే శక్తి', bx + bayW / 2, sTop + 114);
    } else {
      // Blue/Green School Door + Barred Window
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(bx + 24, sTop + 66, 48, sBottom - sTop - 66);
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 24, sTop + 66, 48, sBottom - sTop - 66);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + 88, sTop + 68, 56, 62);
      ctx.strokeStyle = '#1d4ed8';
      ctx.strokeRect(bx + 88, sTop + 68, 56, 62);
    }

    // Veranda Pillar
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(bx - 8, sTop + 8, 18, sBottom - sTop - 8);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(bx - 9, sBottom - 78, 20, 78);
  }

  // Hanging Brass School Bell on veranda beam!
  const bellX = sLeft + bayW * 2.5;
  const bellSwing = Math.sin(time * 2.6) * 0.12;
  ctx.save();
  ctx.translate(bellX, sTop + 12);
  ctx.rotate(bellSwing);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-16, 56);
  ctx.lineTo(16, 56);
  ctx.lineTo(10, 34);
  ctx.lineTo(-10, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Parked Student Bicycles on right end
  for (let c = 0; c < 3; c += 1) {
    const cx = sLeft + sWidth - 135 + c * 38;
    const cy = sBottom - 18;
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.arc(cx + 28, cy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = c % 2 === 0 ? '#dc2626' : '#16a34a';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 14, cy - 18);
    ctx.lineTo(cx + 28, cy);
    ctx.stroke();
  }
  ctx.restore();

  if (theme.crowd !== false) {
    drawStudentCrowd(ctx, 542, time, '#fbbf24', theme.intensity ?? 0.75);
  }

  // Dusty Red-Earth Indian School Ground
  const groundGrad = ctx.createLinearGradient(0, 532, 0, ARENA_HEIGHT);
  groundGrad.addColorStop(0, '#9a5b3c');
  groundGrad.addColorStop(1, '#3b2116');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 532, ARENA_WIDTH, ARENA_HEIGHT - 532);

  // White lime-powder Kabaddi/Kho-Kho court lines
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 560, ARENA_WIDTH - 240, 125);
}

function drawTransformerYard(ctx, theme, time, camX) {
  const px = theme.parallax ? -camX * 0.14 : 0;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, theme.skyTop || '#090d1e');
  sky.addColorStop(0.55, theme.skyMid || '#1e293b');
  sky.addColorStop(1, theme.skyBottom || '#0284c7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Overhead High-Tension Transmission Pylons & Power Cables
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
  ctx.lineWidth = 2.5;
  [180, 1100].forEach((tx) => {
    const x = tx + px * 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 38, 420);
    ctx.lineTo(x - 12, 95);
    ctx.lineTo(x + 12, 95);
    ctx.lineTo(x + 38, 420);
    ctx.moveTo(x - 58, 145);
    ctx.lineTo(x + 58, 145);
    ctx.moveTo(x - 48, 205);
    ctx.lineTo(x + 48, 205);
    ctx.stroke();
  });

  // 3-Phase Overhead Lines
  [145, 175, 205].forEach((ly, idx) => {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.quadraticCurveTo(ARENA_WIDTH / 2 + px * 0.4, ly + 44, ARENA_WIDTH, ly);
    ctx.stroke();

    // Travelling high-voltage electric pulse along wire
    const pulseX = ((time * (260 + idx * 70) + idx * 350) % ARENA_WIDTH);
    ctx.fillStyle = '#00f5d4';
    ctx.beginPath();
    ctx.arc(pulseX, ly + 22, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // EEE Power Lab & 11kV Transformer Yard Structures
  ctx.save();
  ctx.translate(px, 0);

  // Main EEE Workshop Building Shell
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(110, 225, 1060, 307);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 4;
  ctx.strokeRect(110, 225, 1060, 307);

  // Hazard Stripe Banner
  ctx.fillStyle = '#eab308';
  ctx.fillRect(320, 162, 640, 56);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 5;
  ctx.strokeRect(320, 162, 640, 56);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 23px "Bungee", "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theme.signText || 'EEE POWER LAB & 11kV SUBSTATION', 640, 190);
  ctx.fillStyle = '#991b1b';
  ctx.font = '800 11px "Noto Sans Telugu", "Chakra Petch", sans-serif';
  ctx.fillText(theme.subSignText || '⚡ DANGER 11,000V • అపాయం 440V/11kV • SKUCET ANANTAPUR', 640, 209);

  // Giant 11kV Distribution Transformer on Left-Center
  const trX = 210;
  const trY = 330;
  // Conservator drum on top
  ctx.fillStyle = '#475569';
  ctx.fillRect(trX + 30, trY - 52, 140, 34);
  // 3 Ceramic HV Bushings
  [trX + 48, trX + 100, trX + 152].forEach((bx, bIdx) => {
    ctx.fillStyle = '#92400e';
    for (let d = 0; d < 4; d += 1) {
      ctx.beginPath();
      ctx.ellipse(bx, trY - 62 - d * 11, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Live Arc Flash between bushings!
    if (Math.sin(time * 9 + bIdx * 2) > 0.65) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, trY - 102);
      ctx.lineTo(bx + 18, trY - 118);
      ctx.lineTo(bx + 36, trY - 98);
      ctx.stroke();
    }
  });
  // Main Transformer Tank + Cooling Radiator Fins
  ctx.fillStyle = '#334155';
  ctx.fillRect(trX, trY, 210, 195);
  ctx.fillStyle = '#64748b';
  for (let fin = 0; fin < 9; fin += 1) {
    ctx.fillRect(trX + 16 + fin * 21, trY + 18, 11, 155);
  }
  // Danger 11kV Skull/Bolt Sign
  ctx.fillStyle = '#facc15';
  ctx.fillRect(trX + 62, trY + 68, 86, 46);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 13px "Chakra Petch", sans-serif';
  ctx.fillText('⚡ 11,000V', trX + 105, trY + 95);

  // 3-Phase Switchgear & Busbar Control Panels on Right
  for (let p = 0; p < 3; p += 1) {
    const px0 = 640 + p * 160;
    ctx.fillStyle = '#334155';
    ctx.fillRect(px0, 295, 142, 230);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(px0, 295, 142, 230);

    // R-Y-B 3-Phase Indicator Lamps
    ['#ef4444', '#facc15', '#3b82f6'].forEach((lampCol, lIdx) => {
      const blink = 0.55 + 0.45 * Math.sin(time * 6 + p + lIdx);
      ctx.fillStyle = lampCol;
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(px0 + 36 + lIdx * 34, 326, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Analog Voltmeter / Ammeter Dial
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px0 + 26, 352, 90, 48);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    const needleAng = -Math.PI * 0.75 + Math.abs(Math.sin(time * 3 + p)) * 1.4;
    ctx.beginPath();
    ctx.moveTo(px0 + 71, 394);
    ctx.lineTo(px0 + 71 + Math.cos(needleAng) * 32, 394 + Math.sin(needleAng) * 32);
    ctx.stroke();

    // MCB Breaker Handle
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px0 + 45, 424, 52, 68);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px0 + 58, 442, 26, 16);
  }
  ctx.restore();

  if (theme.crowd !== false) {
    drawStudentCrowd(ctx, 542, time, '#00f5d4', theme.intensity ?? 0.8);
  }

  // Industrial Concrete Workshop Floor
  const floorGrad = ctx.createLinearGradient(0, 532, 0, ARENA_HEIGHT);
  floorGrad.addColorStop(0, '#334155');
  floorGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 532, ARENA_WIDTH, ARENA_HEIGHT - 532);

  // Yellow/Black Hazard Caution Curb
  for (let hx = 0; hx < ARENA_WIDTH; hx += 36) {
    ctx.fillStyle = (hx / 36) % 2 === 0 ? '#eab308' : '#0f172a';
    ctx.fillRect(hx, 532, 36, 12);
  }
}

export function renderArenaBackground(ctx, theme, time, camX = 0) {
  if (!theme) return;
  if (theme.photoUrl) {
    drawPhotoArena(ctx, theme, time, camX);
  } else if (theme.blockPreset === 'indian-school') {
    drawIndianSchoolCourtyard(ctx, theme, time, camX);
  } else if (theme.blockPreset === 'transformer-yard') {
    drawTransformerYard(ctx, theme, time, camX);
  } else {
    drawSkucetBlock(ctx, theme, time, camX);
  }

  // Stylized color-grade / halftone / neon overlay
  drawFilterOverlay(ctx, theme, time);

  // Animated atmosphere / weather particles
  drawWeatherAndParticles(ctx, theme, time);

  // Subtle arena corner vignette
  const vig = ctx.createRadialGradient(
    ARENA_WIDTH / 2,
    ARENA_HEIGHT / 2,
    ARENA_WIDTH * 0.34,
    ARENA_WIDTH / 2,
    ARENA_HEIGHT / 2,
    ARENA_WIDTH * 0.65
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
}
