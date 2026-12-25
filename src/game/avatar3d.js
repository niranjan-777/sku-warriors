import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();
const stripeTextureCache = new Map();
const caricatureTexCache = new Map();

function getCaricatureTexture(dataUrl) {
  if (!dataUrl) return null;
  if (caricatureTexCache.has(dataUrl)) return caricatureTexCache.get(dataUrl);
  const tex = textureLoader.load(dataUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  caricatureTexCache.set(dataUrl, tex);
  return tex;
}

function getRefereeStripeTexture(c1 = '#f8fafc', c2 = '#111827') {
  const key = `${c1}_${c2}`;
  if (stripeTextureCache.has(key)) return stripeTextureCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const stripes = 12;
  const sw = canvas.width / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fillRect(i * sw, 0, sw + 1, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  stripeTextureCache.set(key, tex);
  return tex;
}

function getBuildMultipliers(build = 'athletic', gender = 'male') {
  const isFemale = gender === 'female';
  const base = (() => {
    switch (build) {
      case 'muscular':
        return { chestW: 1.18, chestD: 1.16, waistW: 0.9, limbW: 1.18, shoulderX: 0.255 };
      case 'heavy':
        return { chestW: 1.28, chestD: 1.28, waistW: 1.2, limbW: 1.22, shoulderX: 0.27 };
      case 'lean':
        return { chestW: 0.9, chestD: 0.9, waistW: 0.78, limbW: 0.86, shoulderX: 0.2 };
      case 'athletic':
      default:
        return { chestW: 1.02, chestD: 1.02, waistW: 0.88, limbW: 1.0, shoulderX: 0.228 };
    }
  })();

  if (isFemale) {
    return {
      chestW: base.chestW * 0.88,
      chestD: base.chestD * 0.96,
      waistW: base.waistW * 0.84,
      limbW: base.limbW * 0.86,
      shoulderX: base.shoulderX * 0.86,
    };
  }
  return base;
}

function getFaceDimensions(faceShape = 'chiseled', gender = 'male') {
  const fScale = gender === 'female' ? 0.94 : 1.0;
  switch (faceShape) {
    case 'broad':
      return { headW: 1.08, headH: 0.98, jawW: 1.08 * fScale, jawH: 0.95 };
    case 'angular':
      return { headW: 0.95, headH: 1.04, jawW: 0.86 * fScale, jawH: 1.02 };
    case 'round':
      return { headW: 1.03, headH: 0.98, jawW: 0.96 * fScale, jawH: 0.88 };
    case 'chiseled':
    default:
      return { headW: 1.0, headH: 1.02, jawW: 0.92 * fScale, jawH: 0.96 };
  }
}

function enableShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function buildJasmineGajra(yPos = 0.06, zPos = -0.145, radius = 0.052) {
  const gajra = new THREE.Group();
  const flowerMat = new THREE.MeshStandardMaterial({ color: '#fffdf5', roughness: 0.4 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: '#fb923c', roughness: 0.5 });
  for (let i = 0; i < 9; i += 1) {
    const ang = -Math.PI * 0.78 + (i / 8) * Math.PI * 0.78;
    const bud = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      i % 3 === 1 ? orangeMat : flowerMat
    );
    bud.position.set(Math.cos(ang) * radius, yPos + Math.sin(ang) * 0.018, zPos - Math.sin(ang) * 0.02);
    gajra.add(bud);
  }
  return gajra;
}

function build3DHair(hairStyle, hairMat, accentMat, ribbonMat) {
  const group = new THREE.Group();
  if (!hairStyle || hairStyle === 'bald' || hairStyle === 'none') return group;

  // Base scalp cap
  const capGeo = new THREE.SphereGeometry(0.147, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const cap = new THREE.Mesh(capGeo, hairMat);
  cap.position.set(0, 0.025, -0.012);
  cap.scale.set(1.02, 1.04, 1.06);
  group.add(cap);

  if (hairStyle !== 'buzz') {
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.09), hairMat);
    back.position.set(0, -0.01, -0.105);
    group.add(back);
  }

  if (hairStyle === 'twin_braids_ribbons') {
    // Raw Indian school center-parted oiled hair + twin 3D braids + ribbon bows!
    [-1, 1].forEach((side) => {
      const sideSweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.09, 6, 10), hairMat);
      sideSweep.rotation.z = side * 0.55;
      sideSweep.position.set(side * 0.085, 0.095, 0.04);
      group.add(sideSweep);

      // Segmented 3D braid draping down over shoulder
      for (let seg = 0; seg < 6; seg += 1) {
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028 - seg * 0.0022, 8, 8), hairMat);
        knot.position.set(side * (0.128 + seg * 0.006), -0.045 - seg * 0.048, -0.03 + seg * 0.022);
        group.add(knot);
      }

      // Classic Indian School Ribbon Bow at the end of each braid!
      const bowY = -0.33;
      const bowZ = 0.085;
      const bowX = side * 0.162;
      const loopL = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 6), ribbonMat);
      loopL.rotation.z = Math.PI / 2;
      loopL.position.set(bowX - 0.02, bowY, bowZ);
      const loopR = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 6), ribbonMat);
      loopR.rotation.z = -Math.PI / 2;
      loopR.position.set(bowX + 0.02, bowY, bowZ);
      group.add(loopL, loopR);
    });
  } else if (hairStyle === 'long_plait_gajra') {
    // Sleek South Indian parted crown + long single back jada (plait) + Jasmine Mallepuvvu Gajra!
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.149, 16, 12), hairMat);
    crown.position.set(0, 0.035, -0.02);
    crown.scale.set(1.02, 0.96, 1.05);
    group.add(crown);

    group.add(buildJasmineGajra(0.03, -0.148, 0.085));

    for (let seg = 0; seg < 8; seg += 1) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.033 - seg * 0.0022, 9, 9), hairMat);
      b.position.set(0, -0.04 - seg * 0.052, -0.155 - seg * 0.008);
      group.add(b);
    }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 8), ribbonMat);
    tassel.rotation.x = Math.PI;
    tassel.position.set(0, -0.47, -0.21);
    group.add(tassel);
  } else if (hairStyle === 'saree_bun_gajra') {
    // Traditional Indian low chignon bun + full Mallepuvvu Jasmine Gajra ring!
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), hairMat);
    bun.position.set(0, -0.015, -0.165);
    group.add(bun);

    const gajraRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.066, 0.018, 8, 18),
      new THREE.MeshStandardMaterial({ color: '#fffdf2', roughness: 0.45 })
    );
    gajraRing.position.set(0, -0.015, -0.152);
    group.add(gajraRing);
  } else if (hairStyle === 'spiky') {
    const spikeConfigs = [
      { pos: [0, 0.16, 0.05], rot: [0.35, 0, 0], s: [0.052, 0.13] },
      { pos: [-0.065, 0.145, 0.03], rot: [0.25, 0, 0.35], s: [0.048, 0.12] },
      { pos: [0.065, 0.145, 0.03], rot: [0.25, 0, -0.35], s: [0.048, 0.12] },
      { pos: [0, 0.165, -0.03], rot: [-0.2, 0, 0], s: [0.058, 0.13] },
      { pos: [-0.09, 0.11, -0.02], rot: [-0.15, 0, 0.62], s: [0.045, 0.11] },
      { pos: [0.09, 0.11, -0.02], rot: [-0.15, 0, -0.62], s: [0.045, 0.11] },
      { pos: [0, 0.13, -0.1], rot: [-0.65, 0, 0], s: [0.055, 0.12] },
    ];
    spikeConfigs.forEach((sc) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(sc.s[0], sc.s[1], 7), hairMat);
      cone.position.set(...sc.pos);
      cone.rotation.set(...sc.rot);
      group.add(cone);
    });
  } else if (hairStyle === 'fade') {
    const quiff = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.12, 6, 12), hairMat);
    quiff.rotation.z = Math.PI / 2;
    quiff.rotation.x = -0.18;
    quiff.position.set(0, 0.135, 0.035);
    quiff.scale.set(0.9, 1.0, 1.25);
    group.add(quiff);
  } else if (hairStyle === 'side_part') {
    const sweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.14, 6, 12), hairMat);
    sweep.rotation.z = Math.PI / 2 - 0.16;
    sweep.position.set(0.018, 0.132, 0.022);
    sweep.scale.set(0.92, 1.05, 1.2);
    group.add(sweep);
    [-0.132, 0.132].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.09, 5, 8), hairMat);
      side.position.set(sx, 0.03, 0.0);
      group.add(side);
    });
  } else if (hairStyle === 'curly') {
    const offsets = [
      [0, 0.145, 0.055, 0.052],
      [-0.06, 0.14, 0.045, 0.048],
      [0.06, 0.14, 0.045, 0.048],
      [-0.1, 0.11, 0.0, 0.046],
      [0.1, 0.11, 0.0, 0.046],
      [0, 0.155, -0.02, 0.056],
      [-0.055, 0.14, -0.06, 0.05],
      [0.055, 0.14, -0.06, 0.05],
    ];
    offsets.forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 10), hairMat);
      puff.position.set(x, y, z);
      group.add(puff);
    });
  } else if (hairStyle === 'ponytail') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.011, 8, 16), accentMat);
    band.position.set(0, 0.08, -0.145);
    group.add(band);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 10), hairMat);
    tail.position.set(0, -0.02, -0.2);
    tail.rotation.x = 2.55;
    group.add(tail);
  } else if (hairStyle === 'bun') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.01, 8, 16), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.155, -0.05);
    group.add(band);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), hairMat);
    bun.position.set(0, 0.195, -0.055);
    group.add(bun);
  }

  return group;
}

