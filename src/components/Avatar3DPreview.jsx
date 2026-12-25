import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createAvatar3DRig, animateAvatar3DRig } from '../game/avatar3d';

export default function Avatar3DPreview({
  avatarConfig,
  animState = 'idle',
  autoRotate = false,
  className = '',
}) {
  const canvasRef = useRef(null);
  const yawRef = useRef(0.32);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const [hintVisible, setHintVisible] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !avatarConfig) return undefined;

    const width = 480;
    const height = 560;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 1.18, 3.65);
    camera.lookAt(0, 1.02, 0);

    const hemi = new THREE.HemisphereLight('#fff7ed', '#312e81', 1.25);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff2d6', 2.3);
    key.position.set(2.8, 4.5, 3.5);
    key.castShadow = true;
    scene.add(key);

    const rimCyan = new THREE.DirectionalLight('#00f5d4', 1.25);
    rimCyan.position.set(-3.5, 2.5, -2.5);
    scene.add(rimCyan);

    const rimGold = new THREE.DirectionalLight(avatarConfig.auraColor || '#ffb703', 1.2);
    rimGold.position.set(3.5, 2.0, -2.5);
    scene.add(rimGold);

    // 3D Turntable Pedestal
    const pedMat = new THREE.MeshStandardMaterial({
      color: '#1e1933',
      roughness: 0.4,
      metalness: 0.5,
    });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.98, 0.12, 32), pedMat);
    pedestal.position.y = -0.06;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.022, 10, 40),
      new THREE.MeshBasicMaterial({ color: avatarConfig.secondaryColor || '#ffb703' })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const rig = createAvatar3DRig(avatarConfig);
    scene.add(rig.root);

    let rafId = null;
    const start = performance.now();
    let prev = start;

    const loop = (now) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (autoRotate && !draggingRef.current) {
        yawRef.current += dt * 0.55;
      }
      rig.root.rotation.y = yawRef.current;

      animateAvatar3DRig(rig, animState, t, {
        meter: animState === 'super' ? 100 : 40,
        winnerDir: -1,
        dt,
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [avatarConfig, animState, autoRotate]);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    setHintVisible(false);
  };
  const onPointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    yawRef.current += dx * 0.014;
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className={`relative cursor-grab select-none overflow-hidden rounded-2xl border-2 border-black bg-gradient-to-b from-[#231b3d] via-[#151126] to-[#0b0913] active:cursor-grabbing ${className}`}
    >
      <canvas ref={canvasRef} width={480} height={560} className="h-full w-full object-contain" />
      {hintVisible && (
        <div className="pointer-events-none absolute bottom-2 inset-x-0 text-center text-[10px] font-bold uppercase tracking-widest text-white/55">
          Drag to Rotate 360° 3D Model
        </div>
      )}
    </div>
  );
}
