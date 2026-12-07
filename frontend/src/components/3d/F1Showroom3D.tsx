"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  Camera,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Layers,
  Maximize2,
  RotateCcw,
  ShieldCheck,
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
  FRONT: { position: [0.0, 1.0, 4.8] as [number, number, number], target: [0, 0.4, 0] as [number, number, number], label: "NOSE & FRONT WING" },
  SIDE: { position: [5.5, 1.1, 0.0] as [number, number, number], target: [0, 0.4, 0] as [number, number, number], label: "SIDEPOD PROFILE" },
  CHASE: { position: [0.0, 1.8, -4.8] as [number, number, number], target: [0, 0.5, 0] as [number, number, number], label: "REAR WING DRS" },
  COCKPIT: { position: [0.0, 1.05, 0.1] as [number, number, number], target: [0, 0.6, 2.2] as [number, number, number], label: "COCKPIT POV" },
};

export interface TeamSponsorSpec {
  name: string;
  driverNumber: string;
  driverName: string;
  titleSponsor: string;
  frontWingSponsors: string[];
  sidepodSponsor: string;
  rearWingSponsors: string[];
  haloSponsor: string;
  tyreCompound: "SOFT" | "MEDIUM" | "HARD";
  tyreColor: string;
  accentStripeColor: string;
  carbonRatio: string;
  finishType: "matte" | "gloss" | "metallic";
  noseTipColor?: string;
}