function build3DFacialHair(style, hairColor) {
  const group = new THREE.Group();
  if (!style || style === 'none') return group;

  const beardMat = new THREE.MeshStandardMaterial({
    color: hairColor || '#1b1414',
    roughness: 0.78,
    metalness: 0.04,
  });

  if (style === 'stubble') {
    const stubbleMat = new THREE.MeshStandardMaterial({
      color: hairColor || '#1b1414',
      roughness: 0.9,
      transparent: true,
      opacity: 0.36,
    });
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 12), stubbleMat);
    jaw.position.set(0, -0.062, 0.028);
    jaw.scale.set(0.96, 0.78, 0.98);
    group.add(jaw);
    return group;
  }

  if (style === 'mustache' || style === 'handlebar' || style === 'goatee' || style === 'full_beard') {
    const leftM = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.046, 5, 8), beardMat);
    leftM.rotation.z = Math.PI / 2 + 0.22;
    leftM.position.set(-0.028, -0.034, 0.134);
    const rightM = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.046, 5, 8), beardMat);
    rightM.rotation.z = Math.PI / 2 - 0.22;
    rightM.position.set(0.028, -0.034, 0.134);
    group.add(leftM, rightM);

    if (style === 'handlebar') {
      const tipL = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.045, 7), beardMat);
      tipL.position.set(-0.068, -0.026, 0.124);
      tipL.rotation.z = 0.65;
      const tipR = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.045, 7), beardMat);
      tipR.position.set(0.068, -0.026, 0.124);
      tipR.rotation.z = -0.65;
      group.add(tipL, tipR);
    }
  }

  if (style === 'goatee') {
    const chin = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.075, 9), beardMat);
    chin.rotation.x = Math.PI;
    chin.position.set(0, -0.105, 0.108);
    group.add(chin);
  }

  if (style === 'full_beard') {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.124, 16, 14), beardMat);
    beard.position.set(0, -0.07, 0.032);
    beard.scale.set(1.0, 0.85, 1.02);
    group.add(beard);
    const chinFull = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.045, 6, 10), beardMat);
    chinFull.position.set(0, -0.108, 0.078);
    group.add(chinFull);
  }

  return group;
}

function build3DAccessory(accessory, primaryMat, secondaryMat, goldMat, darkMetalMat) {
  const group = new THREE.Group();
  if (!accessory || accessory === 'none') return group;

  if (accessory === 'shades') {
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#07090e',
      roughness: 0.12,
      metalness: 0.85,
      clearcoat: 1.0,
    });
    const lensGeo = new THREE.BoxGeometry(0.068, 0.044, 0.016);
    const lensL = new THREE.Mesh(lensGeo, lensMat);
    lensL.position.set(-0.046, 0.018, 0.144);
    const lensR = new THREE.Mesh(lensGeo, lensMat);
    lensR.position.set(0.046, 0.018, 0.144);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.012), goldMat);
    bridge.position.set(0, 0.025, 0.146);
    const armGeo = new THREE.BoxGeometry(0.008, 0.008, 0.13);
    const armL = new THREE.Mesh(armGeo, goldMat);
    armL.position.set(-0.084, 0.022, 0.08);
    const armR = armL.clone();
    armR.position.x = 0.084;
    group.add(lensL, lensR, bridge, armL, armR);
  } else if (accessory === 'specs') {
    const rimMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.25, metalness: 0.75 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
    });
    [-0.046, 0.046].forEach((x) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0042, 8, 20), rimMat);
      frame.position.set(x, 0.018, 0.144);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.025, 16), glassMat);
      lens.position.set(x, 0.018, 0.145);
      group.add(frame, lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.008), rimMat);
    bridge.position.set(0, 0.018, 0.144);
    group.add(bridge);
  } else if (accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.149, 0.149, 0.042, 24, 1, true), secondaryMat);
    band.position.set(0, 0.068, -0.005);
    group.add(band);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), secondaryMat);
    knot.position.set(0, 0.065, -0.152);
    const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.008), secondaryMat);
    tail1.position.set(-0.022, 0.0, -0.175);
    tail1.rotation.set(0.35, 0, 0.22);
    const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, 0.008), secondaryMat);
    tail2.position.set(0.024, 0.005, -0.172);
    tail2.rotation.set(0.3, 0, -0.24);
    group.add(knot, tail1, tail2);
  } else if (accessory === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      primaryMat
    );
    dome.position.set(0, 0.048, -0.005);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 20, 1, false, -0.8, 1.6), secondaryMat);
    brim.position.set(0, 0.055, -0.07);
    brim.rotation.y = Math.PI;
    group.add(dome, brim);
  } else if (accessory === 'headphones') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.013, 10, 24, Math.PI), secondaryMat);
    arc.position.set(0, 0.025, 0);
    group.add(arc);
    [-0.152, 0.152].forEach((x) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.036, 16), primaryMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, 0.005, 0);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.014, 16), darkMetalMat);
      pad.rotation.z = Math.PI / 2;
      pad.position.set(x * 0.9, 0.005, 0);
      group.add(cup, pad);
    });
  } else if (accessory === 'crown') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.055, 16), goldMat);
    base.position.set(0, 0.175, 0);
    group.add(base);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.065, 5), goldMat);
      spike.position.set(Math.cos(a) * 0.1, 0.225, Math.sin(a) * 0.1);
      group.add(spike);
    }
  }

  return group;
}

