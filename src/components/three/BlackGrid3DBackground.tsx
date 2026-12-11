import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Full-screen Black 3D Perspective Grid WebGL background for the Login experience.
 * Renders an obsidian-black void with an undulating 3D perspective grid, glowing
 * intersection vertices, and smooth cursor-reactive 3D camera parallax.
 */
export const BlackGrid3DBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05060a');
    scene.fog = new THREE.FogExp2('#05060a', 0.048);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 120);
    camera.position.set(0, 4.2, 14);
    camera.lookAt(0, 0.5, -10);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // 3D Terrain Grid Floor (black fill + crisp indigo/slate wireframe)
    const gridGeo = new THREE.PlaneGeometry(70, 70, 46, 46);
    gridGeo.rotateX(-Math.PI / 2);

    const posAttr = gridGeo.attributes.position as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      baseY[i] = posAttr.getY(i);
    }

    const solidMat = new THREE.MeshBasicMaterial({
      color: '#07090f',
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const floorMesh = new THREE.Mesh(gridGeo, solidMat);
    floorMesh.position.set(0, -1.6, -14);
    scene.add(floorMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: '#2e3856',
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const wireMesh = new THREE.Mesh(gridGeo, wireMat);
    wireMesh.position.copy(floorMesh.position);
    scene.add(wireMesh);

    // Secondary crisp accent grid lines closer to foreground
    const crispGrid = new THREE.GridHelper(64, 32, '#4f46e5', '#171c2b');
    crispGrid.position.set(0, -1.58, -12);
    const crispMaterials = Array.isArray(crispGrid.material)
      ? crispGrid.material
      : [crispGrid.material];
    crispMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.55;
    });
    scene.add(crispGrid);

    // Subtle glowing 3D grid particles drifting in the dark space
    const particleCount = 150;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 38;
      particlePositions[i * 3 + 1] = Math.random() * 11 - 0.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 38 - 10;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3),
    );
    const particleMat = new THREE.PointsMaterial({
      color: '#818cf8',
      size: 0.11,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Floating wireframe geometric accents in deep black space
    const accentGroup = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(1.5, 0);
    const icoMat = new THREE.MeshBasicMaterial({
      color: '#6366f1',
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const ico1 = new THREE.Mesh(icoGeo, icoMat);
    ico1.position.set(-7.5, 3.2, -9);
    accentGroup.add(ico1);

    const octGeo = new THREE.OctahedronGeometry(1.15, 0);
    const octMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const oct1 = new THREE.Mesh(octGeo, octMat);
    oct1.position.set(7.2, 2.8, -8);
    accentGroup.add(oct1);
    scene.add(accentGroup);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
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

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      // Subtle 3D wave ripple on the black grid vertices
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wave =
          Math.sin(vx * 0.24 + t * 0.8) * 0.35 +
          Math.cos(vz * 0.22 + t * 0.65) * 0.35;
        posAttr.setY(i, baseY[i] + wave);
      }
      posAttr.needsUpdate = true;

      // Infinite forward grid scroll illusion
      crispGrid.position.z = -12 + ((t * 1.4) % 2);

      // Gentle 3D rotation of geometric nodes
      ico1.rotation.x = t * 0.22;
      ico1.rotation.y = t * 0.3;
      oct1.rotation.x = -t * 0.25;
      oct1.rotation.y = t * 0.28;
      particles.rotation.y = t * 0.025;

      // Mouse-reactive camera parallax
      camera.position.x = pointer.x * 1.6;
      camera.position.y = 4.2 - pointer.y * 0.7;
      camera.lookAt(0, 0.5, -10);

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      gridGeo.dispose();
      solidMat.dispose();
      wireMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      octGeo.dispose();
      octMat.dispose();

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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05060a]"
    >
      {/* Subtle radial vignette over the black 3D grid */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.10) 0%, rgba(5, 6, 10, 0.35) 55%, rgba(5, 6, 10, 0.85) 100%)',
        }}
      />
    </div>
  );
};
