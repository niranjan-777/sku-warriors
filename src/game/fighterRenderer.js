import { GROUND_Y } from './types';
import { getCachedImage } from './themeRenderer';

function drawProp(ctx, prop, x, y, angle, scale = 1) {
  if (!prop || prop === 'none') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#0d0b14';

  if (prop === 'chappal') {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(8, 0);
    ctx.lineTo(-10, 5);
    ctx.stroke();
  } else if (prop === 'laptop') {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-16, -24, 32, 22);
    ctx.strokeRect(-16, -24, 32, 22);
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(-12, -20, 24, 14);
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(-20, -2, 40, 6);
    ctx.strokeRect(-20, -2, 40, 6);
  } else if (prop === 'book') {
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(-16, -22, 32, 36);
    ctx.strokeRect(-16, -22, 32, 36);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, -14, 20, 6);
    ctx.fillRect(-10, -4, 20, 3);
    ctx.fillRect(-10, 3, 14, 3);
  } else if (prop === 'cricket') {
    ctx.fillStyle = '#e9c46a';
    ctx.fillRect(-6, -54, 12, 42);
    ctx.strokeRect(-6, -54, 12, 42);
    ctx.fillStyle = '#264653';
    ctx.fillRect(-3.5, -12, 7, 22);
    ctx.strokeRect(-3.5, -12, 7, 22);
  } else if (prop === 'wrench') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-5, -48, 10, 48);
    ctx.strokeRect(-5, -48, 10, 48);
    ctx.beginPath();
    ctx.arc(0, -50, 12, 0.7, Math.PI * 2 - 0.7);
    ctx.fill();
    ctx.stroke();
  } else if (prop === 'mic') {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-4, -26, 8, 28);
    ctx.strokeRect(-4, -26, 8, 28);
    ctx.fillStyle = '#ffbe0b';
    ctx.beginPath();
    ctx.arc(0, -34, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawAccessory(ctx, accessory, radius, primaryColor, secondaryColor) {
  if (!accessory || accessory === 'none') return;
  ctx.save();
  ctx.strokeStyle = '#0d0b14';
  ctx.lineWidth = 2.5;

  if (accessory === 'shades') {
    ctx.fillStyle = '#0f0e17';
    ctx.fillRect(-radius * 0.72, -radius * 0.28, radius * 0.62, radius * 0.34);
    ctx.fillRect(radius * 0.1, -radius * 0.28, radius * 0.62, radius * 0.34);
    ctx.fillRect(-radius * 0.12, -radius * 0.2, radius * 0.24, radius * 0.1);
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(-radius * 0.64, -radius * 0.22, radius * 0.2, radius * 0.08);
    ctx.fillRect(radius * 0.18, -radius * 0.22, radius * 0.2, radius * 0.08);
  } else if (accessory === 'specs') {
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 3;
    ctx.strokeRect(-radius * 0.68, -radius * 0.24, radius * 0.56, radius * 0.32);
    ctx.strokeRect(radius * 0.12, -radius * 0.24, radius * 0.56, radius * 0.32);
    ctx.beginPath();
    ctx.moveTo(-radius * 0.12, -radius * 0.08);
    ctx.lineTo(radius * 0.12, -radius * 0.08);
    ctx.stroke();
  } else if (accessory === 'headband') {
    ctx.fillStyle = secondaryColor || '#ffb703';
    ctx.fillRect(-radius * 0.98, -radius * 0.62, radius * 1.96, radius * 0.26);
    ctx.strokeRect(-radius * 0.98, -radius * 0.62, radius * 1.96, radius * 0.26);
    // Flowing ribbon tail
    ctx.beginPath();
    ctx.moveTo(-radius * 0.96, -radius * 0.5);
    ctx.lineTo(-radius * 1.65, -radius * 0.25);
    ctx.lineTo(-radius * 1.5, -radius * 0.02);
    ctx.lineTo(-radius * 0.96, -radius * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'cap') {
    ctx.fillStyle = primaryColor || '#d9382e';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.35, radius * 0.98, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Backward brim
    ctx.fillStyle = secondaryColor || '#ffb703';
    ctx.fillRect(-radius * 1.45, -radius * 0.45, radius * 0.72, radius * 0.18);
    ctx.strokeRect(-radius * 1.45, -radius * 0.45, radius * 0.72, radius * 0.18);
  } else if (accessory === 'headphones') {
    ctx.strokeStyle = secondaryColor || '#00f5d4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -radius * 0.1, radius * 1.05, Math.PI * 1.05, -0.05);
    ctx.stroke();
    ctx.fillStyle = primaryColor || '#9b5de5';
    ctx.strokeStyle = '#0d0b14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-radius * 1.18, -radius * 0.28, 14, 28, 6);
    ctx.roundRect(radius * 1.18 - 14, -radius * 0.28, 14, 28, 6);
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'crown') {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.75, -radius * 0.75);
    ctx.lineTo(-radius * 0.85, -radius * 1.42);
    ctx.lineTo(-radius * 0.3, -radius * 1.08);
    ctx.lineTo(0, -radius * 1.56);
    ctx.lineTo(radius * 0.3, -radius * 1.08);
    ctx.lineTo(radius * 0.85, -radius * 1.42);
    ctx.lineTo(radius * 0.75, -radius * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function renderFighter(ctx, f, data, time) {
  if (!f || !data) return;

  const skin = data.skinColor || '#d99a6c';
  const hair = data.hairColor || '#1b1414';
  const primary = data.primaryColor || '#d9382e';
  const secondary = data.secondaryColor || '#ffb703';
  const accent = data.accentColor || '#fff1d0';
  const aura = data.auraColor || secondary;
  const outfit = data.outfit || 'hoodie';

  // Ground shadow
  const heightAboveGround = Math.max(0, GROUND_Y - f.y);
  const shadowScale = Math.max(0.35, 1 - heightAboveGround / 360);
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 14, 54 * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(f.x, f.y);

  // Super Aura or Full Meter Glow
  if (f.state === 'super' || f.meter >= 100) {
    const pulse = 1 + Math.sin(time * 18) * 0.14;
    const auraGrad = ctx.createRadialGradient(0, -82, 18, 0, -82, 118 * pulse);
    auraGrad.addColorStop(0, `${aura}99`);
    auraGrad.addColorStop(0.55, `${secondary}44`);
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -82, 118 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flip toward opponent
  ctx.scale(f.facing, 1);

  // Animation transforms
  const breathe = Math.sin(time * 5.2 + (f.slot || 0)) * 3.5;
  const walkSwing = f.state === 'walk' ? Math.sin(time * 15) * 0.55 : 0;
  let bodyTilt = 0;
  let squashX = 1;
  let squashY = 1;
  let offsetY = 0;

  if (f.state === 'crouch') {
    squashY = 0.72;
    squashX = 1.12;
  } else if (f.state === 'hit') {
    bodyTilt = -0.28;
    offsetY = -4;
  } else if (f.state === 'block') {
    bodyTilt = -0.1;
  } else if (f.state === 'light' || f.state === 'heavy') {
    bodyTilt = 0.2;
  } else if (f.state === 'signature') {
    bodyTilt = 0.26;
    squashX = 1.06;
  } else if (f.state === 'super') {
    bodyTilt = 0.14;
    offsetY = -12 + Math.sin(time * 32) * 3;
  } else if (f.state === 'ko') {
    bodyTilt = -Math.PI / 2 + 0.08;
    offsetY = -20;
  } else if (f.state === 'win') {
    offsetY = -Math.abs(Math.sin(time * 8)) * 16;
  }

  ctx.translate(0, offsetY);
  ctx.rotate(bodyTilt);
  ctx.scale(squashX, squashY);

  // White impact flash
  if (f.hitFlash > 0) {
    ctx.filter = 'brightness(2.2)';
  }

  const outline = '#0d0b14';
  ctx.lineWidth = 4;
  ctx.strokeStyle = outline;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- LEGS ---
  const drawLeg = (hipX, swing, kickOut = false) => {
    ctx.save();
    ctx.translate(hipX, -58);
    ctx.rotate(kickOut ? -1.25 : swing);
    // Pants
    ctx.fillStyle = outfit === 'kurta' ? '#f8f0dc' : outfit === 'martial' ? '#22223b' : '#1f2937';
    ctx.beginPath();
    ctx.roundRect(-12, 0, 24, 48, 8);
    ctx.fill();
    ctx.stroke();
    // Shoe
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.roundRect(-12, 42, 34, 18, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawLeg(-14, -walkSwing, false);
  drawLeg(14, walkSwing, f.state === 'heavy' && f.stateTimer > 0.08);

  // --- BACK ARM ---
  ctx.save();
  ctx.translate(-22, -112 + breathe);
  ctx.rotate(f.state === 'block' ? -0.9 : f.state === 'win' ? -2.3 : -walkSwing * 0.65);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.roundRect(-10, 0, 20, 44, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 46, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- TORSO ---
  ctx.save();
  ctx.translate(0, -124 + breathe);
  ctx.fillStyle = primary;
  if (outfit === 'kurta') {
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, 0);
    ctx.lineTo(34, 78);
    ctx.lineTo(-34, 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Scarf
    ctx.fillStyle = secondary;
    ctx.fillRect(-10, 2, 20, 62);
    ctx.strokeRect(-10, 2, 20, 62);
  } else {
    ctx.beginPath();
    ctx.roundRect(-30, 0, 60, 68, 16);
    ctx.fill();
    ctx.stroke();
    // Stripe / chest emblem
    ctx.fillStyle = outfit === 'armor' ? '#ffffff' : secondary;
    if (outfit === 'varsity') {
      ctx.fillRect(-30, 12, 16, 48);
      ctx.fillRect(14, 12, 16, 48);
    } else if (outfit === 'hoodie') {
      ctx.fillRect(-14, 10, 28, 42);
    } else {
      ctx.fillRect(-26, 22, 52, 14);
    }
    // Accent belt / sash
    ctx.fillStyle = accent;
    ctx.fillRect(-30, 56, 60, 12);
    ctx.strokeRect(-30, 56, 60, 12);
  }
  ctx.restore();

  // --- HEAD / CUSTOM PHOTO PORTRAIT ---
  const headY = -164 + breathe * 1.1;
  const headR = 34;
  ctx.save();
  ctx.translate(0, headY);

  // Subtle glowing rim behind face for readability
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(0, 0, headR + 5, 0, Math.PI * 2);
  ctx.fill();

  const photoEntry = data.photoUrl ? getCachedImage(data.photoUrl) : null;
  if (photoEntry && photoEntry.loaded && !photoEntry.error) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.clip();
    const img = photoEntry.img;
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = Math.max(0, (img.height - minSide) * 0.25);
    ctx.drawImage(img, sx, sy, minSide, minSide, -headR, -headR, headR * 2, headR * 2);
    ctx.restore();

    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Crisp expressive cartoon fighter head
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stylized spiky hair
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -8, headR * 0.96, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(headR * 0.9, -22);
    ctx.lineTo(14, -40);
    ctx.lineTo(0, -28);
    ctx.lineTo(-16, -44);
    ctx.lineTo(-headR * 0.85, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes & expression
    ctx.fillStyle = '#0d0b14';
    if (f.state === 'hit' || f.state === 'ko') {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, -8); ctx.lineTo(16, 4);
      ctx.moveTo(16, -8); ctx.lineTo(4, 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-6, -2, 4.5, 0, Math.PI * 2);
      ctx.arc(14, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Determined brows
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-14, -12); ctx.lineTo(2, -8);
      ctx.moveTo(22, -13); ctx.lineTo(7, -8);
      ctx.stroke();
    }

    // Mouth
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (f.state === 'super' || f.state === 'signature' || f.state === 'win') {
      ctx.fillStyle = '#fff';
      ctx.arc(4, 15, 8, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else if (f.state === 'hit') {
      ctx.arc(4, 18, 6, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.moveTo(-5, 14);
      ctx.quadraticCurveTo(6, 20, 15, 12);
      ctx.stroke();
    }
  }

  // Accessory (shades, crown, headband, etc.)
  drawAccessory(ctx, data.accessory, headR, primary, secondary);
  ctx.restore();

  // --- FRONT ARM & PROP ---
  ctx.save();
  ctx.translate(20, -112 + breathe);
  let armAngle = walkSwing * 0.65 + 0.15;
  let armLen = 46;
  if (f.state === 'light') {
    armAngle = -1.45;
    armLen = 78;
  } else if (f.state === 'heavy') {
    armAngle = -1.15;
    armLen = 68;
  } else if (f.state === 'signature' || f.state === 'super') {
    armAngle = -1.52;
    armLen = 74;
  } else if (f.state === 'block') {
    armAngle = -2.1;
  } else if (f.state === 'win') {
    armAngle = -2.4;
  }
  ctx.rotate(armAngle);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.roundRect(-10, 0, 20, armLen, 9);
  ctx.fill();
  ctx.stroke();

  // Fist / Glove
  ctx.fillStyle = f.state === 'light' || f.state === 'heavy' ? secondary : skin;
  ctx.beginPath();
  ctx.arc(0, armLen + 2, f.state === 'light' || f.state === 'heavy' ? 16 : 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Held campus prop
  if (data.prop && data.prop !== 'none') {
    drawProp(ctx, data.prop, 4, armLen + 6, f.state === 'light' || f.state === 'heavy' ? 1.55 : 1.05, 0.92);
  }
  ctx.restore();

  // Block energy shield
  if (f.state === 'block') {
    ctx.save();
    ctx.strokeStyle = '#00f5d4';
    ctx.fillStyle = 'rgba(0, 245, 212, 0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(36, -98, 62, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  // Attack swing arc flash
  if ((f.state === 'light' || f.state === 'heavy') && f.stateTimer > 0.04) {
    ctx.save();
    ctx.strokeStyle = secondary;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = f.state === 'heavy' ? 12 : 7;
    ctx.beginPath();
    ctx.arc(44, -98, f.state === 'heavy' ? 88 : 66, -0.9, 0.85);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Subtle player indicator arrow above head
  ctx.save();
  const arrowY = f.y - 234 + Math.sin(time * 6) * 4;
  ctx.fillStyle = f.slot === 0 ? '#ffb703' : '#00f5d4';
  ctx.strokeStyle = '#0d0b14';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(f.x - 10, arrowY - 12);
  ctx.lineTo(f.x + 10, arrowY - 12);
  ctx.lineTo(f.x, arrowY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderProjectile(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.vx >= 0 ? 1 : -1, 1);

  const c1 = p.primaryColor || '#ff5e1a';
  const c2 = p.secondaryColor || '#ffd166';

  if (p.kind === 'beam') {
    const beamLen = p.beamLength || 480;
    const h = p.height || 54;
    if (p.glow) {
      ctx.shadowColor = c1;
      ctx.shadowBlur = 24;
    }
    const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.5, c2);
    grad.addColorStop(1, c1);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, -h / 2, beamLen, h, h / 2);
    ctx.fill();
    // White hot core
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -h * 0.2, beamLen, h * 0.4);
  } else if (p.kind === 'shockwave') {
    const r = p.radius || 80;
    ctx.strokeStyle = c1;
    ctx.lineWidth = 10;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.35, r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.9, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.kind === 'tornado') {
    ctx.strokeStyle = c1;
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i += 1) {
      const y = -100 + i * 28;
      const w = 22 + (6 - i) * 10 + Math.sin(time * 18 + i) * 6;
      ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
      ctx.beginPath();
      ctx.ellipse(0, y, w, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Glowing fireball / spinning prop projectile
    if (p.glow) {
      ctx.shadowColor = c1;
      ctx.shadowBlur = 20;
    }
    ctx.rotate(time * 16);
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius || 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(4, 0, (p.radius || 28) * 0.56, 0, Math.PI * 2);
    ctx.fill();
    // Trailing spikes
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(-14, -6, 28, 12);
  }
  ctx.restore();
}

export function renderEffectsAndPopups(ctx, particles, popups) {
  // Sparks / dust / hit bursts
  for (let i = 0; i < particles.length; i += 1) {
    const pt = particles[i];
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Damage / Combo / Callout popups
  for (let i = 0; i < popups.length; i += 1) {
    const pop = popups[i];
    const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${pop.size || 30}px "Bungee", "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0d0b14';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color || '#ffb703';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
