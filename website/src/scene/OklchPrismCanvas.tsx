import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export interface OklchPrismProps {
  canvasHex: string;
  surfaceHex: string;
  accentHex: string;
  fgHex: string;
  borderHex: string;
  reducedMotion: boolean;
}

function MaterialSwatchMesh({
  canvasHex,
  surfaceHex,
  accentHex,
  fgHex,
  borderHex,
  reducedMotion,
}: OklchPrismProps) {
  const outerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRef.current) outerRef.current.rotation.y += delta * 0.35;
    if (ringRef.current) ringRef.current.rotation.z -= delta * 0.25;
  });

  return (
    <group ref={outerRef}>
      <mesh castShadow receiveShadow>
        <icosahedronGeometry args={[0.74, 2]} />
        <meshPhysicalMaterial
          color={accentHex}
          roughness={0.22}
          metalness={0.18}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.8, 0.28, 0]}>
        <torusGeometry args={[1.18, 0.085, 22, 64]} />
        <meshStandardMaterial color={surfaceHex} roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 3.1, -0.35, 0]}>
        <torusGeometry args={[1.42, 0.032, 16, 64]} />
        <meshStandardMaterial color={borderHex} roughness={0.35} metalness={0.68} />
      </mesh>
      <mesh position={[0, -1.04, 0]}>
        <cylinderGeometry args={[1.08, 1.12, 0.08, 48]} />
        <meshStandardMaterial color={canvasHex} roughness={0.55} metalness={0.12} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color={fgHex} roughness={0.28} metalness={0.45} />
      </mesh>
    </group>
  );
}

export default function OklchPrismCanvas(props: OklchPrismProps) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.42, 4.75], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.7} color="#fff7ec" />
      <directionalLight position={[-3, -2, -3]} intensity={0.7} color={props.accentHex} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={1.9} position={[2, 4, 3]} scale={[4, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.9} position={[-3, 1, -2]} scale={[4, 2, 1]} color={props.accentHex} />
      </Environment>
      <MaterialSwatchMesh {...props} />
      <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.07} />
    </Canvas>
  );
}
