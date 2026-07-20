'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GalaxySceneProps {
  count?: number;
  className?: string;
}

function GalaxyParticles({ count = 6000 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const innerColor = new THREE.Color('#fbbf24');
    const midColor = new THREE.Color('#818cf8');
    const outerColor = new THREE.Color('#c084fc');
    const dustColor = new THREE.Color('#1e3a8a');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const arms = 4;
      const radius = Math.pow(Math.random(), 0.5) * 8;
      const branchAngle = ((i % arms) / arms) * Math.PI * 2;
      const spin = radius * 0.4;
      const randomness = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3 * (1 - radius / 8);
      const randomnessY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.15 * (1 - radius / 8);

      const angle = branchAngle + spin;
      positions[i3] = Math.cos(angle) * radius + randomness * 2;
      positions[i3 + 1] = randomnessY;
      positions[i3 + 2] = Math.sin(angle) * radius + randomness * 2;

      const t = radius / 8;
      const color = new THREE.Color();
      if (t < 0.3) {
        color.copy(innerColor).lerp(midColor, t / 0.3);
      } else if (t < 0.7) {
        color.copy(midColor).lerp(outerColor, (t - 0.3) / 0.4);
      } else {
        color.copy(outerColor).lerp(dustColor, (t - 0.7) / 0.3);
      }
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }
    return { positions, colors };
  }, [count]);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.04;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        sizeAttenuation
        depthWrite={false}
        vertexColors
        blending={THREE.AdditiveBlending}
        transparent
        opacity={0.9}
      />
    </points>
  );
}

function BackgroundStars({ count = 2000 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = 15 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.cos(phi);
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = 0.6 + Math.random() * 0.4;
      colors[i3] = c;
      colors[i3 + 1] = c;
      colors[i3 + 2] = c;
    }
    return { positions, colors };
  }, [count]);

  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.005;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} sizeAttenuation vertexColors transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

function NebulaClouds() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });
  return (
    <group ref={ref}>
      {[
        { pos: [3, 1, -4], color: '#6d28d9', size: 4 },
        { pos: [-4, -1, 2], color: '#1e3a8a', size: 5 },
        { pos: [0, 2, 3], color: '#c084fc', size: 3 },
      ].map((n, i) => (
        <mesh key={i} position={n.pos as [number, number, number]}>
          <sphereGeometry args={[n.size, 16, 16]} />
          <meshBasicMaterial color={n.color} transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// Floating dust particles drifting through space
function FloatingDust({ count = 300 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 16;
      positions[i3 + 1] = (Math.random() - 0.5) * 8;
      positions[i3 + 2] = (Math.random() - 0.5) * 16;
      velocities[i3] = (Math.random() - 0.5) * 0.002;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.001;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.002;
    }
    return { positions, velocities };
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] += velocities[i3];
      pos[i3 + 1] += velocities[i3 + 1];
      pos[i3 + 2] += velocities[i3 + 2];
      if (Math.abs(pos[i3]) > 8) velocities[i3] *= -1;
      if (Math.abs(pos[i3 + 1]) > 4) velocities[i3 + 1] *= -1;
      if (Math.abs(pos[i3 + 2]) > 8) velocities[i3 + 2] *= -1;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        sizeAttenuation
        color="#a5b4fc"
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Bloom-like glow planes for bright core
function CoreGlow() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime;
      ref.current.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
    }
  });
  return (
    <mesh ref={ref} position={[0, 0, 0]}>
      <planeGeometry args={[3, 3]} />
      <meshBasicMaterial
        color="#fbbf24"
        transparent
        opacity={0.08}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function GalaxyScene({ className = '' }: GalaxySceneProps) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Canvas
        camera={{ position: [0, 4, 10], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <fog attach="fog" args={['#050816', 8, 25]} />
        <GalaxyParticles count={6000} />
        <BackgroundStars count={2000} />
        <NebulaClouds />
        <FloatingDust count={300} />
        <CoreGlow />
      </Canvas>
    </div>
  );
}
