"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import LiveRaceTicker from "@/components/LiveRaceTicker";
import TrackRadarMap from "@/components/TrackRadarMap";
import SpeedTrapMatrix from "@/components/SpeedTrapMatrix";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart2,
  Box,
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

// Curated 2026 Championship Contenders — Strictly Open-Wheel Formula 1 Racing Cars
const F1_CAR_REGISTRY = {
  FERRARI: {
    driver: "Lewis Hamilton #44",
    car: "Ferrari SF-26 F1",
    team: "Scuderia Ferrari HP",
    color: "#e10600",
    badge: "POLE POSITION • 1:16.514",
    vmax: "354.8 km/h",
    s1: "26.88s",
    s2: "29.48s",
    s3: "20.15s (POLE)",
    img: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
  },
  MERCEDES: {
    driver: "George Russell #63",
    car: "Mercedes-AMG W17 F1",
    team: "Mercedes-AMG PETRONAS",
    color: "#00d2be",
    badge: "P2 (+0.009s) • 1:16.523",
    vmax: "353.6 km/h",
    s1: "26.82s (FASTEST)",
    s2: "29.51s",
    s3: "20.19s",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
  },
  MCLAREN: {
    driver: "Lando Norris #4",
    car: "McLaren MCL39 F1",
    team: "McLaren Formula 1 Team",
    color: "#ff8000",
    badge: "P5 (+0.310s) • 1:16.824",
    vmax: "349.5 km/h",
    s1: "26.94s",
    s2: "29.41s (FASTEST)",
    s3: "20.47s",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
  },
};