function build3DProp(prop, secondaryMat, goldMat, darkMetalMat) {
  const group = new THREE.Group();
  if (!prop || prop === 'none') return group;

  const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.24, metalness: 0.88 });
  const redRubberMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.65 });
  const yellowGripMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.55 });
  const electricGlowMat = new THREE.MeshBasicMaterial({ color: '#00f5d4' });

  if (prop === 'screwdriver') {
    // 3D 440V Electrical Line Tester / Screwdriver!
    const handleMat = new THREE.MeshPhysicalMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.35,
      roughness: 0.15,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1.0,
    });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.021, 0.17, 12), handleMat);
    handle.position.set(0, 0.07, 0);
    // Neon bulb glowing inside tester handle
    const neonBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8),
      new THREE.MeshBasicMaterial({ color: '#ff3b00' })
    );
    neonBulb.position.set(0, 0.08, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.018, 12), steelMat);
    cap.position.set(0, -0.02, 0);
    // Red insulated sleeve + exposed flathead tip
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 10), redRubberMat);
    sleeve.position.set(0, 0.24, 0);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.005), steelMat);
    tip.position.set(0, 0.35, 0);
    const sparkOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), electricGlowMat);
    sparkOrb.position.set(0, 0.385, 0);
    group.add(handle, neonBulb, cap, sleeve, tip, sparkOrb);
  } else if (prop === 'pliers') {
    // 3D Heavy Insulated Combination Pliers ("Piller")!
    [-0.028, 0.028].forEach((gx, idx) => {
      const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.15, 6, 10), idx === 0 ? redRubberMat : redRubberMat);
      grip.position.set(gx, 0.07, 0);
      grip.rotation.z = idx === 0 ? -0.1 : 0.1;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, 0.032), yellowGripMat);
      guard.position.set(gx * 0.85, 0.155, 0);
      group.add(grip, guard);
    });
    // Pivot joint
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.026, 14), steelMat);
    pivot.rotation.x = Math.PI / 2;
    pivot.position.set(0, 0.19, 0);
    // Twin serrated jaws
    [-0.014, 0.014].forEach((jx, idx) => {
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.022), steelMat);
      jaw.position.set(jx, 0.255, 0);
      jaw.rotation.z = idx === 0 ? -0.06 : 0.06;
      group.add(jaw);
    });
    // Sparking copper wire clamped in jaws!
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.9, roughness: 0.2 })
    );
    wire.rotation.z = Math.PI / 2;
    wire.position.set(0, 0.295, 0);
    const arc = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), electricGlowMat);
    arc.position.set(0.06, 0.295, 0);
    group.add(pivot, wire, arc);
  } else if (prop === 'multimeter') {
    // 3D Digital Multimeter + Twin Red/Black High-Voltage Probes!
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.048), yellowGripMat);
    body.position.set(0, 0.11, 0.02);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.105, 0.058),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    screen.position.set(0, 0.165, 0.046);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 14), darkMetalMat);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 0.09, 0.046);
    // Probes extending out
    const redProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.005, 0.2, 8), redRubberMat);
    redProbe.position.set(0.035, 0.29, 0.02);
    const blkProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.005, 0.2, 8), darkMetalMat);
    blkProbe.position.set(-0.035, 0.29, 0.02);
    const tipSpark = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), electricGlowMat);
    tipSpark.position.set(0, 0.4, 0.02);
    group.add(body, screen, dial, redProbe, blkProbe, tipSpark);
  } else if (prop === 'soldering_iron') {
    // 3D 450°C Soldering Iron with glowing molten tip!
    const blueGrip = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.55 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.17, 12), blueGrip);
    grip.position.set(0, 0.07, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 10), steelMat);
    barrel.position.set(0, 0.23, 0);
    const hotTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.011, 0.065, 10),
      new THREE.MeshBasicMaterial({ color: '#ff5400' })
    );
    hotTip.position.set(0, 0.34, 0);
    group.add(grip, barrel, hotTip);
  } else if (prop === 'copper_coil') {
    // 3D High-Tension Wound Copper Wire Coil + Electric Nodes!
    const copperMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.22, metalness: 0.92 });
    for (let i = 0; i < 4; i += 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 22), copperMat);
      ring.position.set(0, 0.13, (i - 1.5) * 0.018);
      group.add(ring);
    }
    const spark1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), electricGlowMat);
    spark1.position.set(0, 0.25, 0);
    group.add(spark1);
  } else if (prop === 'cricket') {
    const woodMat = new THREE.MeshStandardMaterial({ color: '#deb887', roughness: 0.65 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 10), darkMetalMat);
    handle.position.set(0, 0.08, 0);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.48, 0.032), woodMat);
    blade.position.set(0, 0.4, 0);
    group.add(handle, blade);
  } else if (prop === 'laptop') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.7 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.17), bodyMat);
    base.position.set(0, 0.04, 0.06);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.014), bodyMat);
    lid.position.set(0, 0.125, -0.02);
    lid.rotation.x = -0.2;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.14), electricGlowMat);
    scr.position.set(0, 0.125, -0.011);
    scr.rotation.x = -0.2;
    group.add(base, lid, scr);
  } else if (prop === 'chappal') {
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.13, 6, 12), redRubberMat);
    sole.scale.set(1.0, 1.0, 0.28);
    sole.position.set(0, 0.14, 0);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 6, 14, Math.PI), goldMat);
    strap.position.set(0, 0.15, 0.012);
    group.add(sole, strap);
  } else if (prop === 'wrench') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.44, 10), steelMat);
    shaft.position.set(0, 0.2, 0);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.022, 8, 16, Math.PI * 1.45), steelMat);
    head.position.set(0, 0.44, 0);
    head.rotation.z = 0.4;
    group.add(shaft, head);
  } else if (prop === 'book') {
    const coverMat = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.7 });
    const pageMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.85 });
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.05), coverMat);
    cover.position.set(0, 0.12, 0.03);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.245, 0.042), pageMat);
    pages.position.set(0.006, 0.12, 0.03);
    group.add(cover, pages);
  } else if (prop === 'mic') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.18, 10), darkMetalMat);
    handle.position.set(0, 0.08, 0);
    const grille = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 14), goldMat);
    grille.position.set(0, 0.185, 0);
    group.add(handle, grille);
  } else if (prop === 'whistle') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 14), goldMat);
    body.rotation.z = Math.PI / 2;
    body.position.set(0, 0.05, 0.02);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.04), goldMat);
    mouth.position.set(0, 0.05, 0.048);
    group.add(body, mouth);
  } else if (prop === 'red_card') {
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.008), redRubberMat);
    card.position.set(0, 0.12, 0.01);
    group.add(card);
  }

  return group;
}

