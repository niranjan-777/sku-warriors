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

  // Subtle stone noise/tiles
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

    // Lighting Setup (Stylized Semi-Realistic 3-Point Arcade Lighting)
    const hemi = new THREE.HemisphereLight('#fff5e4', '#2b1e3d', 1.15);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight('#fff2d6', 2.2);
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

    // Cool cyan rim light from back-left + warm gold rim from back-right
    const rimLeft = new THREE.DirectionalLight('#00f5d4', 1.05);
    rimLeft.position.set(-6, 3.5, -4);
    this.scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(this.theme?.glowColor || '#ffb703', 1.15);
    rimRight.position.set(6, 3.5, -4);
    this.scene.add(rimRight);

    this.superLight = new THREE.PointLight('#ffb703', 0, 12);
    this.superLight.position.set(0, 2.2, 2.0);
    this.scene.add(this.superLight);

    // 3D Stage Floor, Corridor Step & Pillars
    this.buildStage3D();

    // Animated SKUCET / Uploaded Photo Backdrop Texture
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

    // Build 3D Fighter Rigs
    this.fighterRigs = this.fightersData.map((fd) => {
      const rig = createAvatar3DRig(fd);
      this.scene.add(rig.root);
      return rig;
    });

    // Build 3D Referee Rig (standing behind the fighting lane!)
    this.refereeRig = null;
    if (this.refereeData && this.refereeData.enabled !== false) {
      this.refereeRig = createAvatar3DRig(this.refereeData);
      this.refereeRig.root.position.set(0, 0.08, -1.65);
      this.scene.add(this.refereeRig.root);
    }

    // Dynamic 3D VFX pool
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
      roughness: 0.62,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 7.2), floorMat);
    floor.position.set(0, -0.2, -0.4);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Glowing arena fighting lane line
    const lineMat = new THREE.MeshBasicMaterial({
      color: this.theme?.glowColor || '#ffb703',
      transparent: true,
      opacity: 0.45,
    });
    const fightLine = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 0.05), lineMat);
    fightLine.rotation.x = -Math.PI / 2;
    fightLine.position.set(0, 0.005, 0.55);
    this.scene.add(fightLine);

    // Raised SKUCET outer-corridor veranda platform behind the fighters (Referee walkway!)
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

    // 3D SKUCET Concrete Corridor Pillars framing the veranda in 3D space
    for (let i = -3; i <= 3; i += 1) {
      if (i === 0) continue; // Keep center clear for signboard visibility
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
    // Clear previous frame's transient VFX meshes cleanly
    while (this.vfxGroup.children.length > 0) {
      const child = this.vfxGroup.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      this.vfxGroup.remove(child);
    }

    // 3D Projectiles, Beams, Shockwaves, Cyclones
    projectiles.forEach((p) => {
      const wx = pxToWorldX(p.x);
      const wy = Math.max(0.2, pxToWorldY(p.y));
      const c1 = new THREE.Color(p.primaryColor || '#ff5e1a');
      const c2 = new THREE.Color(p.secondaryColor || '#ffd166');

      if (p.kind === 'beam') {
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
        const coreMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.copy(outer.position);

        this.vfxGroup.add(outer, core);
      } else if (p.kind === 'shockwave') {
        const r = ((p.radius || 95) / PIXELS_PER_METER) * 1.15;
        const alpha = Math.max(0.1, p.life / p.maxLife);
        const ringGeo = new THREE.TorusGeometry(r, 0.09, 10, 28);
        ringGeo.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: alpha });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(wx, 0.12, 0);
        this.vfxGroup.add(ring);
      } else if (p.kind === 'tornado') {
        for (let k = 0; k < 5; k += 1) {
          const r = 0.24 + k * 0.13;
          const ringGeo = new THREE.TorusGeometry(r, 0.045, 8, 20);
          ringGeo.rotateX(Math.PI / 2);
          const ringMat = new THREE.MeshBasicMaterial({ color: k % 2 === 0 ? c1 : c2 });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.position.set(wx + Math.sin(time * 18 + k) * 0.08, 0.25 + k * 0.34, 0);
          this.vfxGroup.add(ring);
        }
      } else {
        // 3D Energy Orb / Fireball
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

    // 3D Hit Sparks
    particles.slice(0, 45).forEach((pt) => {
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
      fighters = [],
      referee = null,
      projectiles = [],
      particles = [],
      dt = 0.016,
    } = state;

    // Refresh animated SKUCET / Photo backdrop canvas every 2nd frame (~30 FPS) for ultra-smooth 60 FPS 3D combat
    if (this.bgFrameCounter % 2 === 0) {
      renderArenaBackground(this.bgCtx, this.theme, time, camX * 0.6);
      this.bgTexture.needsUpdate = true;
    }
    this.bgFrameCounter += 1;

    // Update 3D Fighters
    fighters.forEach((f, idx) => {
      const rig = this.fighterRigs[idx];
      if (!rig) return;
      const wx = pxToWorldX(f.x);
      const wy = pxToWorldY(f.y);
      rig.root.position.set(wx, wy, idx === 0 ? 0.06 : -0.06);

      // 3/4 Fighting Stance rotation so 3D sculpted face, chest & outfit shine!
      const targetYaw = f.facing >= 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      rig.root.rotation.y += (targetYaw - rig.root.rotation.y) * 0.32;

      animateAvatar3DRig(rig, f.state, time, {
        slot: idx,
        meter: f.meter,
        dt,
      });
    });

    // Update 3D Referee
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

    // Update 3D Projectiles & Sparks
    this.syncVfx3D(projectiles, particles, time);

    // Dynamic FightKaro-style 3D Camera Framing + Super Zoom
    if (fighters.length >= 2) {
      const x1 = pxToWorldX(fighters[0].x);
      const x2 = pxToWorldX(fighters[1].x);
      const midX = (x1 + x2) * 0.5;
      const span = Math.abs(x2 - x1);

      let targetCamZ = THREE.MathUtils.clamp(6.5 + span * 0.42, 6.6, 9.5);
      let targetCamY = 1.75;
      let targetLookY = 1.15;

      if (superFlash > 0) {
        targetCamZ -= 1.35;
        targetCamY = 1.55;
        this.superLight.intensity = superFlash * 9;
      } else {
        this.superLight.intensity = 0;
      }

      this.camera.position.x += (midX * 0.72 - this.camera.position.x) * 0.14;
      this.camera.position.y += (targetCamY - this.camera.position.y) * 0.14;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.14;

      if (shake > 0.4) {
        this.camera.position.x += (Math.random() - 0.5) * (shake / 130);
        this.camera.position.y += (Math.random() - 0.5) * (shake / 130);
      }

      this.camera.lookAt(midX * 0.65, targetLookY, -0.35);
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
