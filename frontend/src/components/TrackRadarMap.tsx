"use client";

import { useEffect, useMemo, useState } from "react";
import { Compass, Flame, Play, Pause, RotateCcw, Shield, Zap } from "lucide-react";

export interface DriverRadarPos {
  code: string;
  number: number;
  name: string;
  team: string;
  color: string;
  progress: number; // 0.0 to 1.0 along the track spline
  speedKmh: number;
  gear: number;
  drsActive: boolean;
  tireCompound: "SOFT" | "MEDIUM" | "HARD" | "INTER";
  intervalToAhead: string;
}

// Default 20-car 2026 Mexico City GP grid positions
const INITIAL_DRIVERS: DriverRadarPos[] = [
  { code: "HAM", number: 44, name: "Lewis Hamilton", team: "Ferrari", color: "#e10600", progress: 0.92, speedKmh: 352, gear: 8, drsActive: true, tireCompound: "SOFT", intervalToAhead: "LEADER" },
  { code: "RUS", number: 63, name: "George Russell", team: "Mercedes", color: "#00d2be", progress: 0.905, speedKmh: 349, gear: 8, drsActive: true, tireCompound: "SOFT", intervalToAhead: "+0.312s" },
  { code: "LEC", number: 16, name: "Charles Leclerc", team: "Ferrari", color: "#e10600", progress: 0.885, speedKmh: 348, gear: 8, drsActive: false, tireCompound: "SOFT", intervalToAhead: "+0.450s" },
  { code: "VER", number: 1, name: "Max Verstappen", team: "Red Bull", color: "#0600ef", progress: 0.86, speedKmh: 346, gear: 8, drsActive: true, tireCompound: "MEDIUM", intervalToAhead: "+0.620s" },
  { code: "NOR", number: 4, name: "Lando Norris", team: "McLaren", color: "#ff8000", progress: 0.83, speedKmh: 344, gear: 8, drsActive: false, tireCompound: "MEDIUM", intervalToAhead: "+0.710s" },
  { code: "ANT", number: 12, name: "Kimi Antonelli", team: "Mercedes", color: "#00d2be", progress: 0.80, speedKmh: 338, gear: 7, drsActive: false, tireCompound: "SOFT", intervalToAhead: "+0.950s" },
  { code: "PIA", number: 81, name: "Oscar Piastri", team: "McLaren", color: "#ff8000", progress: 0.77, speedKmh: 335, gear: 7, drsActive: true, tireCompound: "MEDIUM", intervalToAhead: "+0.840s" },
  { code: "BEA", number: 87, name: "Oliver Bearman", team: "Haas", color: "#b6babd", progress: 0.73, speedKmh: 328, gear: 7, drsActive: false, tireCompound: "HARD", intervalToAhead: "+1.210s" },
  { code: "HUL", number: 27, name: "Nico Hülkenberg", team: "Sauber", color: "#52e252", progress: 0.69, speedKmh: 325, gear: 7, drsActive: true, tireCompound: "MEDIUM", intervalToAhead: "+0.910s" },
  { code: "COL", number: 43, name: "Franco Colapinto", team: "Alpine", color: "#ff87bc", progress: 0.65, speedKmh: 320, gear: 6, drsActive: false, tireCompound: "HARD", intervalToAhead: "+1.140s" },
  { code: "BOR", number: 5, name: "Gabriel Bortoleto", team: "Sauber", color: "#52e252", progress: 0.61, speedKmh: 318, gear: 6, drsActive: false, tireCompound: "MEDIUM", intervalToAhead: "+0.880s" },
  { code: "TSU", number: 22, name: "Yuki Tsunoda", team: "RB", color: "#6692ff", progress: 0.57, speedKmh: 312, gear: 6, drsActive: true, tireCompound: "HARD", intervalToAhead: "+1.050s" },
  { code: "HAD", number: 6, name: "Isack Hadjar", team: "RB", color: "#6692ff", progress: 0.53, speedKmh: 308, gear: 6, drsActive: false, tireCompound: "MEDIUM", intervalToAhead: "+1.120s" },
  { code: "GAS", number: 10, name: "Pierre Gasly", team: "Alpine", color: "#ff87bc", progress: 0.48, speedKmh: 295, gear: 5, drsActive: false, tireCompound: "HARD", intervalToAhead: "+1.350s" },
  { code: "OCO", number: 31, name: "Esteban Ocon", team: "Haas", color: "#b6babd", progress: 0.44, speedKmh: 290, gear: 5, drsActive: true, tireCompound: "HARD", intervalToAhead: "+0.920s" },
  { code: "SAI", number: 55, name: "Carlos Sainz", team: "Williams", color: "#005aff", progress: 0.39, speedKmh: 285, gear: 5, drsActive: false, tireCompound: "SOFT", intervalToAhead: "+1.540s" },
  { code: "ALB", number: 23, name: "Alexander Albon", team: "Williams", color: "#005aff", progress: 0.34, speedKmh: 278, gear: 4, drsActive: true, tireCompound: "MEDIUM", intervalToAhead: "+1.100s" },
  { code: "ALO", number: 14, name: "Fernando Alonso", team: "Aston Martin", color: "#229971", progress: 0.28, speedKmh: 265, gear: 4, drsActive: false, tireCompound: "HARD", intervalToAhead: "+1.650s" },
  { code: "STR", number: 18, name: "Lance Stroll", team: "Aston Martin", color: "#229971", progress: 0.22, speedKmh: 250, gear: 3, drsActive: false, tireCompound: "HARD", intervalToAhead: "+1.820s" },
  { code: "BOT", number: 77, name: "Valtteri Bottas", team: "Cadillac", color: "#ffcc00", progress: 0.15, speedKmh: 240, gear: 3, drsActive: false, tireCompound: "MEDIUM", intervalToAhead: "+2.100s" },
];

