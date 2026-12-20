"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function StudioRings({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.current.x * 0.25 + t * 0.06,
        delta * 2
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.current.y * 0.16,
        delta * 2
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -1.2]}>
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[2.55, 0.008, 16, 120]} />
        <meshStandardMaterial
          color="#D2A45D"
          metalness={0.85}
          roughness={0.2}
          transparent
          opacity={0.45}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 2.2, -0.35, 0]}>
        <torusGeometry args={[3.25, 0.005, 16, 120]} />
        <meshStandardMaterial
          color="#FFFFFF"
          metalness={0.6}
          roughness={0.3}
          transparent
          opacity={0.14}
        />
      </mesh>
    </group>
  );
}

function StudioDust() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution to avoid hydration variance
      const seed = (i + 1) * 9301 + 49297;
      const rx = ((seed % 233280) / 233280 - 0.5) * 10;
      const ry = (((seed * 7) % 233280) / 233280 - 0.5) * 6;
      const rz = (((seed * 13) % 233280) / 233280 - 0.5) * 5 - 1.5;
      arr[i * 3] = rx;
      arr[i * 3 + 1] = ry;
      arr[i * 3 + 2] = rz;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.025;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.028}
        color="#D2A45D"
        transparent
        opacity={0.45}
        sizeAttenuation
      />
    </points>
  );
}

export function StudioScene3D({
  pointer,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 opacity-90" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 5, 4]} intensity={1.8} color="#F5E1BE" />
        <directionalLight position={[-4, -2, 3]} intensity={0.7} color="#7CB8FF" />
        <StudioRings pointer={pointer} />
        <StudioDust />
      </Canvas>
    </div>
  );
}