export const TEAM_SPONSOR_SPECS: Record<string, TeamSponsorSpec> = {
  "#e10600": {
    name: "Scuderia Ferrari HP",
    driverNumber: "44",
    driverName: "HAMILTON",
    titleSponsor: "HP",
    frontWingSponsors: ["SHELL", "RAY-BAN", "SANTANDER"],
    sidepodSponsor: "HP // SHELL",
    rearWingSponsors: ["HP", "SHELL V-POWER"],
    haloSponsor: "HP",
    tyreCompound: "SOFT",
    tyreColor: "#ff1801",
    accentStripeColor: "#fff200",
    carbonRatio: "58% PAINT // 42% CARBON (2026 FIA LEGAL)",
    finishType: "gloss",
    noseTipColor: "#fff200",
  },
  "#0b132b": {
    name: "Oracle Red Bull Racing",
    driverNumber: "1",
    driverName: "VERSTAPPEN",
    titleSponsor: "ORACLE",
    frontWingSponsors: ["MOBIL 1", "BYBIT", "ESSO"],
    sidepodSponsor: "ORACLE",
    rearWingSponsors: ["HONDA RBPT", "RED BULL"],
    haloSponsor: "ORACLE // BYBIT",
    tyreCompound: "MEDIUM",
    tyreColor: "#ffd600",
    accentStripeColor: "#ffd600",
    carbonRatio: "56% PAINT // 44% CARBON (2026 FIA LEGAL)",
    finishType: "matte", // Authentic zero-glare matte midnight navy
    noseTipColor: "#ffd600", // Iconic Red Bull Yellow Nose Tip
  },
  "#1d3284": {
    name: "Oracle Red Bull Racing",
    driverNumber: "1",
    driverName: "VERSTAPPEN",
    titleSponsor: "ORACLE",
    frontWingSponsors: ["MOBIL 1", "BYBIT", "ESSO"],
    sidepodSponsor: "ORACLE",
    rearWingSponsors: ["HONDA RBPT", "RED BULL"],
    haloSponsor: "ORACLE // BYBIT",
    tyreCompound: "MEDIUM",
    tyreColor: "#ffd600",
    accentStripeColor: "#ffd600",
    carbonRatio: "56% PAINT // 44% CARBON (2026 FIA LEGAL)",
    finishType: "matte",
    noseTipColor: "#ffd600",
  },
  "#ff8000": {
    name: "McLaren Mastercard F1",
    driverNumber: "4",
    driverName: "NORRIS",
    titleSponsor: "MASTERCARD",
    frontWingSponsors: ["GOOGLE CHROME", "CISCO", "DP WORLD"],
    sidepodSponsor: "MASTERCARD // OKX",
    rearWingSponsors: ["GOOGLE CHROME", "OKX"],
    haloSponsor: "GOOGLE CHROME",
    tyreCompound: "SOFT",
    tyreColor: "#ff1801",
    accentStripeColor: "#00d2be",
    carbonRatio: "60% PAINT // 40% CARBON (2026 FIA LEGAL)",
    finishType: "matte",
    noseTipColor: "#ff8000",
  },
  "#00d2be": {
    name: "Mercedes-AMG PETRONAS",
    driverNumber: "63",
    driverName: "RUSSELL",
    titleSponsor: "PETRONAS",
    frontWingSponsors: ["PETRONAS", "INEOS", "UBS"],
    sidepodSponsor: "PETRONAS PRIMAX",
    rearWingSponsors: ["PETRONAS", "TEAMVIEWER"],
    haloSponsor: "UBS // INEOS",
    tyreCompound: "MEDIUM",
    tyreColor: "#ffd600",
    accentStripeColor: "#e10600",
    carbonRatio: "57% PAINT // 43% CARBON (2026 FIA LEGAL)",
    finishType: "metallic",
    noseTipColor: "#00d2be",
  },
  "#00594f": {
    name: "Aston Martin Aramco",
    driverNumber: "14",
    driverName: "ALONSO",
    titleSponsor: "ARAMCO",
    frontWingSponsors: ["ARAMCO", "COGNIZANT", "HUGO BOSS"],
    sidepodSponsor: "ARAMCO",
    rearWingSponsors: ["HONDA HRC", "ARAMCO"],
    haloSponsor: "COGNIZANT",
    tyreCompound: "HARD",
    tyreColor: "#ffffff",
    accentStripeColor: "#cfff00",
    carbonRatio: "62% PAINT // 38% CARBON (2026 FIA LEGAL)",
    finishType: "metallic",
    noseTipColor: "#cfff00",
  },
  "#0090ff": {
    name: "BWT Alpine F1 Team",
    driverNumber: "10",
    driverName: "GASLY",
    titleSponsor: "BWT",
    frontWingSponsors: ["BWT", "CASTROL", "BINANCE"],
    sidepodSponsor: "BWT BEST WATER",
    rearWingSponsors: ["BWT", "ALPINE"],
    haloSponsor: "CASTROL",
    tyreCompound: "SOFT",
    tyreColor: "#ff1801",
    accentStripeColor: "#ff87b2",
    carbonRatio: "61% PAINT // 39% CARBON (2026 FIA LEGAL)",
    finishType: "gloss",
    noseTipColor: "#ff87b2",
  },
  "#e5e7eb": {
    name: "MoneyGram Haas F1 Team",
    driverNumber: "87",
    driverName: "BEARMAN",
    titleSponsor: "MONEYGRAM",
    frontWingSponsors: ["MONEYGRAM", "HAAS CNC", "CHIPOTLE"],
    sidepodSponsor: "MONEYGRAM",
    rearWingSponsors: ["HAAS AUTOMATION", "PALM ANGELS"],
    haloSponsor: "CHIPOTLE",
    tyreCompound: "HARD",
    tyreColor: "#ffffff",
    accentStripeColor: "#e10600",
    carbonRatio: "55% PAINT // 45% CARBON (2026 FIA LEGAL)",
    finishType: "matte",
    noseTipColor: "#e10600",
  },
  "#1634ca": {
    name: "Visa Cash App RB (VCARB)",
    driverNumber: "22",
    driverName: "TSUNODA",
    titleSponsor: "VISA CASH APP",
    frontWingSponsors: ["VISA", "CASH APP", "HUGO"],
    sidepodSponsor: "VISA CASH APP",
    rearWingSponsors: ["HONDA RBPT", "TUDOR"],
    haloSponsor: "HUGO",
    tyreCompound: "SOFT",
    tyreColor: "#ff1801",
    accentStripeColor: "#ffffff",
    carbonRatio: "59% PAINT // 41% CARBON (2026 FIA LEGAL)",
    finishType: "metallic",
    noseTipColor: "#ffffff",
  },
  "#d4d4d8": {
    name: "Audi Revolut F1 Team",
    driverNumber: "27",
    driverName: "HULKENBERG",
    titleSponsor: "REVOLUT",
    frontWingSponsors: ["AUDI SPORT", "REVOLUT", "ADIDAS"],
    sidepodSponsor: "REVOLUT // AUDI SPORT",
    rearWingSponsors: ["AUDI", "BP CASTROL"],
    haloSponsor: "AUDI SPORT",
    tyreCompound: "MEDIUM",
    tyreColor: "#ffd600",
    accentStripeColor: "#f30000",
    carbonRatio: "64% PAINT // 36% CARBON (2026 FIA LEGAL)",
    finishType: "matte",
    noseTipColor: "#f30000",
  },
  "#005aff": {
    name: "Williams Racing",
    driverNumber: "23",
    driverName: "ALBON",
    titleSponsor: "KOMATSU",
    frontWingSponsors: ["KOMATSU", "GULF OIL", "DURACELL"],
    sidepodSponsor: "KOMATSU // GULF",
    rearWingSponsors: ["KOMATSU", "KRAKEN"],
    haloSponsor: "DURACELL",
    tyreCompound: "MEDIUM",
    tyreColor: "#ffd600",
    accentStripeColor: "#00a0de",
    carbonRatio: "57% PAINT // 43% CARBON (2026 FIA LEGAL)",
    finishType: "gloss",
    noseTipColor: "#00a0de",
  },
  "#f59e0b": {
    name: "Cadillac Formula 1 Team",
    driverNumber: "26",
    driverName: "HERTA",
    titleSponsor: "TWG GLOBAL",
    frontWingSponsors: ["CADILLAC", "TWG GLOBAL", "GM"],
    sidepodSponsor: "GM PERFORMANCE // TWG",
    rearWingSponsors: ["CADILLAC", "MOBIL 1"],
    haloSponsor: "TWG GLOBAL",
    tyreCompound: "SOFT",
    tyreColor: "#ff1801",
    accentStripeColor: "#d97706",
    carbonRatio: "58% PAINT // 42% CARBON (2026 FIA LEGAL)",
    finishType: "gloss",
    noseTipColor: "#f59e0b",
  },
};