/**
 * Builds a FightKaro-style stylized 3D humanoid articulated rig for Male & Female
 * Fighters and Referee — supporting Indian cultural/school outfits, electrical tools,
 * and Smart Photo-to-3D Caricature UV head wraps!
 */
export function createAvatar3DRig(config = {}) {
  const root = new THREE.Group();
  const isFemale = config.gender === 'female';
  const heightScale = Math.max(0.85, Math.min(1.2, Number(config.heightScale) || 1.0));
  const bm = getBuildMultipliers(config.build, config.gender);
  const fm = getFaceDimensions(config.faceShape, config.gender);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: config.skinColor || '#c9885c',
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
    sheen: 0.3,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#ffd6ba'),
  });

  const hasPhotoCaricature = Boolean(config.usePhotoCaricature && config.caricatureTexUrl);
  const caricatureMap = hasPhotoCaricature ? getCaricatureTexture(config.caricatureTexUrl) : null;
  const headWrapMat = caricatureMap
    ? new THREE.MeshPhysicalMaterial({
        map: caricatureMap,
        roughness: 0.48,
        metalness: 0.02,
        clearcoat: 0.08,
      })
    : skinMat;

  const hairMat = new THREE.MeshStandardMaterial({
    color: config.hairColor || '#161214',
    roughness: 0.68,
    metalness: 0.06,
  });

  const isStripedRef = config.outfit === 'referee_stripes';
  const primaryMat = new THREE.MeshStandardMaterial({
    color: isStripedRef ? '#ffffff' : config.primaryColor || '#d9382e',
    map: isStripedRef
      ? getRefereeStripeTexture(config.primaryColor || '#f8fafc', config.secondaryColor || '#111827')
      : null,
    roughness: 0.62,
    metalness: 0.08,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: config.secondaryColor || '#ffb703',
    roughness: 0.48,
    metalness: 0.22,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: config.accentColor || '#fff1d0',
    roughness: 0.58,
    metalness: 0.14,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: config.pantsColor || '#1e293b',
    roughness: 0.76,
    metalness: 0.04,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: config.shoeColor || config.secondaryColor || '#f8fafc',
    roughness: 0.48,
    metalness: 0.15,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#ffb703',
    roughness: 0.22,
    metalness: 0.88,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#18181b',
    roughness: 0.4,
    metalness: 0.6,
  });

  // --- HIPS / PELVIS / SKIRTS / KAMEEZ FLARES ---
  const hips = new THREE.Group();
  hips.position.set(0, 0.95, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152 * bm.waistW, 0.158 * bm.waistW, 0.18, 16),
    pantsMat
  );
  hips.add(pelvisMesh);

  const outfit = config.outfit || 'varsity';

  if (outfit === 'half_saree' || outfit === 'traditional_saree') {
    // Full flared 3D Indian Pattu Langa / Saree Skirt with Golden Zari Border!
    const skirtH = 0.78;
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.158 * bm.waistW, 0.34, skirtH, 24),
      primaryMat
    );
    skirt.position.y = -skirtH * 0.5 + 0.04;
    hips.add(skirt);

    // Golden Zari Bottom Border
    const zariBorder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.322, 0.346, 0.11, 24),
       outfit === 'half_saree' ? secondaryMat : goldMat
    );
    zariBorder.position.y = -skirtH + 0.095;
    hips.add(zariBorder);

    // Front Saree Pleats accent strip
    const pleats = new THREE.Mesh(new THREE.BoxGeometry(0.11, skirtH - 0.06, 0.04), secondaryMat);
    pleats.position.set(0, -skirtH * 0.46, 0.22);
    pleats.rotation.x = -0.22;
    hips.add(pleats);
  } else if (outfit === 'chudidar_dupatta' || outfit === 'school_uniform' || outfit === 'kurta') {
    // Knee-length Kameez / School Uniform / Kurta Tunic Skirt over thighs
    const kameez = new THREE.Mesh(
      new THREE.CylinderGeometry(0.162 * bm.waistW, 0.225, 0.42, 20),
      primaryMat
    );
    kameez.position.y = -0.13;
    hips.add(kameez);

    if (outfit === 'school_uniform') {
      // School Waist Belt over Kameez
      const sBelt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.168 * bm.waistW, 0.168 * bm.waistW, 0.045, 18),
        accentMat
      );
      sBelt.position.y = 0.065;
      hips.add(sBelt);
    }
  } else {
    // Standard Fighter Belt & Buckle
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.162 * bm.waistW, 0.162 * bm.waistW, 0.048, 18),
      outfit === 'martial' ? darkMetalMat : accentMat
    );
    belt.position.y = 0.075;
    hips.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.052, 0.03), goldMat);
    buckle.position.set(0, 0.075, 0.158 * bm.waistW);
    hips.add(buckle);

    if (outfit === 'martial') {
      [-0.035, 0.035].forEach((bx, idx) => {
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.26, 0.014), darkMetalMat);
        tail.position.set(bx, -0.05, 0.172 * bm.waistW);
        tail.rotation.z = idx === 0 ? 0.14 : -0.14;
        hips.add(tail);
      });
    }
  }

  // --- SPINE & CHEST ---
  const chest = new THREE.Group();
  chest.position.set(0, 0.1, 0);
  hips.add(chest);

  const blouseOrTopMat = outfit === 'half_saree' || outfit === 'traditional_saree' ? accentMat : primaryMat;
  const torsoGeo = new THREE.CylinderGeometry(0.2 * bm.chestW, 0.154 * bm.waistW, 0.43, 18);
  torsoGeo.scale(1.0, 1.0, 0.74 * bm.chestD);
  const torsoMesh = new THREE.Mesh(torsoGeo, blouseOrTopMat);
  torsoMesh.position.y = 0.21;
  chest.add(torsoMesh);

  if (!isFemale) {
    const pecMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32 * bm.chestW, 0.16, 0.24 * bm.chestD),
      blouseOrTopMat
    );
    pecMesh.position.set(0, 0.31, 0.02);
    chest.add(pecMesh);
  }

  // Outfit-specific 3D Drapes (Dupatta / Voni / Saree Pallu / School Uniform / Varsity)
  if (outfit === 'school_uniform') {
    // Classic Indian School V-Folded Pinned Dupatta over both shoulders + School ID Card!
    [-1, 1].forEach((side) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.41, 0.035), secondaryMat);
      strip.position.set(side * 0.068, 0.22, 0.132 * bm.chestD);
      strip.rotation.z = side * -0.16;
      chest.add(strip);

      // Trailing back dupatta tails behind shoulders
      const backTail = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.38, 0.02), secondaryMat);
      backTail.position.set(side * 0.115, 0.2, -0.135);
      chest.add(backTail);
    });
    // School ID Card on Lanyard
    const idCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.078, 0.012),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
    );
    idCard.position.set(0, 0.17, 0.155 * bm.chestD);
    chest.add(idCard);
  } else if (outfit === 'chudidar_dupatta') {
    // Flowing diagonal 3D Dupatta across chest + trailing over left shoulder!
    const frontDupatta = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.045), secondaryMat);
    frontDupatta.position.set(-0.02, 0.23, 0.135 * bm.chestD);
    frontDupatta.rotation.z = -0.34;
    const shoulderDrape = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.03), secondaryMat);
    shoulderDrape.position.set(-0.125, 0.16, -0.135);
    shoulderDrape.rotation.x = 0.12;
    chest.add(frontDupatta, shoulderDrape);
  } else if (outfit === 'half_saree' || outfit === 'traditional_saree') {
    // Diagonal pleated Silk Voni / Saree Pallu draped from right waist over left shoulder!
    const palluMat = outfit === 'half_saree' ? secondaryMat : primaryMat;
    const palluFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.47, 0.05), palluMat);
    palluFront.position.set(-0.015, 0.22, 0.132 * bm.chestD);
    palluFront.rotation.z = -0.36;
    const zariTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.055), goldMat);
    zariTrim.position.set(0.055, 0.22, 0.135 * bm.chestD);
    zariTrim.rotation.z = -0.36;
    const palluBack = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.54, 0.03), palluMat);
    palluBack.position.set(-0.115, 0.14, -0.14);
    chest.add(palluFront, zariTrim, palluBack);
  } else if (outfit === 'varsity' || outfit === 'armor' || outfit === 'faculty_safari') {
    const innerStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.41, 0.255 * bm.chestD),
      outfit === 'armor' ? secondaryMat : accentMat
    );
    innerStrip.position.set(0, 0.21, 0.015);
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.024, 8, 18, Math.PI * 1.35),
      secondaryMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = -Math.PI * 0.18;
    collar.position.set(0, 0.43, -0.01);
    chest.add(innerStrip, collar);
  } else if (outfit === 'hoodie') {
    const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), secondaryMat);
    hoodBack.position.set(0, 0.41, -0.11);
    hoodBack.scale.set(1.15, 0.65, 0.9);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22 * bm.chestW, 0.12, 0.04), secondaryMat);
    pocket.position.set(0, 0.11, 0.135 * bm.chestD);
    chest.add(hoodBack, pocket);
  } else if (outfit === 'kurta') {
    const vest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.212 * bm.chestW, 0.168 * bm.waistW, 0.39, 18),
      secondaryMat
    );
    vest.scale.set(1.0, 1.0, 0.76 * bm.chestD);
    vest.position.y = 0.22;
    const mandarinCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.055, 16), secondaryMat);
    mandarinCollar.position.y = 0.44;
    chest.add(vest, mandarinCollar);
  } else if (outfit === 'referee_stripes') {
    const refCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.098, 0.05, 16), darkMetalMat);
    refCollar.position.y = 0.435;
    const lanyard = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.008, 6, 18), goldMat);
    lanyard.position.set(0, 0.33, 0.132 * bm.chestD);
    lanyard.scale.set(0.75, 1.35, 0.4);
    chest.add(refCollar, lanyard);
  }

  // --- NECK & 3D SCULPTED HEAD ---
  const neck = new THREE.Group();
  neck.position.set(0, 0.44, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 14), skinMat);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  // Subtle gold necklace / chain for traditional Indian outfits
  if (isFemale && ['half_saree', 'traditional_saree', 'chudidar_dupatta'].includes(outfit)) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.006, 6, 18), goldMat);
    chain.rotation.x = Math.PI / 2 + 0.25;
    chain.position.set(0, 0.012, 0.012);
    neck.add(chain);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.165, 0);
  neck.add(head);

  // Sculpted 3D Head Sphere (rotated -PI/2 so U=0.5 of caricature UV wrap aligns dead-center on +Z!)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.144, 28, 22), headWrapMat);
  cranium.rotation.y = -Math.PI / 2;
  cranium.scale.set(1.04, fm.headH * (hasPhotoCaricature ? 1.12 : 1.0), fm.headW);
  head.add(cranium);

  if (!hasPhotoCaricature) {
    const jaw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.108 * fm.jawW, 0.072 * fm.jawW, 0.125 * fm.jawH, 16),
      skinMat
    );
    jaw.position.set(0, -0.058, 0.018);
    head.add(jaw);

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.064 * fm.jawW, 14, 12), skinMat);
    chin.position.set(0, -0.102, 0.044);
    chin.scale.set(1.0, 0.72, 0.95);
    head.add(chin);
  }

  // 3D Nose bridge & tip (kept subtle on caricature wrap so real 3D silhouette pops from side angles!)
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(hasPhotoCaricature ? 0.019 : 0.023, 0.064, 8),
    skinMat
  );
  nose.position.set(0, -0.002, 0.146);
  nose.rotation.x = Math.PI * 0.42;
  head.add(nose);

  // 3D Ears + Optional Golden Indian Jhumkas!
  [-0.142 * fm.headW, 0.142 * fm.headW].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), skinMat);
    ear.position.set(ex, -0.005, -0.005);
    ear.scale.set(0.45, 1.05, 0.72);
    head.add(ear);

    if (config.jhumkas) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), goldMat);
      stud.position.set(ex * 1.03, -0.025, 0.005);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.028, 10), goldMat);
      bell.position.set(ex * 1.03, -0.052, 0.005);
      head.add(stud, bell);
    }
  });

  // Traditional Indian Bindi (Bottu) on forehead!
  if (config.bindi) {
    const bindiMat = new THREE.MeshBasicMaterial({ color: '#b91c1c' });
    const bindi = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), bindiMat);
    bindi.position.set(0, 0.048, 0.143);
    head.add(bindi);
  }

  // 3D Eyes & Eyebrows (hidden when photo caricature texture already provides stylized eyes)
  const brows = [];
  if (!hasPhotoCaricature) {
    const scleraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const irisMat = new THREE.MeshStandardMaterial({ color: config.eyeColor || '#241811', roughness: 0.2 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#050508' });

    [-1, 1].forEach((side) => {
      const ex = side * 0.051;
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(ex, 0.018, 0.129);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), scleraMat);
      sclera.scale.set(1.12, 0.85, 0.65);
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), irisMat);
      iris.position.z = 0.015;
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), pupilMat);
      pupil.position.z = 0.016;
      eyeGroup.add(sclera, iris, pupil);
      head.add(eyeGroup);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.052, isFemale ? 0.009 : 0.013, 0.02), hairMat);
      brow.position.set(ex, 0.048, 0.135);
      brow.rotation.z = side * (isFemale ? -0.06 : -0.12);
      head.add(brow);
      brows.push(brow);
    });
  }

  // 3D Mouth
  const mouthMat = new THREE.MeshStandardMaterial({
    color: isFemale ? '#be123c' : '#5c2626',
    roughness: 0.48,
  });
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.036, 4, 8), mouthMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -0.058, 0.134);
  mouth.visible = !hasPhotoCaricature;
  head.add(mouth);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: config.outfit === 'school_uniform' ? '#dc2626' : config.accentColor || '#e11d48',
    roughness: 0.5,
  });
  head.add(build3DHair(config.hairStyle || 'spiky', hairMat, secondaryMat, ribbonMat));
  if (!isFemale) {
    head.add(build3DFacialHair(config.facialHair || 'none', config.hairColor));
  }
  head.add(build3DAccessory(config.accessory || 'none', primaryMat, secondaryMat, goldMat, darkMetalMat));

  // --- ARMS (Left & Right) ---
  const createArm = (isRight) => {
    const dir = isRight ? 1 : -1;
    const shoulder = new THREE.Group();
    shoulder.position.set(dir * bm.shoulderX, 0.37, 0);
    chest.add(shoulder);

    const shortSleeveOutfits = ['street', 'referee_stripes', 'half_saree', 'traditional_saree', 'school_uniform'];
    const sleeveMat = outfit === 'street'
      ? skinMat
      : outfit === 'varsity'
        ? secondaryMat
        : blouseOrTopMat;

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.068 * bm.limbW, 14, 12), sleeveMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055 * bm.limbW, 0.046 * bm.limbW, 0.27, 14),
      sleeveMat
    );
    upperArm.position.y = -0.135;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);

    const foreMat = shortSleeveOutfits.includes(outfit) || outfit === 'martial' || outfit === 'chudidar_dupatta'
      ? skinMat
      : sleeveMat;
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.045 * bm.limbW, 12, 10), foreMat);
    elbow.add(elbowJoint);

    const foreArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046 * bm.limbW, 0.036 * bm.limbW, 0.25, 14),
      foreMat
    );
    foreArm.position.y = -0.125;
    elbow.add(foreArm);

    if (config.bangles || isFemale) {
      // 3D Indian Glass & Gold Bangles on wrists!
      [-0.2, -0.218, -0.236].forEach((by, bIdx) => {
        const bangle = new THREE.Mesh(
          new THREE.TorusGeometry(0.041 * bm.limbW, 0.0055, 6, 16),
          bIdx === 1 ? goldMat : primaryMat
        );
        bangle.rotation.x = Math.PI / 2;
        bangle.position.y = by;
        elbow.add(bangle);
      });
    } else {
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044 * bm.limbW, 0.044 * bm.limbW, 0.045, 14),
        secondaryMat
      );
      cuff.position.y = -0.23;
      elbow.add(cuff);
    }

    const hand = new THREE.Group();
    hand.position.set(0, -0.27, 0);
    elbow.add(hand);

    const fist = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.078, 0.072), skinMat);
    hand.add(fist);

    const propMount = new THREE.Group();
    propMount.rotation.x = Math.PI / 2;
    hand.add(propMount);

    if (isRight && config.prop && config.prop !== 'none') {
      propMount.add(build3DProp(config.prop, secondaryMat, goldMat, darkMetalMat));
    }

    return { shoulder, elbow, hand, propMount };
  };

  const armL = createArm(false);
  const armR = createArm(true);

  // --- LEGS (Left & Right) ---
  const createLeg = (isRight) => {
    const dir = isRight ? 1 : -1;
    const hipJoint = new THREE.Group();
    hipJoint.position.set(dir * 0.1 * bm.waistW, -0.04, 0);
    hips.add(hipJoint);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074 * bm.limbW, 0.058 * bm.limbW, 0.42, 14),
      pantsMat
    );
    thigh.position.y = -0.21;
    hipJoint.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hipJoint.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.057 * bm.limbW, 12, 10), pantsMat);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056 * bm.limbW, 0.043 * bm.limbW, 0.41, 14),
      pantsMat
    );
    shin.position.y = -0.205;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.42, 0);
    knee.add(ankle);

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.07, 0.21), shoeMat);
    shoeUpper.position.set(0, -0.03, 0.042);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.024, 0.22), accentMat);
    sole.position.set(0, -0.066, 0.042);
    ankle.add(shoeUpper, sole);

    return { hipJoint, knee, ankle };
  };

  const legL = createLeg(false);
  const legR = createLeg(true);

  const auraColor = new THREE.Color(config.auraColor || config.secondaryColor || '#ffb703');
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.028, 10, 32),
    new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.0 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.04;
  root.add(auraRing);

  const shieldMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 6),
    new THREE.MeshBasicMaterial({
      color: '#00f5d4',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    })
  );
  shieldMesh.position.set(0, 1.15, 0.48);
  root.add(shieldMesh);

  root.scale.setScalar(heightScale);
  enableShadows(root);

  const rig = {
    root,
    hips,
    chest,
    neck,
    head,
    mouth,
    brows,
    armL,
    armR,
    legL,
    legR,
    auraRing,
    shieldMesh,
    heightScale,
    mixer: null,
    externalModel: null,
  };

  if (config.glbUrl) {
    gltfLoader.load(
      config.glbUrl,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.82 / Math.max(0.1, size.y);
        model.scale.setScalar(scale);
        const newBox = new THREE.Box3().setFromObject(model);
        model.position.y = -newBox.min.y;
        enableShadows(model);
        hips.visible = false;
        root.add(model);
        rig.externalModel = model;
        if (gltf.animations && gltf.animations.length > 0) {
          rig.mixer = new THREE.AnimationMixer(model);
          rig.mixer.clipAction(gltf.animations[0]).play();
        }
      },
      undefined,
      () => {}
    );
  }

  return rig;
}

