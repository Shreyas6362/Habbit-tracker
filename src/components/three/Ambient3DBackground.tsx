import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Clean, subtle 3D WebGL spatial wave & geometric lattice background
 * designed for the light Habit Tracker workspace so cards stay sharp and readable.
 */
export const Ambient3DBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#f8fafc', 12, 42);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 80);
    camera.position.set(0, 4.5, 16);
    camera.lookAt(0, 0, -6);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Flowing light 3D architectural mesh plane
    const planeGeo = new THREE.PlaneGeometry(52, 42, 34, 28);
    planeGeo.rotateX(-Math.PI / 2.25);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const baseZ = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      baseZ[i] = posAttr.getY(i);
    }

    const planeMat = new THREE.MeshBasicMaterial({
      color: '#c7d2fe',
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    });
    const planeMesh = new THREE.Mesh(planeGeo, planeMat);
    planeMesh.position.set(0, -3.2, -8);
    scene.add(planeMesh);

    // Floating 3D geometric accents
    const torusGeo = new THREE.TorusKnotGeometry(2.2, 0.45, 72, 12);
    const torusMat = new THREE.MeshBasicMaterial({
      color: '#6366f1',
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const torusKnot = new THREE.Mesh(torusGeo, torusMat);
    torusKnot.position.set(8.5, 2.2, -9);
    scene.add(torusKnot);

    const icoGeo = new THREE.IcosahedronGeometry(2.1, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    ico.position.set(-8.5, 1.5, -10);
    scene.add(ico);

    // Soft 3D depth particles
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 10 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#6366f1',
      size: 0.14,
      transparent: true,
      opacity: 0.25,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.035;
      pointer.y += (pointer.targetY - pointer.y) * 0.035;

      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wave =
          Math.sin(vx * 0.18 + t * 0.55) * 0.55 +
          Math.cos(vz * 0.18 + t * 0.45) * 0.45;
        posAttr.setY(i, baseZ[i] + wave);
      }
      posAttr.needsUpdate = true;

      torusKnot.rotation.x = t * 0.12;
      torusKnot.rotation.y = t * 0.18;
      ico.rotation.x = -t * 0.14;
      ico.rotation.y = t * 0.16;
      points.rotation.y = t * 0.018;

      camera.position.x = pointer.x * 1.1;
      camera.position.y = 4.5 - pointer.y * 0.5;
      camera.lookAt(0, 0, -6);

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      planeGeo.dispose();
      planeMat.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      pGeo.dispose();
      pMat.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/35 to-emerald-50/30"
    />
  );
};
