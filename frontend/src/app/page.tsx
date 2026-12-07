"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import F1Image from "@/components/F1Image";
import ThemeLiveryBar from "@/components/ThemeLiveryBar";
import { TeamThemeProvider, useTeamTheme } from "@/context/TeamThemeContext";
import LiveRaceTicker from "@/components/LiveRaceTicker";
import TrackRadarMap from "@/components/TrackRadarMap";
import SpeedTrapMatrix from "@/components/SpeedTrapMatrix";
import CadillacF1Spotlight from "@/components/CadillacF1Spotlight";
import DriverHolographicGrid from "@/components/DriverHolographicGrid";
import ConstructorCarousel from "@/components/ConstructorCarousel";
import GrandPrixHero from "@/components/GrandPrixHero";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart2,
  Box,
  Clock,
  Compass,
  Cpu,
  Database,
  Eye,
  Flame,
  Gauge,
  Layers,
  LineChart,
  Radio,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

// Client-only dynamic import for 3D F1 Showroom with procedural sponsor decals
const F1Showroom3D = dynamic(() => import("@/components/3d/F1Showroom3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] w-full items-center justify-center rounded-2xl border border-white/10 bg-[#07090e] font-mono text-xs text-gray-500">
      <div className="flex items-center space-x-2">
        <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
        <span>INITIALIZING 3D VEHICLE INSPECTION STUDIO & SPONSOR DECALS...</span>
      </div>
    </div>
  ),
});

export default function LandingPage() {
  return (
    <TeamThemeProvider>
      <LandingPageContent />
    </TeamThemeProvider>
  );
}