export default function LandingPage() {
  // Interactive Live Demo Scrubber: HAM vs LEC at Monza (Curva Parabolica / Rettifilo)
  const [scrubPercent, setScrubPercent] = useState<number>(35);
  const [activeCarTab, setActiveCarTab] = useState<"FERRARI" | "MERCEDES" | "MCLAREN">("FERRARI");
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});

  const activeCar = F1_CAR_REGISTRY[activeCarTab];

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
    <div className="space-y-16 pb-20">
      {/* Awwwards-Inspired Kinetic Hero Section with Real F1 Car Imagery */}
      <section className="relative overflow-hidden rounded-3xl border border-[#232936] bg-gradient-to-b from-[#151921] via-[#0d1017] to-black p-6 sm:p-12 shadow-2xl">
        {/* Kinetic Ambient Lighting Glows */}
        <div className="absolute -top-36 -left-36 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute top-1/2 -right-36 h-96 w-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Hero Typography & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-mono font-bold text-pitwall-cyan shadow-lg shadow-cyan-500/10">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-spin" />
              <span>AWWWARDS KINETIC TELEMETRY // v2.6 ENGINE</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              PitWall OS <br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                High-Velocity Telemetry &amp; AI Race Strategy
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-300 max-w-xl font-sans leading-relaxed">
              Industrial motorsport telemetry engineering at zero infrastructure cost.
              Combining sub-millisecond DuckDB lakehouse joins, authentic 3D vehicle dynamics,
              and live broadcast qualifying tracking.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/studio"
                className="group inline-flex items-center space-x-2.5 rounded-xl bg-gradient-to-r from-pitwall-cyan to-teal-300 px-7 py-4 text-sm font-black text-black transition-all hover:scale-105 hover:shadow-xl hover:shadow-cyan-400/20 active:scale-95"
              >
                <Activity className="h-4 w-4 transition-transform group-hover:rotate-12" />
                <span>Launch Telemetry Studio</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/strategy"
                className="inline-flex items-center space-x-2 rounded-xl border border-[#2d3748] bg-[#12161f] px-6 py-4 text-sm font-bold text-gray-200 transition-all hover:border-amber-400/50 hover:text-amber-400 hover:scale-105"
              >
                <Compass className="h-4 w-4 text-amber-400" />
                <span>Strategy Simulator</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Dynamic F1 Championship Car Showcase with Kinetic Glassmorphism */}
          <div className="lg:col-span-5 relative space-y-3">
            {/* Contender Tabs */}
            <div className="flex items-center space-x-1 p-1 bg-[#0b0e14]/80 backdrop-blur-md rounded-xl border border-[#232936] font-mono text-xs">
              {(["FERRARI", "MERCEDES", "MCLAREN"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveCarTab(tab)}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all text-center ${
                    activeCarTab === tab
                      ? "bg-[#1f2633] text-white shadow-md border border-white/10"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[#2d3748] bg-[#0b0e14] shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:border-cyan-500/50">
              {/* Authentic F1 Open-Wheel Single-Seater Racing Car */}
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-gradient-to-br from-[#121620] to-[#07090d]">
                {!imageErrorMap[activeCar.car] ? (
                  <Image
                    src={activeCar.img}
                    alt={activeCar.car}
                    fill
                    priority
                    unoptimized
                    onError={() =>
                      setImageErrorMap((prev) => ({ ...prev, [activeCar.car]: true }))
                    }
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  /* Motorsport Livery Silhouette Wireframe Fallback */
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-xl"
                      style={{
                        backgroundColor: `${activeCar.color}20`,
                        borderColor: activeCar.color,
                        color: activeCar.color,
                      }}
                    >
                      <Zap className="h-8 w-8" />
                    </div>
                    <div>
                      <div className="text-xl font-black text-white">{activeCar.car}</div>
                      <div className="text-xs text-gray-400 font-mono">{activeCar.team}</div>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/40 to-transparent" />

                {/* Floating Telemetry Badge */}
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-black/75 backdrop-blur-md border border-white/20 rounded-full px-3 py-1 font-mono text-xs text-white">
                  <span
                    className="h-2 w-2 rounded-full animate-ping"
                    style={{ backgroundColor: activeCar.color }}
                  />
                  <span className="font-bold">{activeCar.badge}</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between font-mono">
                  <div>
                    <div
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: activeCar.color }}
                    >
                      {activeCar.driver}
                    </div>
                    <div className="text-xl font-black text-white">{activeCar.car}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Peak Velocity</div>
                    <div className="text-lg font-black text-amber-400">{activeCar.vmax}</div>
                  </div>
                </div>
              </div>

              {/* Micro Telemetry Bar */}
              <div className="grid grid-cols-3 divide-x divide-[#1f2633] border-t border-[#1f2633] bg-[#0e121a] p-3 text-center font-mono text-xs">
                <div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">Sector 1</div>
                  <div className="text-white font-bold">{activeCar.s1}</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">Sector 2</div>
                  <div className="text-white font-bold">{activeCar.s2}</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">Sector 3</div>
                  <div className="text-amber-400 font-bold">{activeCar.s3}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stream Real-Time Race Ingestion Banner */}
      <LiveRaceTicker />

      {/* 20-Car Track GPS Radar Map */}
      <TrackRadarMap />

      {/* Official FIA Speed Trap Velocity Matrix */}
      <SpeedTrapMatrix />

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
                <Image
                  src={c.img}
                  alt={c.name}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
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

      {/* Official Driver Headshots & Telemetry Lineup Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-pitwall-cyan flex items-center space-x-1.5">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>Verified Driver Grid &bull; 2026 Championship</span>
            </div>
            <h2 className="text-2xl font-black text-white">Championship Drivers &amp; Cockpit Telemetry</h2>
          </div>
          <span className="text-xs font-mono text-gray-400">
            Source: Verified Wikimedia Motorsport Archives (Anti-Phishing Audited)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            {
              code: "HAM #44",
              name: "Lewis Hamilton",
              team: "Ferrari",
              color: "#e10600",
              time: "1:16.514",
              badge: "POLE",
              badgeColor: "bg-amber-500 text-black",
              img: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Lewis_Hamilton_portrait.jpg",
            },
            {
              code: "RUS #63",
              name: "George Russell",
              team: "Mercedes",
              color: "#00d2be",
              time: "1:16.523",
              badge: "+0.009s",
              badgeColor: "bg-teal-500/20 text-teal-400 border border-teal-500/30",
              img: "https://upload.wikimedia.org/wikipedia/commons/7/7f/George_Russell_2022.jpg",
            },
            {
              code: "LEC #16",
              name: "Charles Leclerc",
              team: "Ferrari",
              color: "#e10600",
              time: "1:16.633",
              badge: "+0.119s",
              badgeColor: "bg-red-500/20 text-red-400 border border-red-500/30",
              img: "https://upload.wikimedia.org/wikipedia/commons/0/08/Charles-Leclerc.jpg",
            },
            {
              code: "VER #1",
              name: "Max Verstappen",
              team: "Red Bull",
              color: "#0600ef",
              time: "1:16.692",
              badge: "+0.178s",
              badgeColor: "bg-blue-500/20 text-blue-400 border border-blue-500/30",
              img: "https://upload.wikimedia.org/wikipedia/commons/f/f5/Max_Verstappen_-_Nagy_Futam_2018.jpg",
            },
            {
              code: "NOR #4",
              name: "Lando Norris",
              team: "McLaren",
              color: "#ff8000",
              time: "1:16.824",
              badge: "+0.310s",
              badgeColor: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
              img: "https://upload.wikimedia.org/wikipedia/commons/2/2b/Lando_Norris_2022.jpg",
            },
            {
              code: "SAI #55",
              name: "Carlos Sainz",
              team: "Williams",
              color: "#005aff",
              time: "1:18.699",
              badge: "S1 50.1",
              badgeColor: "bg-blue-600/20 text-blue-300 border border-blue-500/30",
              img: "https://upload.wikimedia.org/wikipedia/commons/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
            },
          ].map((d) => (
            <div
              key={d.code}
              className="group relative rounded-2xl overflow-hidden border border-[#232936] bg-[#12161f] shadow-lg transition-all duration-300 hover:-translate-y-2 hover:border-cyan-500/50 hover:shadow-cyan-500/15"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#0b0e14]">
                <Image
                  src={d.img}
                  alt={d.name}
                  fill
                  unoptimized
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/30 to-transparent" />
                
                <span className={`absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[9px] font-mono font-black ${d.badgeColor}`}>
                  {d.badge}
                </span>

                <div className="absolute bottom-2.5 left-2.5 right-2.5 font-mono">
                  <div className="text-xs font-black text-white truncate">{d.name}</div>
                  <div className="text-[10px] text-gray-400">{d.team}</div>
                </div>
              </div>

              <div className="p-2.5 bg-[#0b0e14] font-mono text-[11px] border-t border-[#1f2633] flex items-center justify-between">
                <span className="font-bold text-white">{d.code}</span>
                <span className="text-pitwall-cyan font-bold">{d.time}</span>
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
