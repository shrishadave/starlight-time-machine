'use client';

import { useRef, useState, useMemo, Suspense, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Star as StarIcon, X, ArrowRight, RotateCcw, ZoomIn, Info } from 'lucide-react';
import { ALL_STARS, type Star } from '@/lib/stars';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { useSound } from '@/hooks/use-sound';

const SCALE = 6;

interface StarPoint {
  star: Star;
  position: THREE.Vector3;
}

function useGalaxyStars(): StarPoint[] {
  return useMemo(() => {
    return ALL_STARS.map((s) => {
      const [x, y, z] = s.position;
      return {
        star: s,
        position: new THREE.Vector3(x * SCALE / 5, y * SCALE / 5, z * SCALE / 5),
      };
    });
  }, []);
}

function GalaxyDust({ count = 5000 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#3b82f6');
    const c2 = new THREE.Color('#8b5cf6');
    const c3 = new THREE.Color('#fbbf24');
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = Math.pow(Math.random(), 0.6) * 9;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 0.4 * (1 - r / 9);
      positions[i3] = Math.cos(theta) * r;
      positions[i3 + 1] = y;
      positions[i3 + 2] = Math.sin(theta) * r;
      const t = r / 9;
      const c = new THREE.Color();
      if (t < 0.4) c.copy(c3).lerp(c1, t / 0.4);
      else c.copy(c1).lerp(c2, (t - 0.4) / 0.6);
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} sizeAttenuation vertexColors transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

// Background nebula clouds for atmosphere
function NebulaHaze() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.01;
  });
  return (
    <group ref={ref}>
      {[
        { pos: [4, 0.5, -3], color: '#6d28d9', size: 3 },
        { pos: [-3, -0.5, 2], color: '#1e3a8a', size: 4 },
        { pos: [0, 1, 4], color: '#c084fc', size: 2.5 },
      ].map((n, i) => (
        <mesh key={i} position={n.pos as [number, number, number]}>
          <sphereGeometry args={[n.size, 16, 16]} />
          <meshBasicMaterial color={n.color} transparent opacity={0.04} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// Floating dust drifting through the galaxy
function FloatingDust({ count = 200 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 14;
      positions[i3 + 1] = (Math.random() - 0.5) * 6;
      positions[i3 + 2] = (Math.random() - 0.5) * 14;
      velocities[i3] = (Math.random() - 0.5) * 0.001;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.0005;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.001;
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
      if (Math.abs(pos[i3]) > 7) velocities[i3] *= -1;
      if (Math.abs(pos[i3 + 1]) > 3) velocities[i3 + 1] *= -1;
      if (Math.abs(pos[i3 + 2]) > 7) velocities[i3 + 2] *= -1;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.015} sizeAttenuation color="#a5b4fc" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function StarMarker({ point, selected, hovered, onClick, onHover }: { point: StarPoint; selected: boolean; hovered: boolean; onClick: () => void; onHover: (id: string | null) => void }) {
  const ref = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const { star, position } = point;
  const color = new THREE.Color(star.colorHex);

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime;
      const twinkle = 0.85 + Math.sin(t * 2 + position.x * 3) * 0.15;
      const pulse = selected ? 1.4 + Math.sin(t * 4) * 0.2 : (hovered ? 1.25 : 1) * twinkle;
      ref.current.scale.setScalar(pulse);
    }
    if (haloRef.current) {
      const t = state.clock.elapsedTime;
      const haloPulse = selected ? 0.25 + Math.sin(t * 3) * 0.05 : hovered ? 0.15 : 0.08;
      (haloRef.current.material as THREE.MeshBasicMaterial).opacity = haloPulse;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={ref}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; onHover(star.id); }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; onHover(null); }}
      >
        <sphereGeometry args={[selected ? 0.18 : 0.1, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={selected ? 1 : 0.9} />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[selected ? 0.4 : 0.22, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {(selected || hovered) && (
        <Html center distanceFactor={8} zIndexRange={[10, 0]} className="pointer-events-none">
          <div className="whitespace-nowrap rounded-lg border border-white/20 bg-space-black/80 px-2.5 py-1 text-center backdrop-blur-md">
            <p className="text-xs font-semibold text-white">{star.name}</p>
            <p className="text-[10px] text-space-gold">{star.distanceLightYears} ly · {star.spectralClass}</p>
          </div>
        </Html>
      )}
    </group>
  );
}

function ConstellationLines() {
  const points = useGalaxyStars();
  const lines = useMemo(() => {
    const result: { points: [THREE.Vector3, THREE.Vector3]; key: string }[] = [];
    for (let i = 0; i < points.length; i++) {
      const dists = points
        .map((p, j) => ({ j, d: p.position.distanceTo(points[i].position) }))
        .filter((x) => x.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const n of dists) {
        const key = [i, n.j].sort().join('-');
        if (!result.find((r) => r.key === key)) {
          result.push({ points: [points[i].position, points[n.j].position], key });
        }
      }
    }
    return result;
  }, [points]);

  return (
    <group>
      {lines.map((l) => (
        <Line
          key={l.key}
          points={l.points}
          color="#818cf8"
          lineWidth={0.5}
          transparent
          opacity={0.15}
        />
      ))}
    </group>
  );
}

function CameraController({ target, trigger }: { target: THREE.Vector3 | null; trigger: number }) {
  const { camera } = useThree();
  const animating = useRef(false);
  const start = useRef<THREE.Vector3>(new THREE.Vector3());
  const end = useRef<THREE.Vector3>(new THREE.Vector3());
  const startTime = useRef(0);

  useFrame((state) => {
    if (animating.current && target) {
      const t = Math.min((state.clock.elapsedTime - startTime.current) / 1.5, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(start.current, end.current, eased);
      if (t >= 1) animating.current = false;
    }
  });

  useMemo(() => {
    if (target) {
      start.current.copy(camera.position);
      const dir = target.clone().sub(new THREE.Vector3(0, 0, 0)).normalize();
      end.current.copy(target).add(dir.multiplyScalar(2.5)).add(new THREE.Vector3(0, 0.8, 0));
      startTime.current = performance.now() / 1000;
      animating.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  return null;
}

function GalaxyCanvas({ selectedId, onSelect }: { selectedId: string | null; onSelect: (star: Star) => void }) {
  const points = useGalaxyStars();
  const controlsRef = useRef<any>(null);
  const [flyTarget, setFlyTarget] = useState<THREE.Vector3 | null>(null);
  const [flyTrigger, setFlyTrigger] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { play } = useSound();

  const handleSelect = useCallback((star: Star) => {
    const p = points.find((pt) => pt.star.id === star.id);
    if (p) {
      setFlyTarget(p.position.clone());
      setFlyTrigger((t) => t + 1);
    }
    play('click');
    onSelect(star);
  }, [points, onSelect, play]);

  return (
    <Canvas
      camera={{ position: [0, 5, 14], fov: 55 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <fog attach="fog" args={['#050816', 10, 30]} />
      <ambientLight intensity={0.5} />
      <GalaxyDust count={5000} />
      <NebulaHaze />
      <FloatingDust count={200} />
      <ConstellationLines />
      {points.map((p) => (
        <StarMarker
          key={p.star.id}
          point={p}
          selected={selectedId === p.star.id}
          hovered={hoveredId === p.star.id}
          onClick={() => handleSelect(p.star)}
          onHover={setHoveredId}
        />
      ))}
      <CameraController target={flyTarget} trigger={flyTrigger} />
      <OrbitControls
        ref={controlsRef}
        enablePan
        enableZoom
        enableRotate
        minDistance={3}
        maxDistance={25}
        dampingFactor={0.08}
        rotateSpeed={0.5}
      />
    </Canvas>
  );
}

export default function GalaxyPage() {
  const router = useRouter();
  const { play } = useSound();
  const [selected, setSelected] = useState<Star | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const constellations = useMemo(() => {
    const set = new Set(ALL_STARS.map((s) => s.constellation));
    return ['all', ...Array.from(set).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return ALL_STARS.filter((s) => {
      const matchesSearch = !q || s.name.toLowerCase().includes(q) || s.constellation.toLowerCase().includes(q) || s.designation.toLowerCase().includes(q) || s.spectralClass.toLowerCase().includes(q);
      const matchesType = filterType === 'all' || s.constellation === filterType;
      return matchesSearch && matchesType;
    });
  }, [search, filterType]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.3} parallax={false} className="opacity-40" />

      <div className="relative z-10 px-6 pt-28 pb-6">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold">
              Interactive 3D · {ALL_STARS.length} Stars
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              The <span className="text-gradient-aurora">Galaxy</span> Explorer
            </h1>
            <p className="mt-3 max-w-2xl text-white/60">
              Drag to rotate. Scroll to zoom. Click any glowing star to fly toward it and travel through its light. Search {ALL_STARS.length} stars across {constellations.length - 1} constellations.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="relative z-0 h-[70vh] w-full">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-white/40">Loading galaxy...</div>}>
          <GalaxyCanvas selectedId={selected?.id || null} onSelect={setSelected} />
        </Suspense>

        <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex flex-col gap-1.5 text-xs text-white/40">
          <div className="flex items-center gap-2"><RotateCcw className="h-3.5 w-3.5" /> Drag to rotate</div>
          <div className="flex items-center gap-2"><ZoomIn className="h-3.5 w-3.5" /> Scroll to zoom</div>
          <div className="flex items-center gap-2"><StarIcon className="h-3.5 w-3.5" /> Click a star</div>
        </div>
      </div>

      <div className="relative z-10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-semibold text-white">All featured stars</h2>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search stars, constellations..."
                  className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-space-gold/40 focus:outline-none sm:w-64"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-space-gold/40 focus:outline-none"
              >
                {constellations.map((c) => (
                  <option key={c} value={c} className="bg-space-deep">
                    {c === 'all' ? 'All constellations' : c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="mb-4 text-xs text-white/40">Showing {filtered.length} of {ALL_STARS.length} stars</p>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <StarIcon className="h-8 w-8 text-white/20" />
              <p className="mt-3 text-white/40">No stars match your search.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((star, i) => (
                <motion.button
                  key={star.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(i * 0.02, 0.4) }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setSelected(star); play('click'); }}
                  className={`group flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                    selected?.id === star.id
                      ? 'border-space-gold/40 bg-space-gold/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <motion.span
                    animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.1 }}
                    className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: star.colorHex, boxShadow: `0 0 10px ${star.colorHex}` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-white">{star.name}</p>
                    <p className="truncate text-xs text-white/40">{star.constellation} · {star.distanceLightYears} ly</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:justify-end"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: 400, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 400, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-md overflow-hidden rounded-t-3xl sm:rounded-3xl"
            >
              <div className="relative h-40 overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{ background: `radial-gradient(circle at 50% 50%, ${selected.colorHex}40, transparent 70%)` }}
                />
                <button
                  onClick={() => setSelected(null)}
                  className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6">
                  <p className="text-xs uppercase tracking-wider text-white/60">{selected.constellation}</p>
                  <h3 className="font-display text-3xl font-semibold text-white">{selected.name}</h3>
                </div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute right-6 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full"
                  style={{ background: selected.colorHex, boxShadow: `0 0 60px ${selected.colorHex}` }}
                />
              </div>
              <div className="p-6">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Distance', value: `${selected.distanceLightYears}`, unit: 'ly' },
                    { label: 'Temp', value: `${selected.temperatureKelvin}`, unit: 'K' },
                    { label: 'Radius', value: `${selected.radiusSolar}`, unit: 'R☉' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <p className="text-[10px] uppercase tracking-wider text-white/40">{s.label}</p>
                      <p className="mt-1 font-display text-lg font-semibold text-white">{s.value}</p>
                      <p className="text-[10px] text-white/50">{s.unit}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/70">{selected.story}</p>
                <button
                  onClick={() => { play('warp'); router.push(`/star/${selected.id}`); }}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-space-cosmic via-space-nebula to-space-purple px-6 py-3 text-sm font-semibold text-white shadow-[0_0_30px_-8px_rgba(99,102,241,0.6)]"
                >
                  Begin Journey to {selected.name} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}
