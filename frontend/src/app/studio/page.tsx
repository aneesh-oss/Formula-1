"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  ArrowUpRight,
  Box,
  Compass,
  Cpu,
  Eye,
  Flag,
  Flame,
  Gauge,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import LiveRaceTicker from "@/components/LiveRaceTicker";
import QualifyingTower from "@/components/QualifyingTower";
import RaceControlWeatherRibbon from "@/components/RaceControlWeatherRibbon";
import {
  fetchSessionSectors,
  fetchTelemetryCompare,
  fetchVehicleHealth,
  CompareResponse,
  SessionSectorsResponse,
  CarHealthResponse,
} from "@/lib/api";

// Client-only dynamic import for 3D F1 Showroom loading genuine /models/f1_car.glb
const F1Showroom3D = dynamic(() => import("@/components/3d/F1Showroom3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] w-full items-center justify-center rounded-2xl border border-[#232938] bg-[#07090e] font-mono text-xs text-gray-500">
      INITIALIZING 3D VEHICLE INSPECTION STUDIO...
    </div>
  ),
});

const CIRCUITS = [
  { slug: "mexico", name: "Mexico City Grand Prix — Hermanos Rodríguez", country: "Mexico", len: "4.304 km" },
  { slug: "monza", name: "Italian Grand Prix — Monza", country: "Italy", len: "5.793 km" },
  { slug: "silverstone", name: "British Grand Prix — Silverstone", country: "UK", len: "5.891 km" },
  { slug: "spa", name: "Belgian Grand Prix — Spa-Francorchamps", country: "Belgium", len: "7.004 km" },
  { slug: "suzuka", name: "Japanese Grand Prix — Suzuka", country: "Japan", len: "5.807 km" },
  { slug: "monaco", name: "Monaco Grand Prix — Monte Carlo", country: "Monaco", len: "3.337 km" },
  { slug: "spielberg", name: "Austrian Grand Prix — Red Bull Ring", country: "Austria", len: "4.318 km" },
  { slug: "zandvoort", name: "Dutch Grand Prix — Zandvoort", country: "Netherlands", len: "4.259 km" },
  { slug: "sao_paulo", name: "São Paulo Grand Prix — Interlagos", country: "Brazil", len: "4.309 km" },
];

const DRIVER_SHOWROOM_SPECS: Record<string, { team: string; teamColor: string }> = {
  HAM: { team: "Ferrari", teamColor: "#e10600" },
  LEC: { team: "Ferrari", teamColor: "#e10600" },
  VER: { team: "Oracle Red Bull Racing", teamColor: "#0b132b" },
  RUS: { team: "Mercedes", teamColor: "#00d2be" },
  NOR: { team: "McLaren", teamColor: "#ff8000" },
  BOT: { team: "Cadillac", teamColor: "#f59e0b" },
};