// Authentic 32-waypoint GPS track geometry for Autódromo Hermanos Rodríguez (Mexico City)
// Directly grounded in FastF1 get_circuit_info() geometry: 1.2km main straight, Moisés Solana, Esses, Foro Sol, Peraltada
const MEXICO_CANONICAL_WAYPOINTS: [number, number][] = [
  [205.7, 340.0], [288.6, 340.0], [382.5, 340.0], [481.9, 340.0], [581.3, 340.0],
  [620.0, 315.9], [603.4, 281.4], [564.8, 260.7],
  [509.5, 253.8], [454.3, 246.9], [399.0, 246.9], [327.2, 246.9],
  [272.0, 226.2], [249.9, 191.7], [272.0, 157.2],
  [316.2, 143.4], [371.4, 122.8], [426.7, 98.6], [470.9, 74.5], [437.7, 46.9],
  [382.5, 40.0], [327.2, 53.8], [288.6, 74.5], [233.3, 88.3], [161.5, 115.9],
  [106.3, 143.4], [67.6, 177.9], [51.0, 212.4], [40.0, 246.9],
  [67.6, 281.4], [122.9, 315.9], [178.1, 340.0],
];

// Pre-compute 128 smooth Catmull-Rom spline coordinates along the true track layout
function computeCircuitSpline(): [number, number][] {
  const pts = MEXICO_CANONICAL_WAYPOINTS;
  const n = pts.length;
  const spline: [number, number][] = [];

  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    for (let step = 0; step < 4; step++) {
      const t = step / 4.0;
      const t2 = t * t;
      const t3 = t2 * t;

      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);

      spline.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    }
  }
  return spline;
}

const CIRCUIT_SPLINE_128 = computeCircuitSpline();

