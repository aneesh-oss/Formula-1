"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  Camera,
  Compass,
  Cpu,
  Eye,
  Flame,
  Gauge,
  Layers,
  Maximize2,
  RotateCcw,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";

interface F1ShowroomProps {
  driver?: string;
  team?: string;
  teamColor?: string;
}

// Preset Camera View Angles calibrated to authentic 5.2m single-seater geometry
const CAMERA_PRESETS = {
  HERO: { position: [4.5, 2.0, 4.2] as [number, number, number], target: [0, 0.4, 0] as [number, number, number], label: "HERO ORBIT" },
  FRONT: { position: [0.0, 1.0, 4.8] as [number, number, number], target: [0, 0.4, 0] as [number, number, number], label: "FRONT WING" },
  SIDE: { position: [5.5, 1.1, 0.0] as [number, number, number], target: [0, 0.4, 0] as [number, number, number], label: "SIDE PROFILE" },
  CHASE: { position: [0.0, 1.8, -4.8] as [number, number, number], target: [0, 0.5, 0] as [number, number, number], label: "CHASE CAM" },
  COCKPIT: { position: [0.0, 1.05, 0.1] as [number, number, number], target: [0, 0.6, 2.2] as [number, number, number], label: "COCKPIT POV" },
};

// 3D Model Loader with Auto-Scaling & Realistic Motorsport Shader Materials
function F1CarModel({
  liveryColor,
  isRevving,
}: {
  liveryColor: string;
  isRevving: boolean;
}) {
  const { scene } = useGLTF("/models/f1_car.glb");
  const modelRef = useRef<THREE.Group>(null);
  const [isCalibrated, setIsCalibrated] = useState(false);

  // Auto-calibrate model bounding box, center coordinates, and apply authentic livery shaders
  useEffect(() => {
    if (!scene) return;

    // Calculate actual bounds of raw geometry
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Scale model to standard 5.2m F1 regulation length
    const maxDimension = Math.max(size.x, size.y, size.z);
    const scaleFactor = maxDimension > 0 ? 5.2 / maxDimension : 1.0;

    scene.scale.setScalar(scaleFactor);

    // Center model at world origin [0, 0, 0] and place tyre contact patches on turntable floor
    scene.position.x = -center.x * scaleFactor;
    scene.position.y = -box.min.y * scaleFactor - 0.25;
    scene.position.z = -center.z * scaleFactor;

    // Apply high-fidelity metallic automotive livery & carbon materials
    const liveryThreeColor = new THREE.Color(liveryColor);
    const carbonColor = new THREE.Color("#141820");
    const tyreColor = new THREE.Color("#121214");

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial) {
              const name = (m.name || mesh.name || "").toLowerCase();

              // Main bodywork paint & aero wings -> apply team livery
              if (
                name.includes("paint") ||
                name.includes("color") ||
                name.includes("halo") ||
                name.includes("wing") ||
                name.includes("sidepod")
              ) {
                m.color.copy(liveryThreeColor);
                m.metalness = 0.75;
                m.roughness = 0.22;
                m.envMapIntensity = 2.0;
              }
              // Carbon fiber undertray, floor, and suspension wishbones
              else if (name.includes("carbon") || name.includes("diffuser") || name.includes("suspension")) {
                m.color.copy(carbonColor);
                m.metalness = 0.45;
                m.roughness = 0.55;
              }
              // Pirelli racing slick tyres
              else if (name.includes("tyre") || name.includes("tread") || name.includes("wheel") || name.includes("sidewall")) {
                m.color.copy(tyreColor);
                m.metalness = 0.1;
                m.roughness = 0.85;
              }
              // General dark parts -> ensure they are not pitch black against dark background
              else if (m.color.r < 0.15 && m.color.g < 0.15 && m.color.b < 0.15) {
                m.color.setRGB(0.28, 0.32, 0.38);
                m.metalness = 0.6;
                m.roughness = 0.35;
              }

              m.needsUpdate = true;
            }
          });
        }
      }
    });

    setIsCalibrated(true);
  }, [scene, liveryColor]);

  // High-frequency engine rev vibration at 15,000 RPM
  useFrame((state) => {
    if (!modelRef.current) return;
    const t = state.clock.getElapsedTime();
    if (isRevving) {
      modelRef.current.position.y = Math.sin(t * 50) * 0.004;
    } else {
      modelRef.current.position.y = Math.sin(t * 1.5) * 0.003;
    }
  });

  return (
    <group ref={modelRef}>
      <primitive object={scene} />
    </group>
  );
}

