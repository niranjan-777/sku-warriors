import * as THREE from 'three';
import { ARENA_WIDTH, ARENA_HEIGHT, GROUND_Y } from './types';
import { renderArenaBackground } from './themeRenderer';
import { createAvatar3DRig, animateAvatar3DRig } from './avatar3d';

const PIXELS_PER_METER = 115;

export function pxToWorldX(px) {
  return (px - ARENA_WIDTH / 2) / PIXELS_PER_METER;
}

export function pxToWorldY(py) {
  return Math.max(0, (GROUND_Y - py) / PIXELS_PER_METER);
}

function createTiledFloorTexture(floorColor = '#5c524f', accentColor = '#ffb703') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = floorColor;
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const s = 512 / tiles;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * s, 0);
    ctx.lineTo(i * s, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * s);
    ctx.lineTo(512, i * s);
    ctx.stroke();
  }

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 496, 496);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ArenaScene3D {
  constructor(webglCanvas, opts = {}) {
    this.canvas = webglCanvas;
    this.theme = opts.theme;
    this.fightersData = opts.fighters || [];
    this.refereeData = opts.referee || null;

    this.renderer = new THREE.WebGLRenderer({
      canvas: webglCanvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(ARENA_WIDTH, ARENA_HEIGHT, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.theme?.skyTop || '#1a1228', 0.025);

    this.camera = new THREE.PerspectiveCamera(37, ARENA_WIDTH / ARENA_HEIGHT, 0.1, 80);
    this.camera.position.set(0, 1.85, 8.2);
    this.camera.lookAt(0, 1.15, -0.4);

    const hemi = new THREE.HemisphereLight('#fff5e4', '#2b1e3d', 1.18);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight('#fff2d6', 2.25);
    this.keyLight.position.set(4.5, 8.5, 6.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 25;
    this.keyLight.shadow.camera.left = -7.5;
    this.keyLight.shadow.camera.right = 7.5;
    this.keyLight.shadow.camera.top = 5;
    this.keyLight.shadow.camera.bottom = -2;
    this.keyLight.shadow.bias = -0.0008;
    this.scene.add(this.keyLight);

    const rimLeft = new THREE.DirectionalLight('#00f5d4', 1.05);
    rimLeft.position.set(-6, 3.5, -4);
    this.scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(this.theme?.glowColor || '#ffb703', 1.15);
    rimRight.position.set(6, 3.5, -4);
    this.scene.add(rimRight);

    this.superLight = new THREE.PointLight('#ffb703', 0, 12);
    this.superLight.position.set(0, 2.2, 2.0);
    this.scene.add(this.superLight);

    this.hazardMesh = null;
    this.hazardRing = null;
    this.buildStage3D();

    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.width = 1024;
    this.bgCanvas.height = 576;
    this.bgCtx = this.bgCanvas.getContext('2d');
    this.bgCtx.scale(1024 / ARENA_WIDTH, 576 / ARENA_HEIGHT);

    this.bgTexture = new THREE.CanvasTexture(this.bgCanvas);
    this.bgTexture.colorSpace = THREE.SRGBColorSpace;
    const bgMat = new THREE.MeshBasicMaterial({ map: this.bgTexture });
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.5), bgMat);
    this.backdropMesh.position.set(0, 4.55, -6.2);
    this.scene.add(this.backdropMesh);
    this.bgFrameCounter = 0;

    this.fighterRigs = this.fightersData.map((fd) => {
      const rig = createAvatar3DRig(fd);
      this.scene.add(rig.root);
      return rig;
    });

    this.refereeRig = null;
    if (this.refereeData && this.refereeData.enabled !== false) {
      this.refereeRig = createAvatar3DRig(this.refereeData);
      this.refereeRig.root.position.set(0, 0.08, -1.65);
      this.scene.add(this.refereeRig.root);
    }

    this.vfxGroup = new THREE.Group();
    this.scene.add(this.vfxGroup);
  }

  buildStage3D() {
    const floorTex = createTiledFloorTexture(
      this.theme?.floorColor || '#5c524f',
      this.theme?.glowColor || '#ffb703'
    );
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.65,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 7.2), floorMat);
    floor.position.set(0, -0.2, -0.4);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const lineMat = new THREE.MeshBasicMaterial({
      color: this.theme?.glowColor || '#ffb703',
      transparent: true,
      opacity: 0.42,
    });
    const fightLine = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 0.05), lineMat);
    fightLine.rotation.x = -Math.PI / 2;
    fightLine.position.set(0, 0.005, 0.55);
    this.scene.add(fightLine);

    const verandaMat = new THREE.MeshStandardMaterial({
      color: this.theme?.pillarColor || '#e8d7b6',
      roughness: 0.75,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: this.theme?.trimColor || '#b9312a',
      roughness: 0.6,
    });

    const verandaStep = new THREE.Mesh(new THREE.BoxGeometry(20, 0.16, 2.2), verandaMat);
    verandaStep.position.set(0, 0.04, -2.25);
    verandaStep.receiveShadow = true;
    this.scene.add(verandaStep);

    const curbTrim = new THREE.Mesh(new THREE.BoxGeometry(20, 0.17, 0.12), trimMat);
    curbTrim.position.set(0, 0.045, -1.16);
    this.scene.add(curbTrim);

    // 3D Interactive Arena Hazard Prop (School Bell Post OR 440V Sparking Junction Panel!)
    const hazardGroup = new THREE.Group();
    hazardGroup.position.set(0, 0.12, -0.92);
    const isSchoolBell = this.theme?.hazardType === 'school_bell' || this.theme?.blockPreset === 'indian-school';

    if (isSchoolBell) {
      const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });
      const brassMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.25, metalness: 0.85 });
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.45, 10), woodMat);
      pL.position.set(-0.28, 0.72, 0);
      const pR = pL.clone();
      pR.position.x = 0.28;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), woodMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.42, 0);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 16), brassMat);
      bell.position.set(0, 1.18, 0);
      hazardGroup.add(pL, pR, bar, bell);
      this.hazardPivot = bell;
    } else {
      const boxMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.6 });
      const warnMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.5 });
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10), boxMat);
      post.position.y = 0.45;
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.22), boxMat);
      box.position.y = 1.05;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.23), warnMat);
      sign.position.y = 1.08;
      hazardGroup.add(post, box, sign);
      this.hazardPivot = box;
    }

    this.hazardRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.025, 8, 28),
      new THREE.MeshBasicMaterial({
        color: isSchoolBell ? '#fbbf24' : '#00f5d4',
        transparent: true,
        opacity: 0.0,
      })
    );
    this.hazardRing.rotation.x = Math.PI / 2;
    this.hazardRing.position.set(0, 0.02, 0.92);
    hazardGroup.add(this.hazardRing);

    this.scene.add(hazardGroup);
    this.hazardMesh = hazardGroup;

    // 3D Pillars in background
    for (let i = -3; i <= 3; i += 1) {
      if (i === 0) continue;
      const px = i * 2.45;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 4.6, 0.34), verandaMat);
      pillar.position.set(px, 2.35, -3.25);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      const baseBand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.38), trimMat);
      baseBand.position.set(px, 0.22, -3.25);
      this.scene.add(pillar, baseBand);
    }
  }

  syncVfx3D(projectiles, particles, time) {
    while (this.vfxGroup.children.length > 0) {
      const child = this.vfxGroup.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      this.vfxGroup.remove(child);
    }

    projectiles.forEach((p) => {
      const wx = pxToWorldX(p.x);
      const wy = Math.max(0.2, pxToWorldY(p.y));
      const c1 = new THREE.Color(p.primaryColor || '#00f5d4');
      const c2 = new THREE.Color(p.secondaryColor || '#ffd166');

      if (p.kind === 'electric_arc') {
        // Jagged 3D High-Voltage Lightning Arc Segments!
        const points = [];
        const segs = 7;
        const dir = p.vx >= 0 ? 1 : -1;
        for (let s = 0; s <= segs; s += 1) {
          const frac = s / segs;
          points.push(
            new THREE.Vector3(
              wx - dir * 0.45 + dir * frac * 1.15,
              wy + (s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 0.48),
              0.1 + (Math.random() - 0.5) * 0.32
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(points);
        const boltGeo = new THREE.TubeGeometry(curve, 14, 0.048, 6, false);
        const boltMat = new THREE.MeshBasicMaterial({ color: c1 });
        this.vfxGroup.add(new THREE.Mesh(boltGeo, boltMat));

        const coreOrb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.22, 0),
          new THREE.MeshBasicMaterial({ color: c2, wireframe: true })
        );
        coreOrb.position.set(wx, wy, 0.1);
        coreOrb.rotation.set(time * 16, time * 19, 0);
        this.vfxGroup.add(coreOrb);
      } else if (p.kind === 'overload_dome') {
        const r = ((p.radius || 95) / PIXELS_PER_METER) * 1.15;
        const dome = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r, 1),
          new THREE.MeshBasicMaterial({ color: c1, wireframe: true })
        );
        dome.position.set(wx, wy, 0.1);
        dome.rotation.set(time * 8, time * 11, 0);

        const inner = new THREE.Mesh(
          new THREE.SphereGeometry(r * 0.55, 14, 12),
          new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.62 })
        );
        inner.position.copy(dome.position);
        this.vfxGroup.add(dome, inner);
      } else if (p.kind === 'spark_shower') {
        for (let s = 0; s < 9; s += 1) {
          const ang = time * 14 + (s / 9) * Math.PI * 2;
          const sp = new THREE.Mesh(
            new THREE.TetrahedronGeometry(0.095, 0),
            new THREE.MeshBasicMaterial({ color: s % 2 === 0 ? c1 : c2 })
          );
          sp.position.set(wx + Math.cos(ang) * 0.34, wy + Math.sin(ang * 1.3) * 0.28, Math.sin(ang) * 0.22);
          sp.rotation.set(ang, ang * 2, 0);
          this.vfxGroup.add(sp);
        }
      } else if (p.kind === 'beam') {
        const dir = p.vx >= 0 ? 1 : -1;
        const len = (p.beamLength || 480) / PIXELS_PER_METER;
        const rad = ((p.height || 50) / PIXELS_PER_METER) * 0.42;

        const outerGeo = new THREE.CylinderGeometry(rad, rad, len, 16);
        outerGeo.rotateZ(Math.PI / 2);
        const outerMat = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.72 });
        const outer = new THREE.Mesh(outerGeo, outerMat);
        outer.position.set(wx + (dir * len) / 2, wy, 0.05);

        const coreGeo = new THREE.CylinderGeometry(rad * 0.45, rad * 0.45, len, 12);
        coreGeo.rotateZ(Math.PI / 2);
        const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
        core.position.copy(outer.position);
        this.vfxGroup.add(outer, core);
      } else if (p.kind === 'shockwave') {
        const r = ((p.radius || 95) / PIXELS_PER_METER) * 1.15;
        const alpha = Math.max(0.1, p.life / p.maxLife);
        const ringGeo = new THREE.TorusGeometry(r, 0.09, 10, 28);
        ringGeo.rotateX(Math.PI / 2);
        const ring = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: alpha })
        );
        ring.position.set(wx, 0.12, 0);
        this.vfxGroup.add(ring);
      } else if (p.kind === 'tornado') {
        for (let k = 0; k < 5; k += 1) {
          const r = 0.24 + k * 0.13;
          const ringGeo = new THREE.TorusGeometry(r, 0.045, 8, 20);
          ringGeo.rotateX(Math.PI / 2);
          const ring = new THREE.Mesh(
            ringGeo,
            new THREE.MeshBasicMaterial({ color: k % 2 === 0 ? c1 : c2 })
          );
          ring.position.set(wx + Math.sin(time * 18 + k) * 0.08, 0.25 + k * 0.34, 0);
          this.vfxGroup.add(ring);
        }
      } else {
        const r = ((p.radius || 30) / PIXELS_PER_METER) * 1.05;
        const orb = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r, 2),
          new THREE.MeshBasicMaterial({ color: c1 })
        );
        orb.position.set(wx, wy, 0.08);
        orb.rotation.set(time * 10, time * 14, 0);

        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.38, 14, 12),
          new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.42 })
        );
        halo.position.copy(orb.position);
        this.vfxGroup.add(orb, halo);
      }
    });

    particles.slice(0, 48).forEach((pt) => {
      const alpha = Math.max(0.05, pt.life / pt.maxLife);
      const spark = new THREE.Mesh(
        new THREE.OctahedronGeometry((pt.size / PIXELS_PER_METER) * 1.15, 0),
        new THREE.MeshBasicMaterial({ color: pt.color || '#ffb703', transparent: true, opacity: alpha })
      );
      spark.position.set(pxToWorldX(pt.x), Math.max(0.05, pxToWorldY(pt.y)), 0.25);
      this.vfxGroup.add(spark);
    });
  }

  renderFrame(state) {
    const {
      time,
      camX = 0,
      shake = 0,
      superFlash = 0,
      koZoom = 0,
      hazard = null,
      fighters = [],
      referee = null,
      projectiles = [],
      particles = [],
      dt = 0.016,
    } = state;

    if (this.bgFrameCounter % 2 === 0) {
      renderArenaBackground(this.bgCtx, this.theme, time, camX * 0.6);
      this.bgTexture.needsUpdate = true;
    }
    this.bgFrameCounter += 1;

    // Interactive Arena Hazard Ring & Swing Animation
    if (this.hazardRing && hazard) {
      this.hazardRing.material.opacity = hazard.ready ? 0.55 + Math.sin(time * 10) * 0.25 : 0.0;
      if (this.hazardPivot && hazard.triggeredTimer > 0) {
        this.hazardPivot.rotation.z = Math.sin(time * 32) * 0.35;
      } else if (this.hazardPivot) {
        this.hazardPivot.rotation.z *= 0.85;
      }
    }

    fighters.forEach((f, idx) => {
      const rig = this.fighterRigs[idx];
      if (!rig) return;
      const wx = pxToWorldX(f.x);
      const wy = pxToWorldY(f.y);
      rig.root.position.set(wx, wy, idx === 0 ? 0.06 : -0.06);

      const targetYaw = f.state === 'taunt' ? 0 : f.facing >= 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      rig.root.rotation.y += (targetYaw - rig.root.rotation.y) * 0.32;

      animateAvatar3DRig(rig, f.state, time, {
        slot: idx,
        meter: f.meter,
        dt,
      });
    });

    if (this.refereeRig && referee) {
      const rwx = pxToWorldX(referee.x);
      this.refereeRig.root.position.set(rwx, 0.12, -1.62);
      this.refereeRig.root.rotation.y += ((referee.yaw || 0) - this.refereeRig.root.rotation.y) * 0.2;
      animateAvatar3DRig(this.refereeRig, referee.state || 'ref_idle', time, {
        lookYaw: referee.lookYaw || 0,
        winnerDir: referee.winnerDir || -1,
        dt,
      });
    }

    this.syncVfx3D(projectiles, particles, time);

    // Dynamic FightKaro-style 3D Camera Framing + Super & Slow-Mo K.O. Close-Up Zoom!
    if (fighters.length >= 2) {
      const x1 = pxToWorldX(fighters[0].x);
      const x2 = pxToWorldX(fighters[1].x);
      const midX = (x1 + x2) * 0.5;
      const span = Math.abs(x2 - x1);

      let targetCamZ = THREE.MathUtils.clamp(6.5 + span * 0.42, 6.6, 9.5);
      let targetCamY = 1.75;
      let targetLookY = 1.15;

      if (koZoom > 0) {
        // Dramatic Slow-Motion K.O. Cinema Zoom!
        targetCamZ = 5.15;
        targetCamY = 1.32;
        targetLookY = 0.92;
      } else if (superFlash > 0) {
        targetCamZ -= 1.35;
        targetCamY = 1.55;
        this.superLight.intensity = superFlash * 9;
      } else {
        this.superLight.intensity = 0;
      }

      this.camera.position.x += (midX * 0.75 - this.camera.position.x) * 0.15;
      this.camera.position.y += (targetCamY - this.camera.position.y) * 0.15;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.15;

      if (shake > 0.4) {
        this.camera.position.x += (Math.random() - 0.5) * (shake / 130);
        this.camera.position.y += (Math.random() - 0.5) * (shake / 130);
      }

      this.camera.lookAt(midX * 0.68, targetLookY, -0.35);
      this.backdropMesh.position.x = this.camera.position.x * 0.35;
    }

    this.renderer.render(this.scene, this.camera);
  }

  projectToOverlay(px, py) {
    const vec = new THREE.Vector3(pxToWorldX(px), pxToWorldY(py), 0.2);
    vec.project(this.camera);
    return {
      x: (vec.x * 0.5 + 0.5) * ARENA_WIDTH,
      y: (-vec.y * 0.5 + 0.5) * ARENA_HEIGHT,
    };
  }

  dispose() {
    this.bgTexture?.dispose();
    this.renderer?.dispose();
  }
}
