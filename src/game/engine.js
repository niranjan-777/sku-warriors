import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y, GRAVITY, EMPTY_INPUT } from './types';
import { ArenaScene3D } from './scene3d';
import { soundEngine } from '../audio/soundEngine';

export class FightEngine {
  constructor(webglCanvas, overlayCanvas, opts) {
    this.webglCanvas = webglCanvas;
    this.overlayCanvas = overlayCanvas;
    this.overlayCtx = overlayCanvas ? overlayCanvas.getContext('2d') : null;

    this.fightersData = opts.fighters; // [p1Data, p2Data]
    this.refereeData = opts.referee || null;
    this.theme = opts.theme;
    this.moves = opts.moves || [];
    this.vfx = opts.vfx || [];
    this.mode = opts.mode || 'ai'; // 'local' | 'ai' | 'online_host' | 'online_guest' | 'tournament'
    this.aiDifficulty = opts.aiDifficulty || 'medium';
    this.bestOf = opts.bestOf || 3;
    this.roundTimeMax = opts.roundTime || 99;
    this.screenShakeEnabled = opts.screenShakeEnabled !== false;
    this.onHudUpdate = opts.onHudUpdate || (() => {});
    this.onMatchEnd = opts.onMatchEnd || (() => {});
    this.onBanner = opts.onBanner || (() => {});
    this.onSendState = opts.onSendState || null;
    this.onSendEvent = opts.onSendEvent || null;

    this.scene3d = new ArenaScene3D(webglCanvas, {
      theme: this.theme,
      fighters: this.fightersData,
      referee: this.refereeData,
    });

    this.running = false;
    this.rafId = null;
    this.lastTs = 0;
    this.time = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.camX = 0;
    this.hudAccumulator = 0;
    this.netAccumulator = 0;

    this.inputs = [EMPTY_INPUT(), EMPTY_INPUT()];
    this.prevInputs = [EMPTY_INPUT(), EMPTY_INPUT()];

    this.round = 1;
    this.roundsToWin = Math.ceil(this.bestOf / 2);
    this.wins = [0, 0];
    this.phase = 'intro'; // intro | fighting | round_over | match_over
    this.phaseTimer = 1.9;
    this.timer = this.roundTimeMax;

    this.projectiles = [];
    this.particles = [];
    this.popups = [];
    this.superFlash = 0;
    this.aiCooldown = 0;
    this.aiDecision = 'approach';

    this.fighters = [this.createFighterState(0), this.createFighterState(1)];
    this.referee = {
      x: ARENA_WIDTH / 2,
      state: 'ref_intro',
      stateTimer: 1.9,
      yaw: 0,
      lookYaw: 0,
      winnerDir: -1,
    };

    this.setBanner(`ROUND ${this.round}`, 'SKUCET 3D SHOWDOWN', '#ffb703', 1.15);
    this.emitEvent({ type: 'round_intro', round: this.round });
    soundEngine.playSfx('round');

    if (this.refereeData?.enabled !== false) {
      setTimeout(() => {
        if (this.running) soundEngine.triggerFighterEvent(this.refereeData, 'round_start');
      }, 160);
    }
    setTimeout(() => {
      if (this.running) soundEngine.triggerFighterEvent(this.fightersData[0], 'intro');
    }, 620);
  }

  createFighterState(slot) {
    const data = this.fightersData[slot];
    const maxHp = Math.round((data.stats?.hp || 100) * 1.45);
    return {
      slot,
      x: slot === 0 ? 340 : 940,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: slot === 0 ? 1 : -1,
      hp: maxHp,
      maxHp,
      meter: 25,
      state: 'idle',
      stateTimer: 0,
      attackHit: false,
      sigCooldown: 0,
      hitFlash: 0,
      combo: 0,
      comboTimer: 0,
    };
  }

  getMoveById(id) {
    return this.moves.find((m) => m.id === id) || null;
  }