// Pre-load glb asset
useGLTF.preload("/models/f1_car.glb");

export default function F1Showroom3D({
  driver = "HAM",
  team = "Ferrari",
  teamColor = "#e10600",
}: F1ShowroomProps) {
  const [activePreset, setActivePreset] = useState<keyof typeof CAMERA_PRESETS>("HERO");
  const [activeLivery, setActiveLivery] = useState<string>(teamColor);
  const [isRevving, setIsRevving] = useState<boolean>(false);
  const [rpm, setRpm] = useState<number>(11400);
  const [gear, setGear] = useState<number>(7);
  const [drsOpen, setDrsOpen] = useState<boolean>(true);
  const controlsRef = useRef<any>(null);

  const liveries = [
    { name: "Ferrari Rosso Corsa", color: "#e10600" },
    { name: "Mercedes Petronas", color: "#00d2be" },
    { name: "McLaren Papaya", color: "#ff8000" },
    { name: "Cadillac Gold", color: "#f59e0b" },
    { name: "Red Bull Navy", color: "#0600ef" },
  ];

  // Dynamic Camera position transition when preset button clicked
  const handlePresetSelect = (key: keyof typeof CAMERA_PRESETS) => {
    setActivePreset(key);
    const preset = CAMERA_PRESETS[key];
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  // Simulated engine revving on click/hold
  useEffect(() => {
    let interval: any;
    if (isRevving) {
      interval = setInterval(() => {
        setRpm(14200 + Math.floor(Math.random() * 800));
        setGear(8);
      }, 70);
    } else {
      setRpm(11400);
      setGear(7);
    }
    return () => clearInterval(interval);
  }, [isRevving]);

  return (
    <div className="relative flex flex-col h-[540px] w-full rounded-2xl border border-[#232938] bg-gradient-to-b from-[#0b0e14] via-[#07090e] to-black shadow-2xl overflow-hidden font-mono">
      {/* Top Header Overlay: Telemetry HUD */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div>
          <div className="flex items-center space-x-2">
            <span
              className="h-2.5 w-2.5 rounded-full animate-ping"
              style={{ backgroundColor: activeLivery }}
            />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#00f0ff]">
              AUTHENTIC 3D VEHICLE INSPECTION • 2026 SINGLE-SEATER
            </span>
          </div>
          <h2 className="text-lg font-black text-white uppercase font-sans tracking-tight mt-0.5">
            FIA Formula 1 World Championship Spec // /models/f1_car.glb
          </h2>
        </div>

        {/* Camera Preset Buttons */}
        <div className="pointer-events-auto flex items-center space-x-1.5 p-1 rounded-xl bg-[#0d1017]/90 backdrop-blur-md border border-[#1f2638] text-xs">
          {(Object.keys(CAMERA_PRESETS) as Array<keyof typeof CAMERA_PRESETS>).map((key) => (
            <button
              key={key}
              onClick={() => handlePresetSelect(key)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                activePreset === key
                  ? "bg-[#00f0ff] text-black shadow-md font-black"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="relative h-full w-full">
        <Canvas
          camera={{
            position: [4.5, 2.0, 4.2],
            fov: 42,
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* Studio Showroom Lighting Rig */}
          <ambientLight intensity={1.2} />
          <directionalLight
            position={[10, 15, 8]}
            intensity={3.2}
            castShadow
          />
          <directionalLight position={[-10, 10, -8]} intensity={1.8} />
          {/* Neon Underglow Ambient matching Constructor Livery */}
          <pointLight
            position={[0, 0.4, 0]}
            color={activeLivery}
            intensity={6.0}
            distance={8}
          />

          <Suspense
            fallback={
              <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[4.5, 0.8, 1.8]} />
                <meshStandardMaterial color="#1a2333" wireframe />
              </mesh>
            }
          >
            <F1CarModel liveryColor={activeLivery} isRevving={isRevving} />

            {/* Studio Turntable Ground Mirror & Shadow */}
            <ContactShadows
              position={[0, -0.26, 0]}
              opacity={0.8}
              scale={14}
              blur={2.0}
              far={5}
              color="#000000"
            />

            {/* Circular Illuminated Pit Stage Grid */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.265, 0]}>
              <ringGeometry args={[3.2, 3.26, 64]} />
              <meshBasicMaterial color={activeLivery} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.266, 0]}>
              <circleGeometry args={[4.8, 64]} />
              <meshStandardMaterial color="#0a0d14" roughness={0.3} metalness={0.7} />
            </mesh>
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.06}
            maxPolarAngle={Math.PI / 2 - 0.02}
            minDistance={2.5}
            maxDistance={12.0}
            target={[0, 0.4, 0]}
          />
        </Canvas>
      </div>

      {/* Bottom Cockpit Telemetry Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Real-Time Cockpit Engine Dial: RPM & Gear */}
        <div className="pointer-events-auto flex items-center space-x-3 p-2.5 rounded-xl bg-[#0b0e14]/90 backdrop-blur-md border border-[#1f2638] text-xs">
          {/* Big Gear Indicator */}
          <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-[#121620] border border-[#263147]">
            <span className="text-[9px] text-gray-500 font-bold uppercase">GEAR</span>
            <span className="text-2xl font-black text-[#00f0ff]">{gear}</span>
          </div>

          {/* RPM Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-gray-400">ENGINE SPEED</span>
              <span className={`font-black ${rpm > 14000 ? "text-red-500 animate-pulse" : "text-white"}`}>
                {rpm.toLocaleString()} RPM
              </span>
            </div>
            {/* Multi-Segment Shift Light Bar */}
            <div className="flex space-x-1">
              {[...Array(15)].map((_, i) => {
                const active = i < Math.round((rpm / 15000) * 15);
                const isRed = i >= 12;
                return (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-sm transition-colors ${
                      active
                        ? isRed
                          ? "bg-red-500 shadow-[0_0_6px_#ef4444]"
                          : "bg-emerald-400 shadow-[0_0_4px_#34d399]"
                        : "bg-[#18202d]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Rev Engine Trigger */}
          <button
            onMouseDown={() => setIsRevving(true)}
            onMouseUp={() => setIsRevving(false)}
            onTouchStart={() => setIsRevving(true)}
            onTouchEnd={() => setIsRevving(false)}
            className={`px-3 py-2 rounded-lg font-bold border transition-all select-none ${
              isRevving
                ? "bg-red-600 text-white border-red-400 shadow-[0_0_15px_#dc2626]"
                : "bg-[#161c27] text-gray-300 border-[#2d3a4f] hover:text-white"
            }`}
          >
            <Flame className="h-4 w-4 inline mr-1 text-amber-400" />
            <span>HOLD TO REV (15k RPM)</span>
          </button>
        </div>

        {/* DRS & ERS Status Badge */}
        <div className="pointer-events-auto flex items-center space-x-2">
          <button
            onClick={() => setDrsOpen(!drsOpen)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
              drsOpen
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-lg"
                : "bg-[#121620] border-[#232938] text-gray-500"
            }`}
          >
            <Zap className="h-3.5 w-3.5 inline mr-1 text-emerald-400" />
            <span>DRS {drsOpen ? "DEPLOYED • 354 KM/H" : "CLOSED"}</span>
          </button>

          {/* Livery Switcher Dropdown */}
          <div className="flex items-center space-x-1 p-1 bg-[#0b0e14]/90 backdrop-blur-md rounded-xl border border-[#1f2638]">
            {liveries.map((l) => (
              <button
                key={l.name}
                onClick={() => setActiveLivery(l.color)}
                title={l.name}
                className={`w-6 h-6 rounded-lg border transition-transform ${
                  activeLivery === l.color ? "scale-110 border-white shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                }`}
                style={{ backgroundColor: l.color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
  team = "Ferrari",
  teamColor = "#e10600",
}: F1ShowroomProps) {
  const [activePreset, setActivePreset] = useState<keyof typeof CAMERA_PRESETS>("HERO");
  const [activeLivery, setActiveLivery] = useState<string>(teamColor);
  const [isRevving, setIsRevving] = useState<boolean>(false);
  const [rpm, setRpm] = useState<number>(11400);
  const [gear, setGear] = useState<number>(7);
  const [drsOpen, setDrsOpen] = useState<boolean>(true);
  const controlsRef = useRef<any>(null);

  const liveries = [
    { name: "Ferrari Rosso Corsa", color: "#e10600" },
    { name: "Mercedes Petronas", color: "#00d2be" },
    { name: "McLaren Papaya", color: "#ff8000" },
    { name: "Cadillac Gold", color: "#f59e0b" },
    { name: "Red Bull Navy", color: "#0600ef" },
  ];

  // Dynamic Camera position transition when preset button clicked
  const handlePresetSelect = (key: keyof typeof CAMERA_PRESETS) => {
    setActivePreset(key);
    const preset = CAMERA_PRESETS[key];
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  // Simulated engine revving on space / button
  useEffect(() => {
    let interval: any;
    if (isRevving) {
      interval = setInterval(() => {
        setRpm(14200 + Math.floor(Math.random() * 800));
        setGear(8);
      }, 80);
    } else {
      setRpm(11400);
      setGear(7);
    }
    return () => clearInterval(interval);
  }, [isRevving]);

  return (
    <div className="relative flex flex-col h-[540px] w-full rounded-2xl border border-[#232938] bg-[#07090e] shadow-2xl overflow-hidden font-mono">
      {/* Top Header Overlay: Telemetry HUD */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div>
          <div className="flex items-center space-x-2">
            <span
              className="h-2.5 w-2.5 rounded-full animate-ping"
              style={{ backgroundColor: activeLivery }}
            />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#00f0ff]">
              AUTHENTIC 3D VEHICLE INSPECTION • 2026 SINGLE-SEATER
            </span>
          </div>
          <h2 className="text-lg font-black text-white uppercase font-sans tracking-tight mt-0.5">
            FIA Formula 1 World Championship Spec // /models/f1_car.glb
          </h2>
        </div>

        {/* Camera Preset Buttons */}
        <div className="pointer-events-auto flex items-center space-x-1.5 p-1 rounded-xl bg-[#0d1017]/90 backdrop-blur-md border border-[#1f2638] text-xs">
          {(Object.keys(CAMERA_PRESETS) as Array<keyof typeof CAMERA_PRESETS>).map((key) => (
            <button
              key={key}
              onClick={() => handlePresetSelect(key)}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                activePreset === key
                  ? "bg-[#00f0ff] text-black shadow-md font-black"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="relative h-full w-full">
        <Canvas
          camera={{
            position: [4.8, 1.9, 4.8],
            fov: 42,
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* Studio Showroom Lighting Rig */}
          <ambientLight intensity={0.8} />
          <directionalLight
            position={[10, 15, 10]}
            intensity={2.8}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-10, 10, -5]} intensity={1.5} />
          {/* Underglow Accent Light matching Constructor Livery */}
          <pointLight
            position={[0, -0.1, 0]}
            color={activeLivery}
            intensity={4.5}
            distance={5}
          />
          <spotLight
            position={[0, 12, 0]}
            intensity={2.5}
            angle={0.6}
            penumbra={0.8}
            color="#ffffff"
          />

          <Suspense
            fallback={
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[3, 0.6, 1.2]} />
                <meshStandardMaterial color="#1a2333" wireframe />
              </mesh>
            }
          >
            <F1CarModel liveryColor={activeLivery} isRevving={isRevving} />

            {/* Studio Turntable Ground Mirror & Shadow */}
            <ContactShadows
              position={[0, -0.26, 0]}
              opacity={0.75}
              scale={12}
              blur={1.8}
              far={4}
              color="#000000"
            />

            {/* Circular Illuminated Pit Stage Grid */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.265, 0]}>
              <ringGeometry args={[2.8, 2.85, 64]} />
              <meshBasicMaterial color={activeLivery} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.266, 0]}>
              <circleGeometry args={[4.2, 64]} />
              <meshStandardMaterial color="#080a0f" roughness={0.4} metalness={0.8} />
            </mesh>
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.05}
            maxPolarAngle={Math.PI / 2 - 0.03}
            minDistance={2.8}
            maxDistance={12.0}
            target={[0, 0.4, 0]}
          />
        </Canvas>
      </div>

      {/* Bottom Cockpit Telemetry Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Real-Time Cockpit Engine Dial: RPM & Gear */}
        <div className="pointer-events-auto flex items-center space-x-3 p-2.5 rounded-xl bg-[#0b0e14]/90 backdrop-blur-md border border-[#1f2638] text-xs">
          {/* Big Gear Indicator */}
          <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-[#121620] border border-[#263147]">
            <span className="text-[9px] text-gray-500 font-bold uppercase">GEAR</span>
            <span className="text-2xl font-black text-[#00f0ff]">{gear}</span>
          </div>

          {/* RPM Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-gray-400">ENGINE SPEED</span>
              <span className={`font-black ${rpm > 14000 ? "text-red-500 animate-pulse" : "text-white"}`}>
                {rpm.toLocaleString()} RPM
              </span>
            </div>
            {/* Multi-Segment Shift Light Bar */}
            <div className="flex space-x-1">
              {[...Array(15)].map((_, i) => {
                const active = i < Math.round((rpm / 15000) * 15);
                const isRed = i >= 12;
                return (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-sm transition-colors ${
                      active
                        ? isRed
                          ? "bg-red-500 shadow-[0_0_6px_#ef4444]"
                          : "bg-emerald-400 shadow-[0_0_4px_#34d399]"
                        : "bg-[#18202d]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Rev Engine Trigger */}
          <button
            onMouseDown={() => setIsRevving(true)}
            onMouseUp={() => setIsRevving(false)}
            onTouchStart={() => setIsRevving(true)}
            onTouchEnd={() => setIsRevving(false)}
            className={`px-3 py-2 rounded-lg font-bold border transition-all select-none ${
              isRevving
                ? "bg-red-600 text-white border-red-400 shadow-[0_0_15px_#dc2626]"
                : "bg-[#161c27] text-gray-300 border-[#2d3a4f] hover:text-white"
            }`}
          >
            <Flame className="h-4 w-4 inline mr-1 text-amber-400" />
            <span>HOLD TO REV (15k RPM)</span>
          </button>
        </div>

        {/* DRS & ERS Status Badge */}
        <div className="pointer-events-auto flex items-center space-x-2">
          <button
            onClick={() => setDrsOpen(!drsOpen)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
              drsOpen
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-lg"
                : "bg-[#121620] border-[#232938] text-gray-500"
            }`}
          >
            <Zap className="h-3.5 w-3.5 inline mr-1 text-emerald-400" />
            <span>DRS {drsOpen ? "DEPLOYED • 354 KM/H" : "CLOSED"}</span>
          </button>

          {/* Livery Switcher Dropdown */}
          <div className="flex items-center space-x-1 p-1 bg-[#0b0e14]/90 backdrop-blur-md rounded-xl border border-[#1f2638]">
            {liveries.map((l) => (
              <button
                key={l.name}
                onClick={() => setActiveLivery(l.color)}
                title={l.name}
                className={`w-6 h-6 rounded-lg border transition-transform ${
                  activeLivery === l.color ? "scale-110 border-white shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                }`}
                style={{ backgroundColor: l.color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

