import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { createAvatar3DRig, animateAvatar3DRig } from '../game/avatar3d';

const portraitCache = new Map();
let sharedRenderer = null;

function getSharedPortraitRenderer() {
  if (typeof document === 'undefined') return null;
  if (!sharedRenderer) {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 192;
    sharedRenderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    sharedRenderer.setSize(192, 192, false);
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sharedRenderer.toneMappingExposure = 1.18;
  }
  return sharedRenderer;
}

function getAvatarSignature(f) {
  return [
    f.id,
    f.build,
    f.heightScale,
    f.faceShape,
    f.hairStyle,
    f.facialHair,
    f.eyeColor,
    f.skinColor,
    f.hairColor,
    f.primaryColor,
    f.secondaryColor,
    f.accentColor,
    f.outfit,
    f.accessory,
    f.prop,
  ].join('|');
}

function render3DBustPortrait(fighter) {
  const sig = getAvatarSignature(fighter);
  if (portraitCache.has(sig)) return portraitCache.get(sig);

  try {
    const renderer = getSharedPortraitRenderer();
    if (!renderer) return '';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    const hScale = Number(fighter.heightScale) || 1.0;
    camera.position.set(0.18, 1.54 * hScale, 1.32);
    camera.lookAt(0, 1.48 * hScale, 0);

    scene.add(new THREE.HemisphereLight('#fff7ed', '#1e1b4b', 1.35));
    const key = new THREE.DirectionalLight('#fff2d6', 2.4);
    key.position.set(1.8, 2.8, 2.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#00f5d4', 1.35);
    rim.position.set(-2.0, 2.0, -1.8);
    scene.add(rim);

    const rig = createAvatar3DRig({ ...fighter, glbUrl: '' });
    rig.root.rotation.y = 0.24;
    animateAvatar3DRig(rig, 'idle', 0.2, { instant: true });
    scene.add(rig.root);

    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    portraitCache.set(sig, dataUrl);
    return dataUrl;
  } catch {
    return '';
  }
}

export default function FighterAvatar({ fighter, size = 'md', className = '' }) {
  const [portraitUrl, setPortraitUrl] = useState('');

  useEffect(() => {
    if (!fighter) return;
    const url = render3DBustPortrait(fighter);
    setPortraitUrl(url);
  }, [fighter]);

  if (!fighter) return null;

  const dims = {
    sm: 'h-10 w-10',
    md: 'h-14 w-14',
    lg: 'h-20 w-20',
    xl: 'h-28 w-28',
  }[size] || 'h-14 w-14';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-black shadow-arcade-sm ${dims} ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 25%, ${fighter.secondaryColor || '#ffb703'}55, ${fighter.primaryColor || '#d9382e'} 75%, #0d0b14)`,
      }}
    >
      {portraitUrl && (
        <img
          src={portraitUrl}
          alt={fighter.name}
          className="h-full w-full object-cover scale-110"
        />
      )}
    </div>
  );
}