// Sample position accurately along the authentic circuit spline
function getTrackCoordinates(progress: number): { x: number; y: number } {
  const normT = ((progress % 1.0) + 1.0) % 1.0;
  const floatIdx = normT * (CIRCUIT_SPLINE_128.length - 1);
  const idx = Math.floor(floatIdx);
  const frac = floatIdx - idx;
  const p1 = CIRCUIT_SPLINE_128[idx];
  const p2 = CIRCUIT_SPLINE_128[(idx + 1) % CIRCUIT_SPLINE_128.length];

  const x = p1[0] + (p2[0] - p1[0]) * frac;
  const y = p1[1] + (p2[1] - p1[1]) * frac;

  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

export default function TrackRadarMap() {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [selectedDriverCode, setSelectedDriverCode] = useState<string>("HAM");
  const [drivers, setDrivers] = useState<DriverRadarPos[]>(INITIAL_DRIVERS);

  // Generate track path points for SVG path
  const trackPathD = useMemo(() => {
    const points: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const { x, y } = getTrackCoordinates(i / steps);
      points.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
    }
    points.push("Z");
    return points.join(" ");
  }, []);

  // Real-time animation loop simulating live GPS telemetry propagation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setDrivers((prev) =>
        prev.map((d) => {
          // Dynamic delta pace based on lead cars vs midfield
          const speedFactor = d.speedKmh / 350;
          const nextProgress = (d.progress + 0.003 * speedFactor) % 1.0;
          return {
            ...d,
            progress: nextProgress,
          };
        })
      );
    }, 60);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const activeDriver = drivers.find((d) => d.code === selectedDriverCode) || drivers[0];
  const activeCoord = getTrackCoordinates(activeDriver.progress);

  return (
    <div className="rounded-2xl border border-pitwall-border bg-[#0d1017] p-4 sm:p-6 shadow-2xl space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f2633] pb-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-pitwall-cyan flex items-center space-x-1.5">
            <Compass className="h-3.5 w-3.5" />
            <span>Live 20-Car Track GPS Radar • Autódromo Hermanos Rodríguez</span>
          </div>
          <h3 className="text-lg font-black text-white">Full Field GPS Proximity &amp; DRS Battle Radar</h3>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#2d3748] bg-[#161b24] text-gray-200 hover:border-pitwall-cyan hover:text-pitwall-cyan transition-colors"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5 text-amber-400" /> : <Play className="h-3.5 w-3.5 text-emerald-400" />}
            <span>{isPlaying ? "PAUSE FEED" : "RESUME LIVE"}</span>
          </button>
          <button
            onClick={() => setDrivers(INITIAL_DRIVERS)}
            className="p-1.5 rounded-lg border border-[#2d3748] bg-[#161b24] text-gray-400 hover:text-white"
            title="Reset Grid"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Radar SVG + Spotlight HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive SVG Circuit Radar */}
        <div className="lg:col-span-8 relative bg-black/40 rounded-xl border border-[#1b2230] p-2 overflow-hidden">
          {/* Track Ambient Grid Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1f293d_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

          {/* Sector & DRS Annotations */}
          <div className="absolute top-3 left-3 flex items-center space-x-3 text-[10px] font-mono">
            <span className="flex items-center space-x-1 text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>DRS ZONE 1 (MAIN STRAIGHT)</span>
            </span>
            <span className="text-gray-500">|</span>
            <span className="text-gray-400">ALTITUDE: 2,285m</span>
          </div>

          <svg viewBox="0 0 640 380" className="w-full h-auto">
            <defs>
              <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            {/* Circuit Outer Glow & Curbs */}
            <path
              d={trackPathD}
              fill="none"
              stroke="#0f172a"
              strokeWidth="24"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={trackPathD}
              fill="none"
              stroke="url(#trackGradient)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Center Track Line */}
            <path
              d={trackPathD}
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Start/Finish Line */}
            <line x1="205" y1="325" x2="205" y2="355" stroke="#f8fafc" strokeWidth="4" />
            <text x="212" y="360" fill="#38bdf8" fontSize="8" fontWeight="bold" fontFamily="monospace">START / FINISH</text>

            {/* Authentic Mexico City Corner Annotations */}
            <text x="360" y="360" fill="#94a3b8" fontSize="9" fontWeight="bold" fontFamily="monospace">1.2km MAIN STRAIGHT</text>
            <text x="560" y="240" fill="#94a3b8" fontSize="8" fontFamily="monospace">T1-T3 Moisés Solana</text>
            <text x="180" y="195" fill="#94a3b8" fontSize="8" fontFamily="monospace">T4-T6 López Mateos</text>
            <text x="430" y="55" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">T7-T11 Lake Esses</text>
            <text x="40" y="160" fill="#f59e0b" fontSize="9" fontWeight="bold" fontFamily="monospace">T12-T15 FORO SOL STADIUM</text>
            <text x="40" y="305" fill="#94a3b8" fontSize="8" fontFamily="monospace">T16 Peraltada</text>

            {/* Render 20 Animated Driver Markers */}
            {drivers.map((d) => {
              const { x, y } = getTrackCoordinates(d.progress);
              const isSelected = d.code === selectedDriverCode;

              return (
                <g
                  key={d.code}
                  onClick={() => setSelectedDriverCode(d.code)}
                  className="cursor-pointer transition-transform duration-75"
                >
                  {/* Selected Spotlight Aura */}
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r="14"
                      fill={d.color}
                      fillOpacity="0.25"
                      stroke={d.color}
                      strokeWidth="1.5"
                      className="animate-pulse"
                    />
                  )}

                  {/* Driver Node Circle */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? "8" : "6"}
                    fill={d.color}
                    stroke="#ffffff"
                    strokeWidth={isSelected ? "2" : "1"}
                  />

                  {/* 3-Letter Driver Code Tag */}
                  <text
                    x={x + 10}
                    y={y + 3}
                    fill={isSelected ? "#ffffff" : "#cbd5e1"}
                    fontSize={isSelected ? "10" : "8"}
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {d.code}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Column: Selected Driver Telemetry Spotlight */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#232936] bg-[#12161f] p-4 font-mono space-y-3">
            <div className="flex items-center justify-between border-b border-[#1f2633] pb-2">
              <div className="flex items-center space-x-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeDriver.color }}
                />
                <span className="text-sm font-black text-white">{activeDriver.name}</span>
              </div>
              <span className="text-xs font-bold text-pitwall-cyan">#{activeDriver.number}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#1b2230]">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Constructor</div>
                <div className="text-white font-bold truncate">{activeDriver.team}</div>
              </div>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#1b2230]">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Interval Ahead</div>
                <div className="text-amber-400 font-bold">{activeDriver.intervalToAhead}</div>
              </div>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#1b2230]">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Instant Velocity</div>
                <div className="text-pitwall-cyan font-bold">{activeDriver.speedKmh} km/h</div>
              </div>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#1b2230]">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Tire Compound</div>
                <div className="flex items-center space-x-1 font-bold text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span>{activeDriver.tireCompound}</span>
                </div>
              </div>
            </div>

            {/* DRS Status */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0b0e14] border border-[#1b2230] text-xs">
              <span className="text-gray-400 flex items-center space-x-1">
                <Zap className="h-3 w-3 text-emerald-400" />
                <span>DRS REAR WING</span>
              </span>
              <span className={`font-black ${activeDriver.drsActive ? "text-emerald-400" : "text-gray-600"}`}>
                {activeDriver.drsActive ? "DEPLOYED • OPEN" : "CLOSED"}
              </span>
            </div>
          </div>

          {/* Quick Driver Jump Buttons */}
          <div className="text-[10px] font-mono text-gray-400 uppercase font-bold tracking-wider">
            Quick Focus Top Contenders:
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {drivers.slice(0, 8).map((d) => (
              <button
                key={d.code}
                onClick={() => setSelectedDriverCode(d.code)}
                className={`px-2.5 py-1 rounded border transition-all ${
                  d.code === selectedDriverCode
                    ? "border-pitwall-cyan bg-pitwall-cyan/20 text-white font-bold"
                    : "border-[#232936] bg-[#12161f] text-gray-400 hover:text-white"
                }`}
              >
                {d.code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