  getVfxById(id) {
    return this.vfx.find((v) => v.id === id) || {
      id: 'fallback',
      kind: 'projectile',
      primaryColor: '#ffb703',
      secondaryColor: '#ffffff',
      screenShake: 12,
      particleCount: 22,
      glow: true,
    };
  }

  setBanner(title, subtitle = '', color = '#ffb703', duration = 1.2) {
    this.onBanner({ title, subtitle, color, id: Date.now() + Math.random() });
    this.bannerTimer = duration;
  }

  emitEvent(evt) {
    if (this.mode === 'online_host' && this.onSendEvent) {
      this.onSendEvent(evt);
    }
  }

  handleRemoteEvent(evt) {
    if (!evt) return;
    if (evt.type === 'sfx') soundEngine.playSfx(evt.sfx);
    if (evt.type === 'voice') {
      if (evt.slot === 'referee') soundEngine.triggerFighterEvent(this.refereeData, evt.eventId);
      else soundEngine.triggerFighterEvent(this.fightersData[evt.slot], evt.eventId);
    }
    if (evt.type === 'banner') this.setBanner(evt.title, evt.subtitle, evt.color, evt.duration || 1.2);
    if (evt.type === 'particles') this.spawnParticles(evt.x, evt.y, evt.color, evt.count || 14);
    if (evt.type === 'popup') this.spawnPopup(evt.x, evt.y, evt.text, evt.color, evt.size || 28);
  }

  applySnapshot(snap) {
    if (!snap || this.mode !== 'online_guest') return;
    this.round = snap.round;
    this.wins = snap.wins;
    this.timer = snap.timer;
    this.phase = snap.phase;
    this.superFlash = snap.superFlash || 0;
    this.shake = snap.shake || 0;
    this.fighters = snap.fighters.map((sf, idx) => ({
      ...this.fighters[idx],
      ...sf,
    }));
    if (snap.referee) {
      this.referee = { ...this.referee, ...snap.referee };
    }
    this.projectiles = snap.projectiles || [];
    this.pushHud();
  }

