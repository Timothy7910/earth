"use client";

import { Html, OrbitControls, Stars, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, Group, Vector3 } from "three";
import { latLngToVector3, surfaceQuaternion } from "@/lib/geo";
import type { Capital } from "@/data/capitals";

type CapitalSceneProps = {
  capitals: Capital[];
  filteredIds: Set<string>;
  focusedCapitalId: string | null;
  onSelectCapital: (capital: Capital) => void;
  onResetFocus: () => void;
};

const EARTH_RADIUS = 2.45;

export function CapitalScene({
  capitals,
  filteredIds,
  focusedCapitalId,
  onSelectCapital,
  onResetFocus,
}: CapitalSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.8, 7.2], fov: 48, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      className="absolute inset-0"
      onPointerMissed={onResetFocus}
    >
      <color attach="background" args={["#020617"]} />
      <fog attach="fog" args={["#020617", 8, 18]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 2.6, 4]} intensity={2.3} color="#e0f2fe" />
      <pointLight position={[-4, -2, -3]} intensity={1.5} color="#fbbf24" />

      <Suspense fallback={null}>
        <Stars radius={70} depth={36} count={2200} factor={3.8} saturation={0} fade speed={0.45} />
        <Earth />
        <Atmosphere />
        <CapitalCameraRig capitals={capitals} focusedCapitalId={focusedCapitalId} />
        <group>
          {capitals.map((capital) => (
            <CapitalLandmark
              key={capital.id}
              capital={capital}
              isFiltered={filteredIds.has(capital.id)}
              isFocused={focusedCapitalId === capital.id}
              onSelect={onSelectCapital}
            />
          ))}
        </group>
      </Suspense>

      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.25}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.45}
        zoomSpeed={0.65}
        minDistance={3.5}
        maxDistance={10}
      />
    </Canvas>
  );
}

function Earth() {
  const texture = useTexture("/textures/land_ocean_ice_cloud_2048.jpg");

  return (
    <group>
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
        <meshStandardMaterial
          map={texture}
          color="#ffffff"
          metalness={0.08}
          roughness={0.82}
          emissive="#020617"
          emissiveIntensity={0.18}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS + 0.006, 96, 96]} />
        <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.08} />
      </mesh>
    </group>
  );
}

function Atmosphere() {
  return (
    <mesh scale={1.055}>
      <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
      <meshBasicMaterial
        color="#38bdf8"
        transparent
        opacity={0.12}
        blending={AdditiveBlending}
        side={2}
        depthWrite={false}
      />
    </mesh>
  );
}

type CapitalLandmarkProps = {
  capital: Capital;
  isFiltered: boolean;
  isFocused: boolean;
  onSelect: (capital: Capital) => void;
};

function CapitalLandmark({ capital, isFiltered, isFocused, onSelect }: CapitalLandmarkProps) {
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const position = useMemo(
    () => latLngToVector3(capital.latitude, capital.longitude, EARTH_RADIUS + 0.08),
    [capital.latitude, capital.longitude],
  );
  const quaternion = useMemo(() => surfaceQuaternion(position), [position]);
  const targetScale = isFocused ? 1.45 : hovered ? 1.2 : 1;
  const activeOpacity = isFiltered ? 1 : 0.22;
  const markerColor = isFocused ? "#fef08a" : isFiltered ? "#67e8f9" : "#64748b";
  const canLoadModel = capital.modelPath?.includes("/installed/") ?? false;

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), 1 - Math.pow(0.001, delta));
  });

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onSelect(capital);
  }

  return (
    <group
      ref={groupRef}
      position={position}
      quaternion={quaternion}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0.075, 0]}>
        <coneGeometry args={[0.045, 0.16, 18]} />
        <meshStandardMaterial color={markerColor} emissive={markerColor} emissiveIntensity={0.85} transparent opacity={activeOpacity} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.055, 20, 20]} />
        <meshStandardMaterial color={markerColor} emissive={markerColor} emissiveIntensity={1.25} transparent opacity={activeOpacity} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.075, 0.115, 32]} />
        <meshBasicMaterial color={markerColor} transparent opacity={isFocused || hovered ? 0.55 : 0.22 * activeOpacity} />
      </mesh>
      {hovered && !isFocused ? (
        <Html position={[0, 0.36, 0]} center distanceFactor={8} occlude>
          <div className="whitespace-nowrap rounded-md border border-cyan-200/30 bg-slate-950/80 px-3 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md">
            {capital.country} · {capital.capital}
          </div>
        </Html>
      ) : null}
      {capital.modelPath && canLoadModel ? <CapitalGltfModel path={capital.modelPath} opacity={activeOpacity} /> : null}
    </group>
  );
}

function CapitalGltfModel({ path, opacity }: { path: string; opacity: number }) {
  const gltf = useGLTF(path);

  return (
    <primitive
      object={gltf.scene.clone()}
      position={[0, 0.22, 0]}
      scale={0.035 * opacity}
    />
  );
}

function CapitalCameraRig({
  capitals,
  focusedCapitalId,
}: {
  capitals: Capital[];
  focusedCapitalId: string | null;
}) {
  const { camera, controls } = useThree();
  const selectedCapital = capitals.find((capital) => capital.id === focusedCapitalId);

  useEffect(() => {
    const orbit = controls as { target?: Vector3; update?: () => void } | null;
    const target = selectedCapital
      ? latLngToVector3(selectedCapital.latitude, selectedCapital.longitude, EARTH_RADIUS)
      : new Vector3(0, 0, 0);
    const direction = selectedCapital ? target.clone().normalize() : new Vector3(0, 0.12, 1).normalize();
    const destination = selectedCapital ? direction.multiplyScalar(4.35) : new Vector3(0, 0.8, 7.2);
    const state = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: orbit?.target?.x ?? 0,
      ty: orbit?.target?.y ?? 0,
      tz: orbit?.target?.z ?? 0,
    };

    const tween = gsap.to(state, {
      px: destination.x,
      py: destination.y + (selectedCapital ? 0.38 : 0),
      pz: destination.z,
      tx: target.x,
      ty: target.y,
      tz: target.z,
      duration: selectedCapital ? 1.2 : 1,
      ease: "power3.inOut",
      onUpdate: () => {
        camera.position.set(state.px, state.py, state.pz);
        orbit?.target?.set(state.tx, state.ty, state.tz);
        orbit?.update?.();
      },
    });

    return () => {
      tween.kill();
    };
  }, [camera, controls, selectedCapital]);

  return null;
}