// 3D Model Loader with Auto-Scaling & Pristine Studio PBR Motorsport Shaders
function F1CarModel({
  liveryColor,
  isRevving,
  showHotspots,
}: {
  liveryColor: string;
  isRevving: boolean;
  showHotspots: boolean;
}) {
  const { scene } = useGLTF("/models/f1_car.glb");
  const modelRef = useRef<THREE.Group>(null);

  // 1. One-time idempotent geometry normalization (Strictly separated from reactive livery updates)
  const transform = useMemo(() => {
    if (!scene) return { scale: 1, position: [0, 0, 0] as [number, number, number] };

    // Reset raw scene local transforms to pure baseline identity first
    scene.position.set(0, 0, 0);
    scene.rotation.set(0, 0, 0);
    scene.scale.set(1, 1, 1);

    // Compute bounds from unmutated raw geometry
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Scale to official FIA 5.2m single-seater regulation length
    const maxDimension = Math.max(size.x, size.y, size.z);
    const scale = maxDimension > 0 ? 5.2 / maxDimension : 1.0;

    // Ground tyre contact patches at y = -0.25 (flush on turntable surface)
    const posX = -center.x * scale;
    const posY = -box.min.y * scale - 0.25;
    const posZ = -center.z * scale;

    return {
      scale,
      position: [posX, posY, posZ] as [number, number, number],
    };
  }, [scene]);

  const spec: TeamSponsorSpec = TEAM_SPONSOR_SPECS[liveryColor] || TEAM_SPONSOR_SPECS["#0b132b"];

  // 2. Pure reactive livery shader application (Zero impact on scale or position transforms)
  useEffect(() => {
    if (!scene) return;

    const currentSpec = TEAM_SPONSOR_SPECS[liveryColor] || TEAM_SPONSOR_SPECS["#0b132b"];
    const isRedBull = currentSpec.name.includes("Red Bull");
    const liveryThreeColor = new THREE.Color(liveryColor);

    // Dedicated, unshared PBR materials created per aesthetic zone
    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: liveryThreeColor,
      roughness: isRedBull ? 0.65 : currentSpec.finishType === "metallic" ? 0.15 : 0.22,
      metalness: isRedBull ? 0.08 : currentSpec.finishType === "metallic" ? 0.85 : 0.45,
      envMapIntensity: isRedBull ? 0.85 : 2.2,
    });

    const noseTipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isRedBull ? "#ffd600" : currentSpec.noseTipColor || liveryColor),
      roughness: isRedBull ? 0.6 : 0.25,
      metalness: isRedBull ? 0.08 : 0.4,
      envMapIntensity: 1.0,
    });

    const carbonAeroMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c0f14"),
      roughness: 0.82,
      metalness: 0.18,
      envMapIntensity: 0.9,
    });

    const tyreRubberMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#121418"),
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.5,
    });

    const wheelRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1c2028"),
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 1.8,
    });

    const brakeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8890a0"),
      roughness: 0.35,
      metalness: 0.9,
      envMapIntensity: 1.2,
    });

    const cockpitMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#111317"),
      roughness: 0.75,
      metalness: 0.2,
    });

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const meshName = (mesh.name || "").toLowerCase();
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // A. Cleanly HIDE all 56 empty floating decal sticker planes
        if (meshName.includes("decal") || meshName.includes("number")) {
          mesh.visible = false;
          return;
        }
        mesh.visible = true;

        // B. NOSECONE TIP (Iconic Yellow nose for Red Bull, accent tip for others)
        if (meshName.includes("nosecone.001") || meshName.includes("frontspoiler_fm.001")) {
          mesh.material = noseTipMat;
        }
        // C. WHEEL HUBS & RIMS
        else if (meshName.includes("wheel") || meshName.includes("hub")) {
          mesh.material = wheelRimMat;
        }
        // D. TYRES (Vulcanized Pirelli black rubber)
        else if (meshName.includes("tyre") || meshName.includes("tread") || meshName.includes("sidewall")) {
          mesh.material = tyreRubberMat;
        }
        // E. BRAKES & CALIPERS
        else if (meshName.includes("disc") || meshName.includes("caliper")) {
          mesh.material = brakeMat;
        }
        // F. COCKPIT INTERIOR & STEERING WHEEL
        else if (
          meshName.includes("steering") ||
          meshName.includes("cockpit") ||
          meshName.includes("seat") ||
          meshName.includes("lcd")
        ) {
          mesh.material = cockpitMat;
        }
        // G. EXPOSED AERODYNAMIC CARBON FIBER (Floor, diffuser, undertray, suspension wishbones)
        else if (
          meshName.includes("carbon") ||
          meshName.includes("floor") ||
          meshName.includes("diffuser") ||
          meshName.includes("suspension") ||
          meshName.includes("generics") ||
          meshName.includes("damage")
        ) {
          mesh.material = carbonAeroMat;
        }
        // H. PRIMARY CHASSIS BODYWORK (Sidepods, halo, canopy, engine cover, monocoque, wings)
        else {
          mesh.material = bodyPaintMat;
        }
      }
    });
  }, [scene, liveryColor]);

  // Subtle natural idle suspension vibration (Formula 1 1.6L Turbo-Hybrid V6 harmonic frequency)
  useFrame((state) => {
    if (modelRef.current) {
      const vibrationAmp = isRevving ? 0.0035 : 0.0006;
      modelRef.current.position.y =
        transform.position[1] + Math.sin(state.clock.elapsedTime * (isRevving ? 68 : 24)) * vibrationAmp;
    }
  });

  return (
    <group
      ref={modelRef}
      scale={transform.scale}
      position={transform.position}
      rotation={[0, -Math.PI / 4, 0]}
    >
      <primitive object={scene} />

      {/* Floating 3D Sponsor & Engineering Annotations */}
      {showHotspots && (
        <>
          {/* Front Wing & Nosecone Hotspot */}
          <Html position={[0, 0.42, 2.2]} center distanceFactor={7.5}>
            <div className="flex items-center space-x-1.5 rounded-full bg-[#0a0d14]/95 border border-amber-400 px-3.5 py-1.5 font-mono text-[11px] text-white shadow-2xl backdrop-blur-xl pointer-events-none whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              <span className="font-black text-amber-400">{spec.name.includes("Red Bull") ? "YELLOW NOSE TIP" : "FRONT WING"}:</span>
              <span className="font-bold">{spec.frontWingSponsors.join(" • ")}</span>
            </div>
          </Html>

          {/* Sidepod Title Sponsor Billboard Hotspot */}
          <Html position={[1.15, 0.55, 0.1]} center distanceFactor={7.5}>
            <div className="flex items-center space-x-1.5 rounded-full bg-[#0a0d14]/95 border border-emerald-400 px-3.5 py-1.5 font-mono text-[11px] text-white shadow-2xl backdrop-blur-xl pointer-events-none whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-black text-emerald-400">TITLE PARTNER:</span>
              <span className="font-black text-white">{spec.titleSponsor}</span>
            </div>
          </Html>

          {/* Rear Wing Active Aero Hotspot */}
          <Html position={[0, 1.25, -2.1]} center distanceFactor={7.5}>
            <div className="flex items-center space-x-1.5 rounded-full bg-[#0a0d14]/95 border border-red-500 px-3.5 py-1.5 font-mono text-[11px] text-white shadow-2xl backdrop-blur-xl pointer-events-none whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
              <span className="font-black text-red-400">ACTIVE DRS FLAP:</span>
              <span className="font-bold">{spec.rearWingSponsors[0]}</span>
            </div>
          </Html>

          {/* Halo Safety Structure Hotspot */}
          <Html position={[0, 0.95, 0.4]} center distanceFactor={7.5}>
            <div className="flex items-center space-x-1.5 rounded-full bg-[#0a0d14]/95 border border-cyan-400 px-3.5 py-1.5 font-mono text-[11px] text-white shadow-2xl backdrop-blur-xl pointer-events-none whitespace-nowrap">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="font-black text-cyan-400">HALO ARCH:</span>
              <span className="font-bold">{spec.haloSponsor}</span>
            </div>
          </Html>
        </>
      )}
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
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const controlsRef = useRef<any>(null);

  // Synchronize livery color when external team theme changes
  useEffect(() => {
    if (teamColor) {
      setActiveLivery(teamColor);
    }
  }, [teamColor]);

  const liveries = [
    { name: "Ferrari Rosso Corsa", color: "#e10600", team: "Ferrari", titleSponsor: "HP", sponsors: ["HP", "Shell", "Santander", "Pirelli"] },
    { name: "Red Bull Racing Navy", color: "#0b132b", team: "Red Bull", titleSponsor: "Oracle", sponsors: ["Oracle", "Mobil 1", "Bybit", "Pirelli"] },
    { name: "Mercedes Petronas", color: "#00d2be", team: "Mercedes", titleSponsor: "PETRONAS", sponsors: ["PETRONAS", "INEOS", "TeamViewer", "Pirelli"] },
    { name: "McLaren Papaya", color: "#ff8000", team: "McLaren", titleSponsor: "Mastercard", sponsors: ["Google Chrome", "OKX", "Cisco", "Pirelli"] },
    { name: "Cadillac Gold", color: "#f59e0b", team: "Cadillac", titleSponsor: "TWG Global", sponsors: ["TWG Global", "GM Performance", "Mobil 1", "Pirelli"] },
    { name: "Aston Martin Green", color: "#00594f", team: "Aston Martin", titleSponsor: "Aramco", sponsors: ["Aramco", "Cognizant", "Honda", "Pirelli"] },
    { name: "Alpine Blue", color: "#0090ff", team: "Alpine", titleSponsor: "BWT", sponsors: ["BWT", "Castrol", "Binance", "Pirelli"] },
    { name: "Haas White", color: "#e5e7eb", team: "Haas", titleSponsor: "MoneyGram", sponsors: ["MoneyGram", "Haas Automation", "Chipotle", "Pirelli"] },
    { name: "Racing Bulls Navy", color: "#1634ca", team: "Racing Bulls", titleSponsor: "Visa Cash App", sponsors: ["Visa Cash App", "Hugo", "Tudor", "Pirelli"] },
    { name: "Audi Titanium", color: "#d4d4d8", team: "Audi", titleSponsor: "Revolut", sponsors: ["Revolut", "Audi Sport", "BP Castrol", "Pirelli"] },
    { name: "Williams Blue", color: "#005aff", team: "Williams", titleSponsor: "Komatsu", sponsors: ["Komatsu", "Gulf Oil", "Duracell", "Pirelli"] },
  ];

  const currentLivery = liveries.find((l) => l.color === activeLivery) || liveries[0];
  const currentSpec = TEAM_SPONSOR_SPECS[activeLivery] || TEAM_SPONSOR_SPECS["#0b132b"];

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
      {/* Top Header Overlay: Telemetry & Sponsor Decal HUD */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div>
          <div className="flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="text-xs font-black tracking-wider text-white uppercase">
              {currentSpec.name} // #{currentSpec.driverNumber} {currentSpec.driverName}
            </span>
            <span className="rounded bg-red-600/20 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30">
              50Hz LIVE
            </span>
            <span className="rounded bg-emerald-600/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
              {currentSpec.finishType.toUpperCase()} FINISH • {currentSpec.carbonRatio}
            </span>
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5 flex items-center space-x-2">
            <span className="text-amber-400 font-bold">TITLE: {currentSpec.titleSponsor}</span>
            <span>•</span>
            <span className="text-white/80">NOSE: {currentSpec.frontWingSponsors.join(" // ")}</span>
            <span>•</span>
            <span className="text-white/80">REAR WING: {currentSpec.rearWingSponsors.join(" // ")}</span>
          </div>
        </div>

        {/* Live Powertrain ERS HUD */}
        <div className="flex items-center space-x-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs">
          <Gauge className="h-4 w-4 text-emerald-400" />
          <span className="text-white font-bold">{rpm} RPM</span>
          <span className="text-gray-500">|</span>
          <span className="text-amber-400 font-bold">GEAR {gear}</span>
          <span className="text-gray-500">|</span>
          <span className="text-cyan-400 font-bold">{currentSpec.tyreCompound} COMPOUND</span>
        </div>
      </div>

      {/* 3D WebGL Canvas Viewport */}
      <div className="relative flex-1 w-full cursor-grab active:cursor-grabbing">
        <Canvas
          shadows
          camera={{ position: CAMERA_PRESETS.HERO.position, fov: 42 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#07090e"]} />
          <ambientLight intensity={0.9} />

          {/* Calibrated Three-Point Key, Fill & Rim Motorsport Lighting */}
          <directionalLight
            position={[10, 15, 10]}
            intensity={2.2}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0001}
          />
          <directionalLight position={[-10, 8, -10]} intensity={1.4} color="#88aaff" />
          <pointLight position={[0, -0.1, 0]} intensity={1.5} color={activeLivery} distance={4} />

          <Suspense fallback={null}>
            <F1CarModel
              liveryColor={activeLivery}
              isRevving={isRevving}
              showHotspots={showHotspots}
            />
            <Environment preset="city" />
            <ContactShadows
              position={[0, -0.25, 0]}
              opacity={0.85}
              scale={12}
              blur={1.8}
              far={4}
              color="#000000"
            />
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            minDistance={2.5}
            maxDistance={8.5}
            maxPolarAngle={Math.PI / 2 - 0.05} // Lock camera from slipping below ground turntable
            dampingFactor={0.05}
          />
        </Canvas>
      </div>

      {/* Bottom Control Bar: Camera Presets & Interactive Livery Switcher */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 p-3 bg-[#0a0d14]/90 border-t border-[#1b212f] text-xs">
        {/* Camera Angle Selector */}
        <div className="flex items-center space-x-1 overflow-x-auto">
          <span className="text-gray-500 mr-2 flex items-center text-[10px] tracking-wider uppercase font-bold">
            <Camera className="h-3 w-3 mr-1" /> CAM:
          </span>
          {(Object.keys(CAMERA_PRESETS) as Array<keyof typeof CAMERA_PRESETS>).map((key) => (
            <button
              key={key}
              onClick={() => handlePresetSelect(key)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-wider transition-colors ${
                activePreset === key
                  ? "bg-white text-black font-black"
                  : "bg-[#141923] text-gray-400 hover:text-white hover:bg-[#1f2636]"
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* 11-Constructor Livery & Sponsor Decal Switcher */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
          <span className="text-gray-500 text-[10px] tracking-wider uppercase font-bold mr-1">
            LIVERY:
          </span>
          {liveries.map((l) => (
            <button
              key={l.name}
              title={`${l.name} — Title: ${l.titleSponsor}`}
              onClick={() => setActiveLivery(l.color)}
              className={`h-5 w-5 rounded-full border transition-all ${
                activeLivery === l.color
                  ? "scale-125 border-white shadow-lg ring-2 ring-white/30"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
              style={{ backgroundColor: l.color }}
            />
          ))}
        </div>

        {/* Action Controls: Hotspots Toggle & Rev Engine */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowHotspots(!showHotspots)}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded border text-[10px] font-bold uppercase transition-all ${
              showHotspots
                ? "bg-white/10 border-white/40 text-white"
                : "bg-transparent border-white/20 text-gray-500 hover:text-white"
            }`}
          >
            {showHotspots ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span>3D PINS: {showHotspots ? "ON" : "OFF"}</span>
          </button>

          <button
            onMouseDown={() => setIsRevving(true)}
            onMouseUp={() => setIsRevving(false)}
            onTouchStart={() => setIsRevving(true)}
            onTouchEnd={() => setIsRevving(false)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] tracking-wider uppercase shadow-lg transition-transform active:scale-95"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>REV ENGINE (ERS BOOST)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
