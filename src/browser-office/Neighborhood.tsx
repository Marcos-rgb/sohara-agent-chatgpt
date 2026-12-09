import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, useEffect, useRef, type ReactNode } from 'react';
import type { Group, OrthographicCamera } from 'three';
import { detectWebGL } from '../office/webgl.ts';
import type { ChatHouse } from '../../extensions/chatgpt-browser/presence.js';

export type Lot = ChatHouse & { active: boolean };
const roofs = ['#8c72c4', '#4d80a9', '#b96660', '#628d7e'];
const webgl = detectWebGL();

function Resident({ active, reduced }: { active: boolean; reduced: boolean }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }, dt) => {
    if (!group.current) return;
    const person = group.current;
    const destination = active ? 1.28 : 0.23;
    person.position.z = reduced ? destination : person.position.z + (destination - person.position.z) * Math.min(dt * 6, 1);
    person.position.y = !reduced && active ? Math.sin(clock.getElapsedTime() * 6) * 0.025 : 0;
    person.visible = active || person.position.z > 0.74;
  });
  return (
    <group ref={group} position={[0, 0, active ? 1.28 : 0.23]} visible={active}>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color="#ffe0b8" />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <capsuleGeometry args={[0.115, 0.17, 4, 12]} />
        <meshStandardMaterial color="#a9b7ff" />
      </mesh>
    </group>
  );
}

function Home({ lot, index, reduced }: { lot: Lot; index: number; reduced: boolean }) {
  const x = (index % 3 - 1) * 2.55;
  const z = (Math.floor(index / 3) - 1) * 2.75;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, -0.095, 0.18]}>
        <boxGeometry args={[2.18, 0.16, 2.38]} />
        <meshStandardMaterial color="#31534e" />
      </mesh>
      <mesh position={[0, -0.005, 1.06]}>
        <boxGeometry args={[0.55, 0.06, 0.97]} />
        <meshStandardMaterial color="#adb3ad" />
      </mesh>
      <mesh position={[0, 0.53, 0]}>
        <boxGeometry args={[1.35, 1.07, 1.34]} />
        <meshStandardMaterial color="#dacebc" />
      </mesh>
      <mesh position={[0, 1.25, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.15, 0.69, 4]} />
        <meshStandardMaterial color={roofs[(lot.number - 1) % roofs.length]} />
      </mesh>
      <mesh position={[0, 0.3, 0.679]}>
        <boxGeometry args={[0.36, 0.61, 0.027]} />
        <meshStandardMaterial color="#38384c" />
      </mesh>
      {[-0.46, 0.46].map((p) => (
        <mesh key={p} position={[p, 0.63, 0.68]}>
          <boxGeometry args={[0.24, 0.29, 0.028]} />
          <meshStandardMaterial color={lot.active ? '#4e617e' : '#ffd99c'} emissive={lot.active ? '#252433' : '#b7742a'} emissiveIntensity={lot.active ? 0.2 : 0.45} />
        </mesh>
      ))}
      <Resident active={lot.active} reduced={reduced} />
    </group>
  );
}

function FitNeighborhood() {
  const { camera, size } = useThree();
  useEffect(() => {
    const orthographic = camera as OrthographicCamera;
    orthographic.zoom = Math.min(size.width / 14, size.height / 12);
    orthographic.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function SceneUnavailable() {
  return <p className="scene-empty">A cena 3D está indisponível. As casinhas continuam acessíveis na lista.</p>;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <SceneUnavailable /> : this.props.children;
  }
}

export function Neighborhood({ lots }: { lots: Lot[] }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!webgl) return <SceneUnavailable />;
  return (
    <SceneBoundary>
      <Canvas orthographic fallback={<SceneUnavailable />} dpr={[1, 1.5]} camera={{ position: [10, 12, 12], zoom: 47, near: 0.1, far: 90 }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        <FitNeighborhood />
        <color attach="background" args={['#121a2e']} />
        <ambientLight intensity={1.25} />
        <directionalLight position={[-3, 8, 5]} intensity={2.1} color="#ffdfbd" />
        <mesh position={[0, -0.23, 0.25]}>
          <boxGeometry args={[8.25, 0.24, 8.75]} />
          <meshStandardMaterial color="#233638" />
        </mesh>
        {lots.map((lot, index) => <Home key={lot.id} lot={lot} index={index} reduced={reduced} />)}
      </Canvas>
    </SceneBoundary>
  );
}
