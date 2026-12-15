import { type MutableRefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, Sparkles } from '@react-three/drei';
import { DisciplineSculptures } from './DisciplineSculptures';
import { getDisciplineSpec } from './disciplineThemes';

interface AtelierCanvasProps {
  category: string;
  wireframe: boolean;
  paused: boolean;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
  onContextLost: () => void;
}

export default function AtelierCanvas({
  category,
  wireframe,
  paused,
  reducedMotion,
  scrollProgressRef,
  onContextLost,
}: AtelierCanvasProps) {
  const spec = getDisciplineSpec(category);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 5.25], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onContextLost();
          },
          false,
        );
      }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={1.75} color="#fff2e2" castShadow />
      <directionalLight position={[-4, -2, -3]} intensity={0.75} color={spec.primary} />
      <pointLight position={[0, 2.6, 2.5]} intensity={1.15} color={spec.accent} />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.1} position={[3, 4, 3]} scale={[5, 2, 1]} color="#ffe9d6" />
        <Lightformer form="rect" intensity={1.1} position={[-4, 1, -3]} scale={[6, 3, 1]} color={spec.primary} />
        <Lightformer form="ring" intensity={0.9} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={6} color="#ffffff" />
      </Environment>

      <DisciplineSculptures
        category={category}
        wireframe={wireframe}
        paused={paused}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />

      {!paused && !reducedMotion && (
        <Sparkles count={24} scale={[4.4, 3.2, 4.4]} size={1.6} speed={0.24} opacity={0.45} color={spec.accent} />
      )}

      <ContactShadows position={[0, -1.48, 0]} opacity={0.42} scale={6.5} blur={2.4} far={3.6} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={!paused && !reducedMotion}
        autoRotateSpeed={0.85}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.65}
      />
    </Canvas>
  );
}