  setInput(slot, inputState) {
    this.inputs[slot] = { ...EMPTY_INPUT(), ...inputState };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.pushHud();
    const loop = (ts) => {
      if (!this.running) return;
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.tick(dt);
      this.render(dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.scene3d?.dispose();
  }

  resetRound() {
    this.round += 1;
    this.fighters = [this.createFighterState(0), this.createFighterState(1)];
    this.referee = {
      x: ARENA_WIDTH / 2,
      state: 'ref_intro',
      stateTimer: 1.6,
      yaw: 0,
      lookYaw: 0,
      winnerDir: -1,
    };
    this.projectiles = [];
    this.particles = [];
    this.popups = [];
    this.timer = this.roundTimeMax;
    this.phase = 'intro';
    this.phaseTimer = 1.6;
    this.hitstop = 0;
    this.superFlash = 0;

    const title = `ROUND ${this.round}`;
    this.setBanner(title, 'READY?', '#ffb703', 1.1);
    this.emitEvent({ type: 'banner', title, subtitle: 'READY?', color: '#ffb703', duration: 1.1 });
    this.emitEvent({ type: 'sfx', sfx: 'round' });
    soundEngine.playSfx('round');

    const speakerSlot = this.round % 2 === 1 ? 0 : 1;
    soundEngine.triggerFighterEvent(this.fightersData[speakerSlot], 'intro');
    this.emitEvent({ type: 'voice', slot: speakerSlot, eventId: 'intro' });
    this.pushHud();
  }

  spawnParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 380;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 4 + Math.random() * 7,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
      });
    }
  }

  spawnPopup(x, y, text, color = '#ffb703', size = 28) {
    this.popups.push({
      x,
      y,
      vy: -85,
      text,
      color,
      size,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  updateReferee(dt) {
    if (!this.refereeData || this.refereeData.enabled === false) return;
    const r = this.referee;
    const midX = (this.fighters[0].x + this.fighters[1].x) * 0.5;
    const targetX = Math.max(260, Math.min(ARENA_WIDTH - 260, midX));

    if (this.phase === 'intro') {
      r.state = 'ref_intro';
      r.x += (ARENA_WIDTH / 2 - r.x) * Math.min(1, dt * 5);
      r.yaw = 0;
      return;
    }

    if (r.stateTimer > 0) {
      r.stateTimer -= dt;
      return;
    }

    if (this.phase === 'round_over' || this.phase === 'match_over') {
      r.state = 'ref_point_winner';
      return;
    }

    const dx = targetX - r.x;
    if (Math.abs(dx) > 22) {
      r.x += Math.sign(dx) * Math.min(Math.abs(dx), 230 * dt);
      r.state = 'ref_walk';
      r.lookYaw = Math.max(-0.35, Math.min(0.35, dx * 0.002));
    } else {
      r.state = 'ref_idle';
      r.lookYaw = Math.sin(this.time * 2) * 0.14;
    }
  }

  updateAi(dt) {
    const ai = this.fighters[1];
    const pl = this.fighters[0];
    const dist = Math.abs(pl.x - ai.x);
    const inp = EMPTY_INPUT();

    const diffMap = {
      easy: { react: 0.55, aggro: 0.35, blockChance: 0.14, specialChance: 0.015 },
      medium: { react: 0.32, aggro: 0.62, blockChance: 0.32, specialChance: 0.032 },
      hard: { react: 0.18, aggro: 0.85, blockChance: 0.52, specialChance: 0.055 },
    };
    const cfg = diffMap[this.aiDifficulty] || diffMap.medium;

    this.aiCooldown -= dt;
    if (this.aiCooldown <= 0) {
      this.aiCooldown = cfg.react * (0.6 + Math.random() * 0.9);
      const r = Math.random();
      if (pl.state === 'light' || pl.state === 'heavy' || pl.state === 'signature') {
        this.aiDecision = r < cfg.blockChance ? 'block' : 'retreat';
      } else if (dist > 340) {
        this.aiDecision = r < 0.72 ? 'approach' : 'signature';
      } else if (dist > 155) {
        this.aiDecision = r < cfg.aggro ? 'approach' : r < 0.82 ? 'signature' : 'jump';
      } else {
        this.aiDecision = r < 0.45 ? 'light' : r < 0.78 ? 'heavy' : r < 0.9 ? 'block' : 'retreat';
      }
    }

    if (ai.meter >= 100 && dist < 520 && Math.random() < cfg.specialChance * 1.4) {
      inp.super = true;
    } else if (ai.sigCooldown <= 0 && dist > 160 && dist < 440 && Math.random() < cfg.specialChance) {
      inp.signature = true;
    }

    const dirToPlayer = pl.x > ai.x ? 1 : -1;
    if (this.aiDecision === 'approach') {
      if (dirToPlayer > 0) inp.right = true;
      else inp.left = true;
      if (dist < 165) inp.light = Math.random() < 0.5;
    } else if (this.aiDecision === 'retreat') {
      if (dirToPlayer > 0) inp.left = true;
      else inp.right = true;
    } else if (this.aiDecision === 'block') {
      inp.block = true;
    } else if (this.aiDecision === 'jump') {
      inp.up = true;
      if (dirToPlayer > 0) inp.right = true;
      else inp.left = true;
    } else if (this.aiDecision === 'light') {
      inp.light = true;
    } else if (this.aiDecision === 'heavy') {
      inp.heavy = true;
    } else if (this.aiDecision === 'signature') {
      inp.signature = true;
    }

    this.inputs[1] = inp;
  }

  dealDamage(attackerSlot, defenderSlot, baseDmg, knockback, isSpecial = false, vfxColor = '#ffb703') {
    const atk = this.fighters[attackerSlot];
    const def = this.fighters[defenderSlot];
    if (def.state === 'ko' || this.phase !== 'fighting') return;

    const atkPower = (this.fightersData[attackerSlot].stats?.power || 80) / 80;
    const defArmor = (this.fightersData[defenderSlot].stats?.defense || 75) / 100;
    const scaled = Math.max(4, Math.round(baseDmg * atkPower * (1.12 - defArmor * 0.25)));

    const blocked = def.state === 'block' && !isSpecial;
    const dmg = blocked ? Math.max(2, Math.round(scaled * 0.25)) : scaled;

    def.hp = Math.max(0, def.hp - dmg);
    def.hitFlash = 0.12;
    atk.meter = Math.min(100, atk.meter + (blocked ? 6 : isSpecial ? 14 : 11));
    def.meter = Math.min(100, def.meter + (blocked ? 8 : 7));

    const pushDir = atk.x <= def.x ? 1 : -1;
    def.vx = pushDir * (blocked ? knockback * 0.45 : knockback);
    if (!blocked && isSpecial) def.vy = -280;

    if (!blocked) {
      def.state = 'hit';
      def.stateTimer = isSpecial ? 0.34 : 0.2;
      atk.combo += 1;
      atk.comboTimer = 1.65;
      this.hitstop = isSpecial ? 0.085 : 0.04;
      this.shake = this.screenShakeEnabled ? (isSpecial ? 16 : 8) : 0;
      soundEngine.playSfx(isSpecial ? 'heavy' : baseDmg >= 14 ? 'heavy' : 'light');
      this.emitEvent({ type: 'sfx', sfx: isSpecial ? 'heavy' : 'light' });

      if (Math.random() < 0.38 && !isSpecial) {
        soundEngine.triggerFighterEvent(this.fightersData[defenderSlot], 'hit');
        this.emitEvent({ type: 'voice', slot: defenderSlot, eventId: 'hit' });
      }
      this.spawnPopup(def.x, def.y - 165, `-${dmg}`, vfxColor, isSpecial ? 38 : 28);
      this.emitEvent({ type: 'popup', x: def.x, y: def.y - 165, text: `-${dmg}`, color: vfxColor, size: isSpecial ? 38 : 28 });
    } else {
      soundEngine.playSfx('block');
      this.emitEvent({ type: 'sfx', sfx: 'block' });
      this.spawnPopup(def.x, def.y - 155, 'BLOCK!', '#00f5d4', 22);
      this.emitEvent({ type: 'popup', x: def.x, y: def.y - 155, text: 'BLOCK!', color: '#00f5d4', size: 22 });
    }

    this.spawnParticles(def.x, def.y - 110, blocked ? '#00f5d4' : vfxColor, isSpecial ? 26 : 14);
    this.emitEvent({ type: 'particles', x: def.x, y: def.y - 110, color: blocked ? '#00f5d4' : vfxColor, count: isSpecial ? 26 : 14 });

    if (def.hp <= 0) {
      this.finishRound(attackerSlot, 'K.O.!');
    }
  }

  finishRound(winnerSlot, reason = 'K.O.!') {
    if (this.phase === 'round_over' || this.phase === 'match_over') return;
    const loserSlot = winnerSlot === 0 ? 1 : 0;
    this.fighters[loserSlot].state = 'ko';
    this.fighters[loserSlot].vx = (this.fighters[winnerSlot].x < this.fighters[loserSlot].x ? 1 : -1) * 320;
    this.fighters[loserSlot].vy = -340;
    this.fighters[winnerSlot].state = 'win';
    this.wins[winnerSlot] += 1;

    // Referee blows whistle, waves arms for KO, then points to the winning fighter!
    this.referee.state = 'ref_ko_wave';
    this.referee.stateTimer = 0.95;
    this.referee.winnerDir = this.fighters[winnerSlot].x < this.referee.x ? -1 : 1;

    this.hitstop = 0.14;
    this.shake = this.screenShakeEnabled ? 22 : 0;
    soundEngine.playSfx('ko');
    soundEngine.playSfx('whistle');
    this.emitEvent({ type: 'sfx', sfx: 'ko' });
    this.emitEvent({ type: 'sfx', sfx: 'whistle' });

    if (this.refereeData?.enabled !== false) {
      soundEngine.triggerFighterEvent(this.refereeData, 'ko_call');
      this.emitEvent({ type: 'voice', slot: 'referee', eventId: 'ko_call' });
    }

    const winnerName = this.fightersData[winnerSlot].name;
    this.setBanner(reason, `${winnerName} WINS ROUND ${this.round}!`, '#ff006e', 2.0);
    this.emitEvent({ type: 'banner', title: reason, subtitle: `${winnerName} WINS ROUND ${this.round}!`, color: '#ff006e', duration: 2.0 });

    setTimeout(() => {
      if (!this.running) return;
      soundEngine.triggerFighterEvent(this.fightersData[winnerSlot], 'win');
    }, 680);

    if (this.wins[winnerSlot] >= this.roundsToWin) {
      this.phase = 'match_over';
      this.phaseTimer = 2.6;
      setTimeout(() => {
        if (!this.running) return;
        this.onMatchEnd({
          winnerSlot,
          winner: this.fightersData[winnerSlot],
          loser: this.fightersData[loserSlot],
          wins: [...this.wins],
        });
      }, 2200);
    } else {
      this.phase = 'round_over';
      this.phaseTimer = 2.6;
    }
    this.pushHud();
  }

  spawnMoveProjectile(slot, move, isSuper) {
    const f = this.fighters[slot];
    const vfx = this.getVfxById(move?.vfxId);
    const dir = f.facing;
    const damage = move?.damage || (isSuper ? 34 : 16);
    const knockback = move?.knockback || (isSuper ? 680 : 420);

    if (vfx.kind === 'beam') {
      this.projectiles.push({
        owner: slot,
        kind: 'beam',
        x: f.x + dir * 48,
        y: f.y - 118,
        vx: dir * 10,
        beamLength: Math.max(420, move?.range || 520),
        height: isSuper ? 68 : 42,
        damage,
        knockback,
        isSpecial: true,
        primaryColor: vfx.primaryColor,
        secondaryColor: vfx.secondaryColor,
        glow: vfx.glow,
        life: isSuper ? 0.55 : 0.34,
        maxLife: isSuper ? 0.55 : 0.34,
        hitTargets: [],
      });
    } else if (vfx.kind === 'shockwave') {
      this.projectiles.push({
        owner: slot,
        kind: 'shockwave',
        x: f.x + dir * 95,
        y: GROUND_Y - 14,
        vx: dir * 240,
        radius: isSuper ? 140 : 95,
        damage,
        knockback,
        isSpecial: true,
        primaryColor: vfx.primaryColor,
        secondaryColor: vfx.secondaryColor,
        glow: vfx.glow,
        life: 0.58,
        maxLife: 0.58,
        hitTargets: [],
      });
    } else if (vfx.kind === 'tornado') {
      this.projectiles.push({
        owner: slot,
        kind: 'tornado',
        x: f.x + dir * 70,
        y: GROUND_Y - 24,
        vx: dir * 560,
        radius: 62,
        damage,
        knockback,
        isSpecial: true,
        primaryColor: vfx.primaryColor,
        secondaryColor: vfx.secondaryColor,
        glow: vfx.glow,
        life: 1.15,
        maxLife: 1.15,
        hitTargets: [],
      });
    } else {
      this.projectiles.push({
        owner: slot,
        kind: 'projectile',
        x: f.x + dir * 64,
        y: f.y - 115,
        vx: dir * (isSuper ? 860 : 720),
        radius: isSuper ? 44 : 28,
        damage,
        knockback,
        isSpecial: true,
        primaryColor: vfx.primaryColor,
        secondaryColor: vfx.secondaryColor,
        glow: vfx.glow,
        life: 1.35,
        maxLife: 1.35,
        hitTargets: [],
      });
    }

    if (this.screenShakeEnabled) {
      this.shake = Math.max(this.shake, vfx.screenShake || 10);
    }
    this.spawnParticles(f.x + dir * 55, f.y - 115, vfx.primaryColor, vfx.particleCount || 20);
  }

  updateFighter(slot, dt) {
    const f = this.fighters[slot];
    const opp = this.fighters[slot === 0 ? 1 : 0];
    const data = this.fightersData[slot];
    const inp = this.inputs[slot];
    const prev = this.prevInputs[slot];

    f.hitFlash = Math.max(0, f.hitFlash - dt);
    f.sigCooldown = Math.max(0, f.sigCooldown - dt);
    if (f.comboTimer > 0) {
      f.comboTimer -= dt;
      if (f.comboTimer <= 0) f.combo = 0;
    }

    if (['idle', 'walk', 'crouch', 'block', 'jump'].includes(f.state)) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    const canAct =
      this.phase === 'fighting' &&
      !['hit', 'ko', 'win', 'light', 'heavy', 'signature', 'super'].includes(f.state);

    if (f.stateTimer > 0) {
      f.stateTimer -= dt;
      if (f.stateTimer <= 0 && !['ko', 'win'].includes(f.state)) {
        f.state = f.y < GROUND_Y ? 'jump' : 'idle';
      }
    }

    const speed = 335 + (data.stats?.speed || 80) * 2.1;

    if (canAct) {
      const pressedLight = inp.light && !prev.light;
      const pressedHeavy = inp.heavy && !prev.heavy;
      const pressedSig = inp.signature && !prev.signature;
      const pressedSuper = inp.super && !prev.super;

      if (pressedSuper && f.meter >= 100) {
        const superMove = this.getMoveById(data.superMoveId);
        f.meter = 0;
        f.state = 'super';
        f.stateTimer = 0.65;
        f.vx = 0;
        this.superFlash = 0.55;
        this.hitstop = 0.14;

        // Referee reacts shocked in 3D!
        this.referee.state = 'ref_react';
        this.referee.stateTimer = 0.85;

        const callText = superMove?.callText || 'SUPER MOVE!';
        this.setBanner(callText, data.name.toUpperCase(), data.auraColor || '#ffb703', 1.25);
        this.emitEvent({ type: 'banner', title: callText, subtitle: data.name.toUpperCase(), color: data.auraColor || '#ffb703', duration: 1.25 });
        soundEngine.playSfx('super');
        this.emitEvent({ type: 'sfx', sfx: 'super' });
        soundEngine.triggerFighterEvent(data, 'super');
        this.emitEvent({ type: 'voice', slot, eventId: 'super' });
        this.spawnMoveProjectile(slot, superMove, true);
      } else if (pressedSig && f.sigCooldown <= 0) {
        const sigMove = this.getMoveById(data.signatureMoveId);
        f.sigCooldown = sigMove?.cooldown || 2.2;
        f.state = 'signature';
        f.stateTimer = 0.36;
        f.vx = f.facing * 120;
        soundEngine.playSfx('signature');
        this.emitEvent({ type: 'sfx', sfx: 'signature' });
        soundEngine.triggerFighterEvent(data, 'signature');
        this.emitEvent({ type: 'voice', slot, eventId: 'signature' });
        this.spawnPopup(f.x, f.y - 205, sigMove?.callText || 'SIGNATURE!', data.secondaryColor || '#ffb703', 24);
        this.spawnMoveProjectile(slot, sigMove, false);
      } else if (pressedHeavy) {
        f.state = 'heavy';
        f.stateTimer = 0.34;
        f.attackHit = false;
        f.vx = f.facing * 180;
        soundEngine.playSfx('heavy');
        if (Math.random() < 0.28) soundEngine.triggerFighterEvent(data, 'attack');
      } else if (pressedLight) {
        f.state = 'light';
        f.stateTimer = 0.2;
        f.attackHit = false;
        f.vx = f.facing * 95;
        soundEngine.playSfx('light');
      } else if (inp.block && f.y >= GROUND_Y) {
        f.state = 'block';
        f.vx = 0;
      } else if (inp.down && f.y >= GROUND_Y) {
        f.state = 'crouch';
        f.vx = 0;
      } else {
        let moveDir = 0;
        if (inp.left) moveDir -= 1;
        if (inp.right) moveDir += 1;
        f.vx = moveDir * speed;
        if (inp.up && f.y >= GROUND_Y) {
          f.vy = -860;
          f.state = 'jump';
          soundEngine.playSfx('jump');
        } else if (f.y >= GROUND_Y) {
          f.state = moveDir !== 0 ? 'walk' : 'idle';
        }
      }
    } else if (f.state === 'hit' || f.state === 'ko') {
      f.vx *= Math.pow(0.06, dt);
    }

    if ((f.state === 'light' || f.state === 'heavy') && !f.attackHit && f.stateTimer < (f.state === 'heavy' ? 0.22 : 0.13)) {
      const reach = f.state === 'heavy' ? 152 : 122;
      const distX = Math.abs(opp.x - f.x);
      const distY = Math.abs(opp.y - f.y);
      const facingCorrect = (opp.x - f.x) * f.facing >= -24;
      if (facingCorrect && distX <= reach && distY <= 120) {
        f.attackHit = true;
        this.dealDamage(
          slot,
          opp.slot,
          f.state === 'heavy' ? 14 : 8,
          f.state === 'heavy' ? 380 : 210,
          false,
          data.secondaryColor || '#ffb703'
        );
      }
    }

    f.vy += GRAVITY * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      if (f.state === 'jump') f.state = 'idle';
    }

    f.x = Math.max(90, Math.min(ARENA_WIDTH - 90, f.x));
    this.prevInputs[slot] = { ...inp };
  }

  resolveBodyPush() {
    const a = this.fighters[0];
    const b = this.fighters[1];
    if (a.state === 'ko' || b.state === 'ko') return;
    const minSep = 82;
    const dx = b.x - a.x;
    const dy = Math.abs(b.y - a.y);
    if (Math.abs(dx) < minSep && dy < 110) {
      const push = (minSep - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      a.x = Math.max(90, a.x - dir * push);
      b.x = Math.min(ARENA_WIDTH - 90, b.x + dir * push);
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;

      const oppSlot = p.owner === 0 ? 1 : 0;
      const opp = this.fighters[oppSlot];
      if (!p.hitTargets.includes(oppSlot) && opp.state !== 'ko') {
        let hit = false;
        if (p.kind === 'beam') {
          const dir = p.vx >= 0 ? 1 : -1;
          const xMin = dir > 0 ? p.x : p.x - p.beamLength;
          const xMax = dir > 0 ? p.x + p.beamLength : p.x;
          hit = opp.x >= xMin - 32 && opp.x <= xMax + 32 && Math.abs(opp.y - 105 - p.y) < 95;
        } else {
          const r = p.radius || 36;
          hit = Math.abs(opp.x - p.x) < r + 42 && Math.abs(opp.y - 95 - p.y) < r + 88;
        }
        if (hit) {
          p.hitTargets.push(oppSlot);
          this.dealDamage(p.owner, oppSlot, p.damage, p.knockback, p.isSpecial, p.primaryColor);
          if (p.kind === 'projectile') p.life = 0;
        }
      }

      if (p.life <= 0 || p.x < -200 || p.x > ARENA_WIDTH + 200) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 680 * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i -= 1) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  tick(dt) {
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 52);
    this.superFlash = Math.max(0, this.superFlash - dt);

    const mid = (this.fighters[0].x + this.fighters[1].x) / 2 - ARENA_WIDTH / 2;
    this.camX += (mid - this.camX) * Math.min(1, dt * 6);

    if (this.mode === 'online_guest') {
      this.updateEffects(dt);
      return;
    }

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      this.updateEffects(dt * 0.35);
      return;
    }

    if (this.phase === 'intro') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = 'fighting';
        this.referee.state = 'ref_fight_chop';
        this.referee.stateTimer = 0.65;
        soundEngine.playSfx('whistle');
        this.emitEvent({ type: 'sfx', sfx: 'whistle' });
        if (this.refereeData?.enabled !== false) {
          soundEngine.triggerFighterEvent(this.refereeData, 'fight_call');
          this.emitEvent({ type: 'voice', slot: 'referee', eventId: 'fight_call' });
        }
        this.setBanner('FIGHT!', 'లెట్స్ గో!', '#00f5d4', 0.8);
        this.emitEvent({ type: 'banner', title: 'FIGHT!', subtitle: 'లెట్స్ గో!', color: '#00f5d4', duration: 0.8 });
      }
    } else if (this.phase === 'fighting') {
      this.timer = Math.max(0, this.timer - dt);
      if (this.timer <= 0) {
        const winnerSlot = this.fighters[0].hp >= this.fighters[1].hp ? 0 : 1;
        this.finishRound(winnerSlot, 'TIME UP!');
      }
      if (this.mode === 'ai' || this.mode === 'tournament') {
        this.updateAi(dt);
      }
    } else if (this.phase === 'round_over') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.resetRound();
      }
    }

    this.updateFighter(0, dt);
    this.updateFighter(1, dt);
    this.resolveBodyPush();
    this.updateReferee(dt);
    this.updateProjectiles(dt);
    this.updateEffects(dt);

    this.hudAccumulator += dt;
    if (this.hudAccumulator >= 0.066) {
      this.hudAccumulator = 0;
      this.pushHud();
    }

    if (this.mode === 'online_host' && this.onSendState) {
      this.netAccumulator += dt;
      if (this.netAccumulator >= 0.04) {
        this.netAccumulator = 0;
        this.onSendState({
          round: this.round,
          wins: this.wins,
          timer: this.timer,
          phase: this.phase,
          superFlash: this.superFlash,
          shake: this.shake,
          referee: {
            x: Math.round(this.referee.x),
            state: this.referee.state,
            lookYaw: this.referee.lookYaw,
            winnerDir: this.referee.winnerDir,
          },
          fighters: this.fighters.map((f) => ({
            slot: f.slot,
            x: Math.round(f.x),
            y: Math.round(f.y),
            facing: f.facing,
            hp: f.hp,
            maxHp: f.maxHp,
            meter: Math.round(f.meter),
            state: f.state,
            stateTimer: f.stateTimer,
            sigCooldown: f.sigCooldown,
            hitFlash: f.hitFlash,
            combo: f.combo,
          })),
          projectiles: this.projectiles.map((p) => ({
            ...p,
            x: Math.round(p.x),
            y: Math.round(p.y),
          })),
        });
      }
    }
  }

  pushHud() {
    this.onHudUpdate({
      round: this.round,
      wins: [...this.wins],
      roundsToWin: this.roundsToWin,
      timer: Math.ceil(this.timer),
      phase: this.phase,
      p1: {
        hp: this.fighters[0].hp,
        maxHp: this.fighters[0].maxHp,
        meter: this.fighters[0].meter,
        combo: this.fighters[0].combo,
        sigReady: this.fighters[0].sigCooldown <= 0,
      },
      p2: {
        hp: this.fighters[1].hp,
        maxHp: this.fighters[1].maxHp,
        meter: this.fighters[1].meter,
        combo: this.fighters[1].combo,
        sigReady: this.fighters[1].sigCooldown <= 0,
      },
    });
  }

  render(dt) {
    // 1. Render full 3D Stage, 3D Fighters, 3D Referee & 3D VFX
    this.scene3d.renderFrame({
      time: this.time,
      dt,
      camX: this.camX,
      shake: this.shake,
      superFlash: this.superFlash,
      fighters: this.fighters,
      referee: this.referee,
      projectiles: this.projectiles,
      particles: this.particles,
    });

    // 2. Render crisp floating 2D damage & callout numbers projected from 3D world space
    if (this.overlayCtx) {
      const ctx = this.overlayCtx;
      ctx.clearRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
      for (let i = 0; i < this.popups.length; i += 1) {
        const pop = this.popups[i];
        const pos = this.scene3d.projectToOverlay(pop.x, pop.y);
        const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${pop.size || 30}px "Bungee", "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#0d0b14';
        ctx.strokeText(pop.text, pos.x, pos.y);
        ctx.fillStyle = pop.color || '#ffb703';
        ctx.fillText(pop.text, pos.x, pos.y);
        ctx.restore();
      }
    }
  }
}