function LandingPageContent() {
  const { theme } = useTeamTheme();
  const [scrubPercent, setScrubPercent] = useState<number>(35);

  const demoTelemetry = useMemo(() => {
    const distanceMeters = Math.round((scrubPercent / 100) * 5793);
    let baseSpeed = 290;
    let hamDelta = 2.4;
    let throttleHam = 100;
    let throttleLec = 100;
    let brakeHam = 0;
    let brakeLec = 0;
    let currentCorner = "Rettifilo Straight";

    if (scrubPercent >= 15 && scrubPercent <= 24) {
      currentCorner = "Variante del Rettifilo (T1 - T2)";
      baseSpeed = 78;
      hamDelta = -1.8;
      throttleHam = 45;
      throttleLec = 65;
      brakeHam = 25;
      brakeLec = 0;
    } else if (scrubPercent > 24 && scrubPercent <= 38) {
      currentCorner = "Curva Grande (Biassono - T3)";
      baseSpeed = 312;
      hamDelta = +3.8;
      throttleHam = 100;
      throttleLec = 100;
    } else if (scrubPercent > 38 && scrubPercent <= 48) {
      currentCorner = "Variante della Roggia (T4 - T5)";
      baseSpeed = 115;
      hamDelta = +1.2;
      throttleHam = 70;
      throttleLec = 62;
      brakeHam = 15;
      brakeLec = 22;
    } else if (scrubPercent > 48 && scrubPercent <= 62) {
      currentCorner = "Curva di Lesmo (T6 - T7)";
      baseSpeed = 168;
      hamDelta = -0.6;
      throttleHam = 85;
      throttleLec = 90;
    } else if (scrubPercent > 62 && scrubPercent <= 78) {
      currentCorner = "Variante Ascari (T8 - T10)";
      baseSpeed = 220;
      hamDelta = +2.6;
      throttleHam = 95;
      throttleLec = 90;
    } else if (scrubPercent > 78) {
      currentCorner = "Curva Alboreto / Parabolica (T11)";
      baseSpeed = 265;
      hamDelta = +3.1;
      throttleHam = 100;
      throttleLec = 98;
    }

    const hamSpeed = Math.round((baseSpeed + hamDelta) * 10) / 10;
    const lecSpeed = Math.round(baseSpeed * 10) / 10;
    const deltaSpeed = Math.round((hamSpeed - lecSpeed) * 10) / 10;

    return {
      distanceMeters,
      currentCorner,
      hamSpeed,
      lecSpeed,
      deltaSpeed,
      throttleHam,
      throttleLec,
      brakeHam,
      brakeLec,
    };
  }, [scrubPercent]);

  return (
    <div className="space-y-16 pb-20 relative">
      {/* Dynamic Ambient Team Glow in Upper Atmosphere */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-5xl rounded-full blur-[160px] opacity-25 transition-all duration-1000 -z-10"
        style={{ backgroundColor: theme.primaryColor }}
      />

      {/* Interactive 6-Constructor Team Livery Switcher Ribbon */}
      <ThemeLiveryBar />

      {/* Box Box / Dribbble Grand Prix Hero: Dynamically Themed Header, Driver + Car Layering & Floating Telemetry */}
      <GrandPrixHero />

      {/* Dynamic Themed Kinetic Bouncy Telemetry Marquee */}
      <div
        className="overflow-hidden border-y py-3 -mx-4 sm:-mx-6 shadow-inner transition-colors duration-700 backdrop-blur-md"
        style={{
          borderColor: theme.borderTint,
          backgroundColor: `${theme.surfaceTint}99`,
        }}
      >
        <div className="flex w-max animate-marquee space-x-8 font-mono text-xs font-black uppercase tracking-widest text-gray-300">
          <span className="flex items-center space-x-2" style={{ color: theme.accentColor }}>
            <span
              className="h-2 w-2 rounded-full animate-ping"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span>{theme.name}: #{theme.driverNumber} {theme.driverName} ACTIVE</span>
          </span>
          <span className="text-gray-600">///</span>
          <span className="text-amber-400">CHASSIS SPEC: {theme.chassis}</span>
          <span className="text-gray-600">///</span>
          <span className="text-emerald-400">DUCKDB LAKEHOUSE: &lt;1.0ms ANALYTICAL JOINS</span>
          <span className="text-gray-600">///</span>
          <span className="text-white">RECORD VMAX 354.8 KM/H AT HERMANOS RODRÍGUEZ</span>
          <span className="text-gray-600">///</span>
          <span style={{ color: theme.accentColor }}>50Hz LIVE TELEMETRY ENGINE • ZERO CLOUD EGRESS COST</span>
        </div>
      </div>

      {/* Box Box Experience & Real-Time Companion Architecture */}
      <section className="space-y-8 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl p-6 sm:p-10">
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-red-500">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
            <span>WELCOME TO BOX BOX & PITWALL OS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            The Must-Have Experience for Formula 1 Fans
          </h2>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed font-sans">
            With real-time 50Hz telemetry updates, authentic sponsor liveries, dynamic lock screen telemetry widgets, and an active community across 176 countries, access in-depth race analysis and never miss a green flag with customizable pit wall alerts.
          </p>
        </div>

        {/* 3-Card Glassmorphic Bento Grid (Lock Screen, Wrist / Watch, Live Activity) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 space-y-4 hover:border-white/20 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
              <Layers className="h-6 w-6 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">Lock Screen widgets</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              With iOS 16+, add widgets to your lock screen to quickly and easily access updates on the latest news, countdown to races, information on your favourite driver/team, and live telemetry deltas.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 space-y-4 hover:border-white/20 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
              <Clock className="h-6 w-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">Beyond the phone and on your wrist</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Custom watch faces and personalised watch complications make it easy to stay on top of everything happening in the world of Formula 1. It provides detailed telemetry, tyre wear, and lap times at a glance.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 space-y-4 hover:border-white/20 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
              <Activity className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">Live activity</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Track the races live on your phones! Formula 1 fans now have something that they have never experienced before. Stay on top of the action with live activity widgets that offer real-time updates on Formula 1.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 3D Vehicle Inspection Studio & Sponsor Decal Engine */}
      <section id="3d-showroom" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-4 w-4" />
              <span>INTERACTIVE WEBGL 3D SHOWROOM & COMMERCIAL SPONSOR DECALS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white mt-1">
              {theme.name} — 2026 Single-Seater Inspection
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 font-mono">
              Title Partner: <span className="text-amber-400 font-bold">{theme.titleSponsor}</span> • Technical Sponsors: {theme.keySponsors?.join(", ")}
            </p>
          </div>
          <div className="flex items-center space-x-2 text-xs font-mono text-gray-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>PROCEDURAL DECALS ACTIVE // THREE.JS 50HZ</span>
          </div>
        </div>

        <F1Showroom3D
          driver={theme.driverName.slice(0, 3).toUpperCase()}
          team={theme.name}
          teamColor={theme.primaryColor}
        />
      </section>

      {/* Dribbble-Inspired 2026 World Constructors Kinetic Carousel */}
      <ConstructorCarousel />

      {/* Live Stream Real-Time Race Ingestion Banner */}
      <LiveRaceTicker />

      {/* 20-Car Track GPS Radar Map */}
      <TrackRadarMap />

      {/* Official FIA Speed Trap Velocity Matrix */}
      <SpeedTrapMatrix />

      {/* 2026 Cadillac Formula 1 Team Spotlight */}
      <CadillacF1Spotlight />

      {/* 2026 Championship Driver Holographic Grid */}
      <DriverHolographicGrid />

      {/* Real Grand Prix Circuits Aerial Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-pitwall-cyan flex items-center space-x-1.5">
              <Compass className="h-3.5 w-3.5" />
              <span>Global Circuit Splines</span>
            </div>
            <h2 className="text-2xl font-black text-white">Real Track Geometry &amp; Aerodynamic Zones</h2>
          </div>
          <Link href="/studio" className="text-xs font-mono text-pitwall-cyan hover:underline flex items-center space-x-1">
            <span>Explore All Circuits in 3D</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              name: "Autódromo Hermanos Rodríguez",
              location: "Mexico City",
              corners: "16 Turns",
              len: "4.304 km",
              img: "https://upload.wikimedia.org/wikipedia/commons/2/29/Autodromo_Hermanos_Rodriguez_-_panoramio.jpg",
              tag: "HIGH ALTITUDE",
              tagColor: "border-amber-500/40 text-amber-400 bg-amber-500/10",
            },
            {
              name: "Autodromo Nazionale Monza",
              location: "Italy",
              corners: "11 Turns",
              len: "5.793 km",
              img: "https://upload.wikimedia.org/wikipedia/commons/5/52/Autodromo_Nazionale_Monza.jpg",
              tag: "TEMPLE OF SPEED",
              tagColor: "border-red-500/40 text-red-400 bg-red-500/10",
            },
            {
              name: "Circuit de Spa-Francorchamps",
              location: "Belgium",
              corners: "19 Turns",
              len: "7.004 km",
              img: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Eau_Rouge_at_Spa_Francorchamps.jpg",
              tag: "EAU ROUGE COMPLEX",
              tagColor: "border-cyan-500/40 text-cyan-400 bg-cyan-500/10",
            },
            {
              name: "Silverstone Circuit",
              location: "United Kingdom",
              corners: "18 Turns",
              len: "5.891 km",
              img: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Silverstone_Racing_Circuit.jpg",
              tag: "MAGGOTTS & BECKETTS",
              tagColor: "border-teal-500/40 text-teal-400 bg-teal-500/10",
            },
          ].map((c) => (
            <div
              key={c.name}
              className="group relative rounded-2xl overflow-hidden border border-[#232936] bg-[#12161f] shadow-lg transition-all duration-300 hover:-translate-y-2 hover:border-cyan-500/50 hover:shadow-cyan-500/10"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <F1Image
                  src={[c.img, "/images/f1_car_studio.jpg"]}
                  alt={c.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  fallbackBadge={{
                    label: c.name,
                    teamColor: "#00f0ff",
                    accentColor: "#00f0ff",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/50 to-transparent" />
                
                <span className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[9px] font-mono font-bold ${c.tagColor}`}>
                  {c.tag}
                </span>

                <div className="absolute bottom-3 left-3 right-3 font-mono">
                  <div className="text-xs font-black text-white truncate">{c.name}</div>
                  <div className="text-[11px] text-gray-400">{c.location} &bull; {c.corners}</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-[#0b0e14] font-mono text-xs border-t border-[#1f2633]">
                <span className="text-gray-400">Length: {c.len}</span>
                <Link href="/studio" className="text-pitwall-cyan font-bold hover:underline">
                  Launch &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Interactive Telemetry Delta Demo Card */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-pitwall-cyan">
              <Zap className="h-3.5 w-3.5" />
              <span>Interactive Simulator</span>
            </div>
            <h2 className="text-2xl font-black text-white">Live Delta Engine: HAM vs LEC</h2>
            <p className="text-xs text-gray-400">
              Drag the distance scrubber to simulate head-to-head corner telemetry around Autodromo Nazionale Monza.
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="flex items-center space-x-1.5 text-emerald-400 font-bold">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>HAM #44 (Mercedes W15)</span>
            </span>
            <span className="flex items-center space-x-1.5 text-pitwall-red font-bold">
              <span className="h-2 w-2 rounded-full bg-pitwall-red" />
              <span>LEC #16 (Ferrari SF-24)</span>
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-pitwall-border bg-[#151921] p-6 shadow-2xl space-y-6">
          {/* Top Live Stats Readout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4">
              <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">Track Position</span>
              <div className="mt-1 font-mono font-bold text-white text-lg truncate">
                {demoTelemetry.currentCorner}
              </div>
              <span className="text-xs font-mono text-gray-400">{demoTelemetry.distanceMeters.toLocaleString()} m</span>
            </div>

            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4">
              <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">Speed Delta</span>
              <div className={`mt-1 font-mono font-black text-2xl ${
                demoTelemetry.deltaSpeed >= 0 ? "text-emerald-400" : "text-pitwall-red"
              }`}>
                {demoTelemetry.deltaSpeed >= 0 ? `+${demoTelemetry.deltaSpeed}` : demoTelemetry.deltaSpeed} <span className="text-xs font-normal text-gray-400">km/h</span>
              </div>
              <span className="text-[11px] font-mono text-gray-400">
                {demoTelemetry.deltaSpeed >= 0 ? "HAM speed advantage" : "LEC speed advantage"}
              </span>
            </div>

            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4">
              <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">HAM Instant Speed</span>
              <div className="mt-1 font-mono font-black text-emerald-400 text-2xl">
                {demoTelemetry.hamSpeed} <span className="text-xs font-normal text-gray-400">km/h</span>
              </div>
              <div className="mt-2 flex items-center space-x-2 text-[10px] font-mono">
                <span className="text-gray-400">THR: {demoTelemetry.throttleHam}%</span>
                <span className="text-gray-400">BRK: {demoTelemetry.brakeHam}%</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4">
              <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">LEC Instant Speed</span>
              <div className="mt-1 font-mono font-black text-pitwall-red text-2xl">
                {demoTelemetry.lecSpeed} <span className="text-xs font-normal text-gray-400">km/h</span>
              </div>
              <div className="mt-2 flex items-center space-x-2 text-[10px] font-mono">
                <span className="text-gray-400">THR: {demoTelemetry.throttleLec}%</span>
                <span className="text-gray-400">BRK: {demoTelemetry.brakeLec}%</span>
              </div>
            </div>
          </div>

          {/* Interactive Lap Distance Scrubber */}
          <div className="space-y-2 rounded-xl border border-[#232936] bg-[#0b0e14] p-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-gray-400">Distance Scrubber:</span>
              <span className="font-bold text-pitwall-cyan">{scrubPercent}% ({demoTelemetry.distanceMeters}m / 5,793m)</span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={scrubPercent}
              onChange={(e) => setScrubPercent(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#232936] accent-pitwall-cyan"
            />

            <div className="flex justify-between text-[10px] font-mono text-gray-500">
              <span>0m Start/Finish</span>
              <span>1120m T1 Rettifilo</span>
              <span>2350m Roggia</span>
              <span>3890m Ascari</span>
              <span>5793m Parabolica</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature & Architecture Highlights Grid */}
      <section className="space-y-6">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-pitwall-cyan">
            Architecture Invariants
          </div>
          <h2 className="text-2xl font-black text-white">Engineered for Sub-Millisecond Precision</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: DuckDB */}
          <div className="rounded-2xl border border-pitwall-border bg-[#151921] p-6 shadow-xl space-y-4 hover:border-pitwall-cyan/40 hover:-translate-y-1.5 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pitwall-cyan/10 text-pitwall-cyan border border-pitwall-cyan/20">
              <Database className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">In-Process DuckDB Lakehouse</h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Replaces heavy database server instances with in-process C++ DuckDB analytics.
              Executes zero-copy Parquet scans across &gt;10,000 telemetry points in under 5ms.
            </p>
            <div className="inline-flex items-center space-x-1.5 rounded-md bg-[#0b0e14] px-2.5 py-1 text-[11px] font-mono text-pitwall-cyan border border-[#232936]">
              <span>Latency: &lt;4.2ms per query</span>
            </div>
          </div>

          {/* Card 2: 3D Vehicle Dynamics */}
          <div className="rounded-2xl border border-pitwall-border bg-[#151921] p-6 shadow-xl space-y-4 hover:border-amber-500/40 hover:-translate-y-1.5 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Flame className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">3D Vehicle &amp; Thermal Wear HUD</h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Interactive WebGL 3D model and high-res Studio CAD viewport.
              Dynamically maps thermodynamic tire temperatures to sub-mesh emissive shaders
              to alert strategists before the grip cliff.
            </p>
            <div className="inline-flex items-center space-x-1.5 rounded-md bg-[#0b0e14] px-2.5 py-1 text-[11px] font-mono text-amber-400 border border-[#232936]">
              <span>4-Wheel Virtual Tire Physics</span>
            </div>
          </div>

          {/* Card 3: OpenTelemetry */}
          <div className="rounded-2xl border border-pitwall-border bg-[#151921] p-6 shadow-xl space-y-4 hover:border-emerald-500/40 hover:-translate-y-1.5 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Embedded OpenTelemetry SRE</h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Industrial distributed tracing natively embedded into every FastAPI handler.
              Batched via local OpenTelemetry Collector daemon to New Relic Free Tier for zero-cost APM.
            </p>
            <div className="inline-flex items-center space-x-1.5 rounded-md bg-[#0b0e14] px-2.5 py-1 text-[11px] font-mono text-emerald-400 border border-[#232936]">
              <span>OTLP/HTTP &bull; 100GB/mo Free</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
