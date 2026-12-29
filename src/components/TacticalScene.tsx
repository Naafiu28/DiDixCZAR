"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive Three.js WebGL tactical prism & particle field rendered inside the hero.
 * Falls back gracefully if WebGL is unavailable in headless environments.
 */
export function TacticalScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = el.clientWidth || 460;
    const height = el.clientHeight || 380;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.4;

    // Outer tactical wireframe octahedron
    const coreGeo = new THREE.OctahedronGeometry(1.55, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xc6ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Inner metallic icosahedron
    const innerGeo = new THREE.IcosahedronGeometry(0.88, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x1b2027,
      metalness: 0.85,
      roughness: 0.25,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    // Equatorial telemetry ring
    const ringGeo = new THREE.TorusGeometry(2.15, 0.018, 12, 90);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc6ff00,
      transparent: true,
      opacity: 0.35,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.42;
    scene.add(ringMesh);

    // Ambient particle cloud
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xf4f2ee, size: 0.035, transparent: true, opacity: 0.65 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const keyLight = new THREE.PointLight(0xc6ff00, 18, 25);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      coreMesh.rotation.y += 0.0045;
      coreMesh.rotation.x += 0.002 + pointerY * 0.002;
      coreMesh.rotation.z += pointerX * 0.002;
      innerMesh.rotation.y -= 0.008;
      ringMesh.rotation.z += 0.003;
      particles.rotation.y += 0.0008;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nw = el.clientWidth || 460;
      const nh = el.clientHeight || 380;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[340px] w-full md:h-[420px]"
      aria-label="Interactive 3D Tactical Prism"
    />
  );
}
