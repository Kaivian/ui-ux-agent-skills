import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getDisciplineSpec, type DisciplineSceneSpec } from './disciplineThemes';

interface SculptureProps {
  category: string;
  wireframe: boolean;
  paused: boolean;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

interface SubSceneProps {
  spec: DisciplineSceneSpec;
  wireframe: boolean;
  paused: boolean;
  reducedMotion: boolean;
}

function RadialDesignSystem({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const ringRef = useRef<THREE.Group>(null);
  const leaves = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, i) => {
      const t = (i / count) * Math.PI * 2;
      const radius = 1.24;
      const x = Math.cos(t) * radius;
      const y = Math.sin(t) * radius * 0.92;
      const z = Math.sin(t * 2) * 0.12;
      const color = new THREE.Color().setHSL(((i / count) * 0.14 + 0.04) % 1, 0.85, 0.56 + 0.1 * Math.cos(t));
      return {
        key: i,
        pos: [x, y, z] as [number, number, number],
        rot: [t * 0.5, Math.sin(t) * 0.35, t] as [number, number, number],
        color: `#${color.getHexString()}`,
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (!ringRef.current || paused || reducedMotion) return;
    ringRef.current.rotation.z += delta * 0.2;
  });

  return (
    <group rotation={[-0.36, 0.24, -0.18]}>
      <group ref={ringRef}>
        <mesh>
          <torusGeometry args={[1.24, 0.045, 18, 72]} />
          <meshStandardMaterial color={spec.metal} metalness={0.78} roughness={0.28} wireframe={wireframe} />
        </mesh>
        {leaves.map((leaf) => (
          <mesh key={leaf.key} position={leaf.pos} rotation={leaf.rot} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.42, 0.055]} />
            <meshStandardMaterial color={leaf.color} roughness={0.34} metalness={0.18} wireframe={wireframe} />
          </mesh>
        ))}
      </group>
      <mesh>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshPhysicalMaterial
          color={spec.secondary}
          roughness={0.16}
          metalness={0.1}
          transmission={wireframe ? 0 : 0.45}
          thickness={0.7}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

function ComponentStack({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const stackRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!stackRef.current || paused || reducedMotion) return;
    const t = state.clock.elapsedTime;
    stackRef.current.children.forEach((child, idx) => {
      const base = -0.66 + idx * 0.44;
      child.position.y = base + Math.sin(t * 1.4 + idx * 0.6) * 0.04;
    });
  });

  const layers = [
    { scale: [1.85, 0.1, 1.3] as [number, number, number], color: spec.metal },
    { scale: [1.72, 0.1, 1.2] as [number, number, number], color: spec.primary },
    { scale: [1.58, 0.1, 1.1] as [number, number, number], color: spec.secondary },
  ];

  return (
    <group rotation={[0.32, -0.58, 0.08]}>
      <group ref={stackRef}>
        {layers.map((layer, idx) => (
          <mesh key={idx} position={[0, -0.66 + idx * 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={layer.scale} />
            <meshPhysicalMaterial
              color={layer.color}
              roughness={0.28}
              metalness={0.25}
              clearcoat={0.45}
              wireframe={wireframe}
            />
          </mesh>
        ))}
        <group position={[0, 0.72, 0]}>
          <mesh position={[-0.4, 0, 0]} castShadow>
            <boxGeometry args={[0.52, 0.16, 0.85]} />
            <meshStandardMaterial color={spec.accent} roughness={0.3} metalness={0.35} wireframe={wireframe} />
          </mesh>
          <mesh position={[0.34, 0.06, -0.18]} castShadow>
            <boxGeometry args={[0.68, 0.12, 0.24]} />
            <meshStandardMaterial color={spec.metal} roughness={0.26} metalness={0.65} wireframe={wireframe} />
          </mesh>
          <mesh position={[0.34, 0.03, 0.22]} castShadow>
            <boxGeometry args={[0.68, 0.12, 0.24]} />
            <meshStandardMaterial color={spec.primary} roughness={0.32} metalness={0.22} wireframe={wireframe} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function BentoLayoutGrid({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const pillarsRef = useRef<THREE.Group>(null);
  const cells = useMemo(() => {
    const items: Array<{ key: string; x: number; z: number; baseH: number; highlighted: boolean }> = [];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const highlighted = (r === 1 || r === 2) && (c === 1 || c === 2);
        items.push({
          key: `${r}-${c}`,
          x: (c - 1.5) * 0.52,
          z: (r - 1.5) * 0.52,
          baseH: highlighted ? 0.86 : 0.34 + ((r + c) % 3) * 0.14,
          highlighted,
        });
      }
    }
    return items;
  }, []);

  useFrame((state) => {
    if (!pillarsRef.current || paused || reducedMotion) return;
    const t = state.clock.elapsedTime;
    pillarsRef.current.children.forEach((mesh, idx) => {
      const wave = 1 + Math.sin(t * 1.5 + idx * 0.45) * 0.12;
      mesh.scale.y = wave;
    });
  });

  return (
    <group rotation={[0.42, -0.62, 0.06]}>
      <mesh position={[0, -0.52, 0]} receiveShadow>
        <boxGeometry args={[2.38, 0.12, 2.38]} />
        <meshStandardMaterial color={spec.metal} roughness={0.4} metalness={0.65} wireframe={wireframe} />
      </mesh>
      <group ref={pillarsRef} position={[0, -0.45, 0]}>
        {cells.map((cell) => (
          <mesh key={cell.key} position={[cell.x, cell.baseH * 0.5, cell.z]} castShadow receiveShadow>
            <boxGeometry args={[0.42, cell.baseH, 0.42]} />
            <meshStandardMaterial
              color={cell.highlighted ? spec.accent : spec.primary}
              roughness={0.28}
              metalness={cell.highlighted ? 0.52 : 0.2}
              wireframe={wireframe}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function DataStrata({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const bars = [
    { x: -0.78, h: 0.65, color: spec.metal },
    { x: -0.26, h: 1.32, color: spec.accent },
    { x: 0.26, h: 0.96, color: spec.primary },
    { x: 0.78, h: 1.52, color: spec.secondary },
  ];

  useFrame((_, delta) => {
    if (!ringRef.current || paused || reducedMotion) return;
    ringRef.current.rotation.y += delta * 0.35;
  });

  return (
    <group rotation={[0.24, -0.42, 0.04]}>
      <mesh position={[0, -0.78, 0]} receiveShadow>
        <boxGeometry args={[2.35, 0.12, 1.35]} />
        <meshStandardMaterial color={spec.metal} metalness={0.68} roughness={0.32} wireframe={wireframe} />
      </mesh>
      {bars.map((bar, idx) => (
        <mesh key={idx} position={[bar.x, -0.72 + bar.h * 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, bar.h, 0.52]} />
          <meshPhysicalMaterial
            color={bar.color}
            roughness={0.24}
            metalness={0.25}
            clearcoat={0.5}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      <mesh ref={ringRef} position={[0, 0.18, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[1.38, 0.032, 16, 64]} />
        <meshStandardMaterial color={spec.accent} metalness={0.78} roughness={0.24} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

function WizardConduit({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!orbRef.current || paused || reducedMotion) return;
    orbRef.current.position.x = Math.sin(state.clock.elapsedTime * 1.1) * 0.92;
  });

  const steps = [-0.9, 0, 0.9];
  return (
    <group rotation={[0.26, -0.34, 0.08]}>
      <mesh position={[0, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 2.05, 16]} />
        <meshStandardMaterial color={spec.accent} metalness={0.78} roughness={0.22} wireframe={wireframe} />
      </mesh>
      {steps.map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.98, 0.18]} />
            <meshPhysicalMaterial
              color={idx === 1 ? spec.secondary : spec.primary}
              roughness={0.26}
              metalness={0.18}
              clearcoat={0.45}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial
              color={idx <= 1 ? spec.accent : spec.metal}
              metalness={0.7}
              roughness={0.25}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      ))}
      <mesh ref={orbRef} position={[0, 0.98, 0.25]}>
        <octahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color={spec.accent} metalness={0.82} roughness={0.2} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

function NavigationAperture({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const paletteRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!paletteRef.current || paused || reducedMotion) return;
    paletteRef.current.position.z = 0.42 + Math.sin(state.clock.elapsedTime * 1.3) * 0.08;
  });

  return (
    <group rotation={[0.2, -0.4, 0.05]}>
      <mesh position={[-0.78, 0, -0.15]} castShadow>
        <boxGeometry args={[0.56, 1.72, 0.24]} />
        <meshStandardMaterial color={spec.metal} roughness={0.32} metalness={0.55} wireframe={wireframe} />
      </mesh>
      <mesh position={[0.38, 0, -0.15]} receiveShadow>
        <boxGeometry args={[1.48, 1.72, 0.14]} />
        <meshPhysicalMaterial color={spec.primary} roughness={0.3} metalness={0.15} wireframe={wireframe} />
      </mesh>
      <group ref={paletteRef} position={[0.1, 0.18, 0.42]}>
        <mesh castShadow>
          <boxGeometry args={[1.54, 0.66, 0.14]} />
          <meshPhysicalMaterial
            color={spec.secondary}
            roughness={0.18}
            metalness={0.12}
            clearcoat={0.65}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 0.1, 0.1]}>
          <boxGeometry args={[1.18, 0.14, 0.06]} />
          <meshStandardMaterial color={spec.accent} metalness={0.65} roughness={0.24} wireframe={wireframe} />
        </mesh>
      </group>
    </group>
  );
}

function AccessibilityCalipers({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!coreRef.current || paused || reducedMotion) return;
    coreRef.current.rotation.y += delta * 0.45;
    coreRef.current.rotation.x += delta * 0.2;
  });

  const rings = [1.32, 0.96, 0.62];
  return (
    <group rotation={[-0.25, 0.3, 0.12]}>
      {rings.map((radius, idx) => (
        <mesh key={idx} rotation={[idx * 0.32, idx * 0.25, 0]}>
          <torusGeometry args={[radius, 0.045, 20, 72]} />
          <meshStandardMaterial
            color={idx === 1 ? spec.accent : spec.primary}
            metalness={0.68}
            roughness={0.26}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      <mesh ref={coreRef} castShadow>
        <octahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color={spec.secondary} metalness={0.78} roughness={0.22} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

function MotionSpringRibbon({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const count = 24;

  useFrame((state) => {
    if (!groupRef.current || paused || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((node, idx) => {
      const phase = idx * 0.34 - t * 2.1;
      node.position.y = Math.sin(phase) * 0.52;
      node.rotation.z = Math.cos(phase) * 0.45;
    });
  });

  return (
    <group rotation={[0.25, -0.38, -0.08]}>
      <group ref={groupRef}>
        {Array.from({ length: count }, (_, idx) => {
          const x = -1.35 + (idx / (count - 1)) * 2.7;
          const y = Math.sin(idx * 0.34) * 0.52;
          const highlight = idx % 6 === 0;
          return (
            <mesh key={idx} position={[x, y, 0]} castShadow>
              <boxGeometry args={[0.08, 0.92, 0.48]} />
              <meshStandardMaterial
                color={highlight ? spec.accent : spec.primary}
                roughness={0.28}
                metalness={highlight ? 0.68 : 0.24}
                wireframe={wireframe}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function UxWritingMeasure({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const archRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!archRef.current || paused || reducedMotion) return;
    archRef.current.position.y = 0.58 + Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
  });

  return (
    <group rotation={[0.22, -0.4, 0.05]}>
      {[-0.68, 0.68].map((x, idx) => (
        <mesh key={idx} position={[x, -0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 1.32, 0.24]} />
          <meshStandardMaterial
            color={idx === 0 ? spec.primary : spec.secondary}
            roughness={0.3}
            metalness={0.2}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.82, 0]} receiveShadow>
        <boxGeometry args={[2.45, 0.14, 0.9]} />
        <meshStandardMaterial color={spec.metal} metalness={0.72} roughness={0.28} wireframe={wireframe} />
      </mesh>
      <mesh ref={archRef} position={[0, 0.58, 0]}>
        <torusGeometry args={[0.78, 0.065, 18, 48, Math.PI]} />
        <meshStandardMaterial color={spec.accent} metalness={0.76} roughness={0.22} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

function AiOrbitalGate({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const orbitRef = useRef<THREE.Group>(null);
  const tokens = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return [Math.cos(a) * 1.25, Math.sin(a) * 0.45, Math.sin(a) * 1.25] as [number, number, number];
      }),
    [],
  );

  useFrame((_, delta) => {
    if (!orbitRef.current || paused || reducedMotion) return;
    orbitRef.current.rotation.y += delta * 0.48;
  });

  return (
    <group rotation={[0.18, -0.24, 0.08]}>
      <mesh castShadow>
        <boxGeometry args={[0.92, 1.28, 0.16]} />
        <meshPhysicalMaterial
          color={spec.secondary}
          roughness={0.15}
          metalness={0.12}
          transmission={wireframe ? 0 : 0.42}
          thickness={0.6}
          wireframe={wireframe}
        />
      </mesh>
      <group ref={orbitRef}>
        <mesh rotation={[Math.PI / 2.7, 0.35, 0]}>
          <torusGeometry args={[1.28, 0.04, 16, 64]} />
          <meshStandardMaterial color={spec.metal} metalness={0.76} roughness={0.24} wireframe={wireframe} />
        </mesh>
        {tokens.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? spec.accent : spec.primary}
              metalness={0.55}
              roughness={0.25}
              wireframe={wireframe}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function HandoffBridge({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const bridgeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!bridgeRef.current || paused || reducedMotion) return;
    bridgeRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
  });

  return (
    <group rotation={[0.24, -0.45, 0.05]}>
      <mesh position={[-0.86, 0, 0]} castShadow>
        <boxGeometry args={[0.84, 1.44, 0.16]} />
        <meshPhysicalMaterial color={spec.secondary} roughness={0.2} metalness={0.12} clearcoat={0.55} wireframe={wireframe} />
      </mesh>
      <mesh position={[0.86, 0, 0]} castShadow>
        <boxGeometry args={[0.84, 1.44, 0.16]} />
        <meshStandardMaterial color={spec.metal} roughness={0.34} metalness={0.62} wireframe={wireframe} />
      </mesh>
      <group ref={bridgeRef}>
        {[-0.38, 0, 0.38].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 1.05, 16]} />
            <meshStandardMaterial color={spec.accent} metalness={0.8} roughness={0.22} wireframe={wireframe} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function AuditLoupe({ spec, wireframe, paused, reducedMotion }: SubSceneProps) {
  const loupeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!loupeRef.current || paused || reducedMotion) return;
    const t = state.clock.elapsedTime;
    loupeRef.current.position.x = 0.25 + Math.sin(t * 1.1) * 0.22;
    loupeRef.current.position.y = 0.2 + Math.cos(t * 1.1) * 0.12;
  });

  return (
    <group rotation={[0.28, -0.38, 0.08]}>
      {[-0.45, 0, 0.45].map((y, idx) => (
        <mesh key={idx} position={[-0.22, y, -0.18]} castShadow>
          <boxGeometry args={[1.45, 0.26, 0.16]} />
          <meshStandardMaterial
            color={idx === 2 ? spec.accent : spec.primary}
            roughness={0.32}
            metalness={0.24}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      <group ref={loupeRef} position={[0.25, 0.2, 0.36]} rotation={[0.15, -0.2, -0.45]}>
        <mesh>
          <torusGeometry args={[0.62, 0.07, 20, 64]} />
          <meshStandardMaterial color={spec.metal} metalness={0.84} roughness={0.22} wireframe={wireframe} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.04, 36]} />
          <meshPhysicalMaterial
            color={spec.secondary}
            roughness={0.08}
            metalness={0.05}
            transmission={wireframe ? 0 : 0.72}
            thickness={0.4}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, -0.92, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.65, 16]} />
          <meshStandardMaterial color={spec.accent} metalness={0.78} roughness={0.26} wireframe={wireframe} />
        </mesh>
      </group>
    </group>
  );
}

const SCULPTURES: Record<string, (props: SubSceneProps) => React.JSX.Element> = {
  'design-system': RadialDesignSystem,
  components: ComponentStack,
  layout: BentoLayoutGrid,
  'data-views': DataStrata,
  forms: WizardConduit,
  navigation: NavigationAperture,
  accessibility: AccessibilityCalipers,
  motion: MotionSpringRibbon,
  'ux-writing': UxWritingMeasure,
  'ai-patterns': AiOrbitalGate,
  handoff: HandoffBridge,
  'ux-audit': AuditLoupe,
};

export function DisciplineSculptures({
  category,
  wireframe,
  paused,
  reducedMotion,
  scrollProgressRef,
}: SculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.86);
  const spec = getDisciplineSpec(category);
  const ActiveSculpture = SCULPTURES[category] || RadialDesignSystem;

  useEffect(() => {
    scaleRef.current = reducedMotion ? 1 : 0.86;
  }, [category, reducedMotion]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const dampSpeed = Math.min(1, delta * 7.5);
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, dampSpeed);
    rootRef.current.scale.setScalar(scaleRef.current);

    if (!paused && !reducedMotion) {
      const targetRotX = state.pointer.y * 0.18 + scrollProgressRef.current * 0.25;
      const targetRotY = state.pointer.x * 0.28;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dampSpeed);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dampSpeed);
      rootRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.05;
    } else {
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, dampSpeed);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, 0, dampSpeed);
      rootRef.current.position.y = 0;
    }
  });

  return (
    <group ref={rootRef}>
      <ActiveSculpture spec={spec} wireframe={wireframe} paused={paused} reducedMotion={reducedMotion} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.26, 0]}>
        <ringGeometry args={[1.64, 1.67, 72]} />
        <meshBasicMaterial color={spec.accent} transparent opacity={0.34} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