function damp(cur, target, rate = 0.24) {
  return cur + (target - cur) * rate;
}

export function animateAvatar3DRig(rig, state = 'idle', time = 0, opts = {}) {
  if (!rig) return;
  if (rig.mixer && opts.dt) {
    rig.mixer.update(opts.dt);
  }

  const {
    hips,
    chest,
    head,
    mouth,
    brows,
    armL,
    armR,
    legL,
    legR,
    auraRing,
    shieldMesh,
  } = rig;

  const slotOffset = (opts.slot || 0) * 1.7;
  const t = time + slotOffset;

  let hipY = 0.95;
  let hipRotX = 0;
  let hipRotY = 0;
  let hipRotZ = 0;

  let chestRotX = 0.06;
  let chestRotY = -0.28;
  let chestRotZ = 0;

  let headRotX = 0;
  let headRotY = 0.22;
  let headRotZ = 0;

  let shLX = -0.75, shLY = 0.25, shLZ = -0.22, elLX = -1.35;
  let shRX = -0.82, shRY = -0.25, shRZ = 0.22, elRX = -1.45;

  let lgLX = -0.14, lgLZ = -0.06, knLX = 0.24;
  let lgRX = 0.16, lgRZ = 0.06, knRX = 0.22;

  let mouthScaleY = 1.0;
  let browTilt = 0.12;

  switch (state) {
    case 'idle': {
      const b = Math.sin(t * 4.5);
      hipY = 0.93 + b * 0.022;
      chestRotX = 0.08 + b * 0.03;
      chestRotY = -0.34 + Math.cos(t * 2.2) * 0.06;
      headRotY = 0.3;
      shLX = -0.82 + b * 0.06;
      shRX = -0.92 - b * 0.06;
      break;
    }
    case 'walk': {
      const w = Math.sin(t * 13.5);
      hipY = 0.93 + Math.abs(w) * 0.035;
      chestRotX = 0.14;
      chestRotY = w * 0.18;
      lgLX = w * 0.62;
      knLX = Math.max(0.08, -w * 0.55);
      lgRX = -w * 0.62;
      knRX = Math.max(0.08, w * 0.55);
      shLX = -0.65 - w * 0.42;
      shRX = -0.65 + w * 0.42;
      elLX = -1.1;
      elRX = -1.1;
      break;
    }
    case 'jump': {
      hipY = 0.98;
      chestRotX = 0.18;
      lgLX = -0.55;
      knLX = 0.95;
      lgRX = -0.32;
      knRX = 0.72;
      shLX = -1.25;
      shRX = -1.35;
      elLX = -0.85;
      elRX = -0.85;
      break;
    }
    case 'crouch': {
      hipY = 0.66;
      chestRotX = 0.32;
      lgLX = -0.85;
      knLX = 1.45;
      lgRX = -0.75;
      knRX = 1.38;
      shLX = -0.95;
      shRX = -1.05;
      break;
    }
    case 'block': {
      hipY = 0.88;
      chestRotX = 0.16;
      chestRotY = -0.15;
      shLX = -1.18;
      shLY = 0.58;
      elLX = -1.55;
      shRX = -1.22;
      shRY = -0.58;
      elRX = -1.55;
      lgLX = -0.26;
      knLX = 0.42;
      lgRX = 0.24;
      knRX = 0.38;
      browTilt = 0.26;
      break;
    }
    case 'light': {
      hipY = 0.91;
      chestRotY = 0.52;
      chestRotX = 0.18;
      headRotY = -0.36;
      shRX = -1.55;
      shRY = 0.12;
      shRZ = 0.05;
      elRX = -0.08;
      shLX = -0.65;
      elLX = -1.45;
      lgLX = -0.35;
      knLX = 0.45;
      lgRX = 0.38;
      knRX = 0.25;
      mouthScaleY = 2.1;
      browTilt = 0.3;
      break;
    }
    case 'heavy': {
      hipY = 0.95;
      hipRotX = -0.22;
      chestRotX = -0.18;
      chestRotY = 0.48;
      lgRX = -1.32;
      lgRZ = 0.24;
      knRX = 0.12;
      lgLX = 0.12;
      knLX = 0.22;
      shRX = -1.48;
      elRX = -0.22;
      shLX = -0.85;
      elLX = -1.1;
      mouthScaleY = 2.6;
      browTilt = 0.35;
      break;
    }
    case 'signature': {
      hipY = 0.89;
      chestRotX = 0.24;
      chestRotY = 0.42;
      shRX = -1.62;
      elRX = -0.08;
      shLX = -1.38;
      shLY = 0.35;
      elLX = -0.35;
      lgLX = -0.42;
      knLX = 0.58;
      lgRX = 0.42;
      mouthScaleY = 2.8;
      browTilt = 0.36;
      break;
    }
    case 'super': {
      const p = Math.sin(time * 24) * 0.04;
      hipY = 1.06 + p;
      chestRotX = -0.16;
      chestRotY = 0.15;
      shRX = -1.72;
      shRZ = 0.35;
      elRX = -0.15;
      shLX = -1.68;
      shLZ = -0.35;
      elLX = -0.15;
      lgLX = -0.25;
      knLX = 0.45;
      lgRX = 0.18;
      knRX = 0.38;
      mouthScaleY = 3.2;
      browTilt = 0.42;
      break;
    }
    case 'taunt': {
      // Cocky Rayalaseema wave / chest challenge taunt!
      const w = Math.sin(time * 16) * 0.3;
      hipY = 0.96;
      chestRotX = -0.1;
      chestRotY = 0;
      headRotY = 0;
      shRX = -2.1;
      shRZ = 0.35 + w;
      elRX = -0.5;
      shLX = -0.45;
      elLX = -1.1;
      mouthScaleY = 2.6;
      break;
    }
    case 'hit': {
      hipY = 0.91;
      chestRotX = -0.38;
      chestRotY = -0.25;
      headRotX = -0.35;
      shLX = -0.35;
      shLZ = -0.55;
      elLX = -0.65;
      shRX = -0.35;
      shRZ = 0.55;
      elRX = -0.65;
      mouthScaleY = 2.4;
      browTilt = -0.22;
      break;
    }
    case 'ko': {
      hipY = 0.22;
      hipRotX = -Math.PI / 2 + 0.08;
      chestRotX = -0.12;
      headRotX = -0.2;
      shLX = -0.25;
      shLZ = -0.85;
      elLX = -0.35;
      shRX = -0.25;
      shRZ = 0.85;
      elRX = -0.35;
      lgLX = 0.08;
      knLX = 0.18;
      lgRX = -0.05;
      knRX = 0.25;
      browTilt = -0.25;
      break;
    }
    case 'win': {
      const bounce = Math.abs(Math.sin(time * 7)) * 0.08;
      hipY = 0.95 + bounce;
      chestRotX = -0.12;
      chestRotY = Math.sin(time * 3.5) * 0.22;
      headRotY = 0;
      shRX = -2.65 + Math.sin(time * 9) * 0.18;
      shRZ = 0.25;
      elRX = -0.35;
      shLX = -2.55 - Math.sin(time * 9) * 0.18;
      shLZ = -0.25;
      elLX = -0.35;
      mouthScaleY = 2.2;
      break;
    }
    case 'ref_idle': {
      const b = Math.sin(time * 3.4);
      hipY = 0.94 + b * 0.015;
      chestRotX = 0.06;
      chestRotY = opts.lookYaw || 0;
      headRotY = (opts.lookYaw || 0) * 0.8;
      shLX = -0.35;
      shLZ = -0.18;
      elLX = -0.85;
      shRX = -0.45;
      shRZ = 0.18;
      elRX = -0.95;
      lgLX = -0.05;
      knLX = 0.1;
      lgRX = 0.05;
      knRX = 0.1;
      break;
    }
    case 'ref_walk': {
      const w = Math.sin(time * 11);
      hipY = 0.94 + Math.abs(w) * 0.025;
      chestRotY = opts.lookYaw || 0;
      lgLX = w * 0.35;
      knLX = Math.max(0.08, -w * 0.28);
      lgRX = -w * 0.35;
      knRX = Math.max(0.08, w * 0.28);
      shLX = -0.3 - w * 0.25;
      shRX = -0.3 + w * 0.25;
      elLX = -0.7;
      elRX = -0.7;
      break;
    }
    case 'ref_intro': {
      hipY = 0.95;
      chestRotY = 0;
      headRotY = Math.sin(time * 4) * 0.35;
      shRX = -2.85;
      shRZ = 0.15;
      elRX = -0.15;
      shLX = -0.35;
      shLZ = -0.25;
      elLX = -0.65;
      mouthScaleY = 1.8;
      break;
    }
    case 'ref_fight_chop': {
      hipY = 0.89;
      chestRotX = 0.24;
      chestRotY = 0.15;
      shRX = -1.15;
      elRX = -0.1;
      shLX = -0.45;
      shLZ = -0.35;
      lgLX = -0.22;
      knLX = 0.34;
      lgRX = 0.2;
      mouthScaleY = 2.8;
      browTilt = 0.32;
      break;
    }
    case 'ref_react': {
      const s = Math.sin(time * 18) * 0.06;
      hipY = 0.92;
      chestRotX = -0.14;
      shLX = -2.35 + s;
      shLZ = -0.45;
      elLX = -1.65;
      shRX = -2.35 - s;
      shRZ = 0.45;
      elRX = -1.65;
      mouthScaleY = 3.0;
      browTilt = -0.25;
      break;
    }
    case 'ref_ko_wave': {
      const wave = Math.sin(time * 15) * 0.55;
      hipY = 0.94;
      shLX = -2.55;
      shLZ = -0.2 + wave;
      elLX = -0.25;
      shRX = -2.55;
      shRZ = 0.2 - wave;
      elRX = -0.25;
      mouthScaleY = 2.6;
      break;
    }
    case 'ref_point_winner': {
      const winDir = opts.winnerDir || -1;
      hipY = 0.95;
      chestRotY = winDir * -0.28;
      headRotY = winDir * -0.25;
      if (winDir < 0) {
        shLX = -1.55;
        shLZ = -1.15;
        elLX = -0.08;
        shRX = -0.35;
        elRX = -0.8;
      } else {
        shRX = -1.55;
        shRZ = 1.15;
        elRX = -0.08;
        shLX = -0.35;
        elLX = -0.8;
      }
      mouthScaleY = 2.2;
      break;
    }
    default:
      break;
  }

  const k = opts.instant ? 1.0 : 0.28;
  hips.position.y = damp(hips.position.y, hipY, k);
  hips.rotation.x = damp(hips.rotation.x, hipRotX, k);
  hips.rotation.y = damp(hips.rotation.y, hipRotY, k);
  hips.rotation.z = damp(hips.rotation.z, hipRotZ, k);

  chest.rotation.x = damp(chest.rotation.x, chestRotX, k);
  chest.rotation.y = damp(chest.rotation.y, chestRotY, k);
  chest.rotation.z = damp(chest.rotation.z, chestRotZ, k);

  head.rotation.x = damp(head.rotation.x, headRotX, k);
  head.rotation.y = damp(head.rotation.y, headRotY, k);
  head.rotation.z = damp(head.rotation.z, headRotZ, k);

  armL.shoulder.rotation.x = damp(armL.shoulder.rotation.x, shLX, k);
  armL.shoulder.rotation.y = damp(armL.shoulder.rotation.y, shLY, k);
  armL.shoulder.rotation.z = damp(armL.shoulder.rotation.z, shLZ, k);
  armL.elbow.rotation.x = damp(armL.elbow.rotation.x, elLX, k);

  armR.shoulder.rotation.x = damp(armR.shoulder.rotation.x, shRX, k);
  armR.shoulder.rotation.y = damp(armR.shoulder.rotation.y, shRY, k);
  armR.shoulder.rotation.z = damp(armR.shoulder.rotation.z, shRZ, k);
  armR.elbow.rotation.x = damp(armR.elbow.rotation.x, elRX, k);

  legL.hipJoint.rotation.x = damp(legL.hipJoint.rotation.x, lgLX, k);
  legL.hipJoint.rotation.z = damp(legL.hipJoint.rotation.z, lgLZ, k);
  legL.knee.rotation.x = damp(legL.knee.rotation.x, knLX, k);

  legR.hipJoint.rotation.x = damp(legR.hipJoint.rotation.x, lgRX, k);
  legR.hipJoint.rotation.z = damp(legR.hipJoint.rotation.z, lgRZ, k);
  legR.knee.rotation.x = damp(legR.knee.rotation.x, knRX, k);

  mouth.scale.y = damp(mouth.scale.y, mouthScaleY, k);
  if (brows[0] && brows[1]) {
    brows[0].rotation.z = damp(brows[0].rotation.z, browTilt, k);
    brows[1].rotation.z = damp(brows[1].rotation.z, -browTilt, k);
  }

  const showAura = state === 'super' || (opts.meter || 0) >= 100;
  auraRing.material.opacity = damp(auraRing.material.opacity, showAura ? 0.78 : 0.0, 0.2);
  if (showAura) {
    const s = 1 + Math.sin(time * 12) * 0.12;
    auraRing.scale.set(s, s, 1);
  }

  const showShield = state === 'block';
  shieldMesh.material.opacity = damp(shieldMesh.material.opacity, showShield ? 0.44 : 0.0, 0.35);
  shieldMesh.rotation.z = time * 1.8;
}