export default function TelemetryDashboard() {
  const [selectedCircuit, setSelectedCircuit] = useState("mexico");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [driverA, setDriverA] = useState("HAM");
  const [driverB, setDriverB] = useState("RUS");
  const [telemetryData, setTelemetryData] = useState<CompareResponse | null>(null);
  const [sectorData, setSectorData] = useState<SessionSectorsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const activeCircuitMeta = CIRCUITS.find((c) => c.slug === selectedCircuit) || CIRCUITS[0];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [tel, sectors] = await Promise.all([
          fetchTelemetryCompare(driverA, driverB, selectedYear, selectedCircuit, "R"),
          fetchSessionSectors(`${selectedYear}_${selectedCircuit}_R`, driverA),
        ]);
        setTelemetryData(tel);
        setSectorData(sectors);
      } catch (err) {
        console.error("Failed to load telemetry studio data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [driverA, driverB, selectedCircuit, selectedYear]);

  return (
    <div className="flex flex-col space-y-6 pb-20">
      {/* Strategic Broadcast Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1f2638] pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00f0ff] font-bold uppercase tracking-wider">
            <Radio className="h-3.5 w-3.5 animate-pulse text-red-500" />
            <span>MISSION CONTROL • 3D TELEMETRY STUDIO</span>
          </div>
          <h1 className="text-3xl font-black italic tracking-tight text-white uppercase font-sans mt-0.5">
            Formula 1 Cockpit &amp; Vehicle Studio
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            High-fidelity 3D vehicle inspection using official glTF single-seater geometry and live qualifying intelligence.
          </p>
        </div>

        {/* Circuit & Driver Selector Controls */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {/* Circuit Dropdown */}
          <div className="flex items-center space-x-2 bg-[#0c1017] border border-[#1f2638] rounded-xl px-3 py-2 shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-[#00f0ff]" />
            <select
              value={selectedCircuit}
              onChange={(e) => setSelectedCircuit(e.target.value)}
              className="bg-transparent text-white font-bold outline-none cursor-pointer"
            >
              {CIRCUITS.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-[#121620] text-white">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Driver Focus Controls */}
          <div className="flex items-center space-x-2 bg-[#0c1017] border border-[#1f2638] rounded-xl px-3 py-2">
            <span className="text-gray-400 font-bold">FOCUS:</span>
            <select
              value={driverA}
              onChange={(e) => setDriverA(e.target.value)}
              className="bg-[#161d2b] border border-[#26334a] text-white font-bold rounded px-2 py-1 outline-none"
            >
              <option value="HAM">HAM (Hamilton #44)</option>
              <option value="RUS">RUS (Russell #63)</option>
              <option value="VER">VER (Verstappen #1)</option>
              <option value="NOR">NOR (Norris #4)</option>
              <option value="LEC">LEC (Leclerc #16)</option>
              <option value="BOT">BOT (Bottas #77)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Race Control Flag Status & FIA Weather Ribbon */}
      <RaceControlWeatherRibbon />

      {/* Live Stream Real-Time Race Ingestion Banner */}
      <LiveRaceTicker />

      {/* Genuine 3D Vehicle Showroom & Cockpit Telemetry HUD (/models/f1_car.glb) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center space-x-1.5">
            <Box className="h-3.5 w-3.5 text-[#00f0ff]" />
            <span>3D Interactive GlTF Model Showroom &bull; Real Geometry</span>
          </div>
          <span className="text-[11px] font-mono text-gray-500">
            Hold drag to orbit &bull; Scroll to zoom &bull; Click presets
          </span>
        </div>

        {(() => {
          const activeDriverSpec = DRIVER_SHOWROOM_SPECS[driverA] || DRIVER_SHOWROOM_SPECS.HAM;
          return (
            <F1Showroom3D
              driver={driverA}
              team={activeDriverSpec.team}
              teamColor={activeDriverSpec.teamColor}
            />
          );
        })()}
      </section>

      {/* Executive Strategy Telemetry Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
        <div className="rounded-xl border border-[#232938] bg-[#0c1017] p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span className="font-bold">Terminal Velocity (ST)</span>
            <Zap className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">
            354.8 <span className="text-xs text-gray-400 font-normal">km/h</span>
          </div>
          <p className="text-[10px] text-amber-400">
            Pole Lap Terminal Speed • Autódromo Hermanos Rodríguez
          </p>
        </div>

        <div className="rounded-xl border border-[#232938] bg-[#0c1017] p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span className="font-bold">Apex Speed (Esses)</span>
            <ArrowUpRight className="h-4 w-4 text-[#00f0ff]" />
          </div>
          <div className="text-2xl font-black text-white">
            238.4 <span className="text-xs text-gray-400 font-normal">km/h</span>
          </div>
          <p className="text-[10px] text-[#00f0ff]">
            Turn 8-9 High-Speed Flowing Transition
          </p>
        </div>

        <div className="rounded-xl border border-[#232938] bg-[#0c1017] p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span className="font-bold">ERS Energy Harvest</span>
            <Cpu className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            350 <span className="text-xs text-gray-400 font-normal">kW</span>
          </div>
          <p className="text-[10px] text-gray-400">
            FIA 2026 50/50 MGU-K Hybrid Power Envelope
          </p>
        </div>

        <div className="rounded-xl border border-[#232938] bg-[#0c1017] p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span className="font-bold">Active Aerodynamics</span>
            <Gauge className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            X-MODE
          </div>
          <p className="text-[10px] text-emerald-400">
            Low-Drag Straightaway Aero Deployed
          </p>
        </div>
      </div>

      {/* Official F1 Live Qualifying Timing Tower & Knockout Elimination Drop Zone */}
      <QualifyingTower />
    </div>
  );
}
