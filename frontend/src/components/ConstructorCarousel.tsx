"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import F1Image from "@/components/F1Image";
import { useTeamTheme, TeamId } from "@/context/TeamThemeContext";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  Flame,
  Gauge,
  Layers,
  Sparkles,
  Zap,
} from "lucide-react";

export interface ConstructorSpec {
  id: string;
  name: string;
  fullName: string;
  chassis: string;
  engine: string;
  power: string;
  vmax: string;
  zeroToHundred: string;
  downforceRating: string;
  liveryColor: string;
  accentColor: string;
  titleSponsor: string;
  sponsors: string[];
  drivers: Array<{ name: string; number: number; flag: string }>;
  quote: string;
  img: string;
  watermark: string;
}

export const CONSTRUCTORS: ConstructorSpec[] = [
  {
    id: "ferrari",
    name: "Ferrari",
    fullName: "Scuderia Ferrari HP",
    chassis: "SF-26 Single-Seater",
    engine: "Ferrari 066/12 1.6L V6 Turbo Hybrid",
    power: "1,040+ BHP (350kW ERS-K)",
    vmax: "354.8 km/h",
    zeroToHundred: "2.15 sec",
    downforceRating: "9.8 / 10",
    liveryColor: "#e10600",
    accentColor: "#ff3b30",
    titleSponsor: "HP",
    sponsors: ["HP", "Shell", "Santander", "Pirelli", "Ray-Ban", "VGW Play"],
    drivers: [
      { name: "Lewis Hamilton", number: 44, flag: "🇬🇧" },
      { name: "Charles Leclerc", number: 16, flag: "🇲🇨" },
    ],
    quote: "Engineered in Maranello to conquer the 2026 ground-effect aerodynamics regulations.",
    img: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
    watermark: "FERRARI",
  },
  {
    id: "mclaren",
    name: "McLaren",
    fullName: "McLaren Formula 1 Team",
    chassis: "MCL39 High-Downforce",
    engine: "Mercedes-AMG M15 High Performance V6",
    power: "1,030+ BHP (350kW ERS-K)",
    vmax: "352.4 km/h",
    zeroToHundred: "2.18 sec",
    downforceRating: "9.9 / 10",
    liveryColor: "#ff8000",
    accentColor: "#ffa333",
    titleSponsor: "Google Chrome",
    sponsors: ["Google Chrome", "OKX", "Monster Energy", "Pirelli", "Dell"],
    drivers: [
      { name: "Lando Norris", number: 4, flag: "🇬🇧" },
      { name: "Oscar Piastri", number: 81, flag: "🇦🇺" },
    ],
    quote: "Woking aerodynamic excellence featuring active dual-vortex front wing flex.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "MCLAREN",
  },
  {
    id: "mercedes",
    name: "Mercedes-AMG",
    fullName: "Mercedes-AMG PETRONAS F1 Team",
    chassis: "F1 W17 E-Performance",
    engine: "Mercedes-AMG F1 M16 1.6L V6 Hybrid",
    power: "1,035+ BHP (350kW ERS-K)",
    vmax: "353.6 km/h",
    zeroToHundred: "2.16 sec",
    downforceRating: "9.7 / 10",
    liveryColor: "#00d2be",
    accentColor: "#27f4d2",
    titleSponsor: "PETRONAS",
    sponsors: ["PETRONAS", "INEOS", "TeamViewer", "Pirelli", "IWC Schaffhausen"],
    drivers: [
      { name: "George Russell", number: 63, flag: "🇬🇧" },
      { name: "Kimi Antonelli", number: 12, flag: "🇮🇹" },
    ],
    quote: "Brackley chassis integration with predictive active suspension damping telemetry.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "MERCEDES",
  },
  {
    id: "cadillac",
    name: "Cadillac F1",
    fullName: "Cadillac Formula 1 Team",
    chassis: "Cadillac CT-F1 // 01",
    engine: "GM Performance Twin-Turbo V6 Hybrid",
    power: "1,025+ BHP (350kW ERS-K)",
    vmax: "351.2 km/h",
    zeroToHundred: "2.21 sec",
    downforceRating: "9.6 / 10",
    liveryColor: "#d97706",
    accentColor: "#fbbf24",
    titleSponsor: "GM Performance",
    sponsors: ["GM Performance", "TWG Global", "Pirelli", "Tommy Hilfiger"],
    drivers: [
      { name: "Valtteri Bottas", number: 77, flag: "🇫🇮" },
      { name: "Sergio Pérez", number: 11, flag: "🇲🇽" },
    ],
    quote: "The 11th constructor entry bringing American V8 heritage into hybrid Formula 1.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
    watermark: "CADILLAC",
  },
  {
    id: "redbull",
    name: "Red Bull Racing",
    fullName: "Oracle Red Bull Racing",
    chassis: "RB21 Venturi Aero",
    engine: "Ford Red Bull Powertrains V6 Hybrid",
    power: "1,045+ BHP (350kW ERS-K)",
    vmax: "354.2 km/h",
    zeroToHundred: "2.14 sec",
    downforceRating: "10.0 / 10",
    liveryColor: "#0b132b",
    accentColor: "#ffd600",
    titleSponsor: "Oracle",
    sponsors: ["Oracle", "Bybit", "Tag Heuer", "Honda", "Pirelli", "Mobil 1"],
    drivers: [
      { name: "Max Verstappen", number: 1, flag: "🇳🇱" },
      { name: "Liam Lawson", number: 30, flag: "🇳🇿" },
    ],
    quote: "Milton Keynes benchmark aero design featuring high-velocity underfloor venturi tunnels.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "RED BULL",
  },
  {
    id: "astonmartin",
    name: "Aston Martin",
    fullName: "Aston Martin Aramco F1 Team",
    chassis: "AMR26 Aero Evolution",
    engine: "Honda Works V6 Turbo Hybrid",
    power: "1,032+ BHP (350kW ERS-K)",
    vmax: "352.0 km/h",
    zeroToHundred: "2.19 sec",
    downforceRating: "9.7 / 10",
    liveryColor: "#00594f",
    accentColor: "#00ff88",
    titleSponsor: "Aramco",
    sponsors: ["Aramco", "Cognizant", "Honda", "Pirelli", "Boss", "Valvoline"],
    drivers: [
      { name: "Fernando Alonso", number: 14, flag: "🇪🇸" },
      { name: "Lance Stroll", number: 18, flag: "🇨🇦" },
    ],
    quote: "Silverstone state-of-the-art wind tunnel development with Works Honda hybrid output.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "ASTON",
  },
  {
    id: "alpine",
    name: "Alpine",
    fullName: "BWT Alpine Formula 1 Team",
    chassis: "A526 Enstone Chassis",
    engine: "Mercedes-AMG High Performance V6",
    power: "1,028+ BHP (350kW ERS-K)",
    vmax: "351.8 km/h",
    zeroToHundred: "2.20 sec",
    downforceRating: "9.5 / 10",
    liveryColor: "#0090ff",
    accentColor: "#ff87bc",
    titleSponsor: "BWT",
    sponsors: ["BWT", "Castrol", "Kappa", "Pirelli", "Binance"],
    drivers: [
      { name: "Pierre Gasly", number: 10, flag: "🇫🇷" },
      { name: "Jack Doohan", number: 7, flag: "🇦🇺" },
    ],
    quote: "Enstone composite aerodynamics matched with high-velocity Mercedes hybrid powertrain.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "ALPINE",
  },
  {
    id: "haas",
    name: "Haas F1",
    fullName: "MoneyGram Haas F1 Team",
    chassis: "VF-26 Ferrari Partner",
    engine: "Ferrari 066/12 Customer Spec Hybrid",
    power: "1,022+ BHP (350kW ERS-K)",
    vmax: "351.0 km/h",
    zeroToHundred: "2.22 sec",
    downforceRating: "9.4 / 10",
    liveryColor: "#e5e7eb",
    accentColor: "#e10600",
    titleSponsor: "MoneyGram",
    sponsors: ["MoneyGram", "Haas Automation", "Chipotle", "Pirelli", "Palm Angels"],
    drivers: [
      { name: "Oliver Bearman", number: 87, flag: "🇬🇧" },
      { name: "Esteban Ocon", number: 31, flag: "🇫🇷" },
    ],
    quote: "Kannapolis and Maranello technical partnership maximizing mechanical grip and tire wear.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
    watermark: "HAAS F1",
  },
  {
    id: "racingbulls",
    name: "Racing Bulls",
    fullName: "Visa Cash App RB F1 Team",
    chassis: "VCARB 02/03",
    engine: "Honda RBPT 1.6L V6 Hybrid",
    power: "1,030+ BHP (350kW ERS-K)",
    vmax: "352.5 km/h",
    zeroToHundred: "2.18 sec",
    downforceRating: "9.6 / 10",
    liveryColor: "#1634ca",
    accentColor: "#22c55e",
    titleSponsor: "Visa Cash App",
    sponsors: ["Visa", "Cash App", "Hugo", "Red Bull", "Pirelli", "Orlen"],
    drivers: [
      { name: "Yuki Tsunoda", number: 22, flag: "🇯🇵" },
      { name: "Liam Lawson", number: 30, flag: "🇳🇿" },
    ],
    quote: "Faenza agility integrating Red Bull Technology rear-end suspension geometry.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "VCARB",
  },
  {
    id: "audi",
    name: "Audi F1",
    fullName: "Audi Revolut Formula 1 Team",
    chassis: "Audi R26 Works Entry",
    engine: "Audi Neuburg Works V6 Turbo Hybrid",
    power: "1,038+ BHP (350kW ERS-K)",
    vmax: "353.1 km/h",
    zeroToHundred: "2.17 sec",
    downforceRating: "9.8 / 10",
    liveryColor: "#d4d4d8",
    accentColor: "#ff0033",
    titleSponsor: "Audi Sport / Revolut",
    sponsors: ["Audi Sport", "Revolut", "BP / Castrol", "Pirelli", "Tag Heuer"],
    drivers: [
      { name: "Nico Hülkenberg", number: 27, flag: "🇩🇪" },
      { name: "Gabriel Bortoleto", number: 5, flag: "🇧🇷" },
    ],
    quote: "Ingolstadt and Neuburg factory works debut with proprietary high-efficiency hybrid core.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "AUDI F1",
  },
  {
    id: "williams",
    name: "Williams",
    fullName: "Williams Racing",
    chassis: "FW48 Grove Chassis",
    engine: "Mercedes-AMG High Performance V6",
    power: "1,026+ BHP (350kW ERS-K)",
    vmax: "353.4 km/h",
    zeroToHundred: "2.19 sec",
    downforceRating: "9.5 / 10",
    liveryColor: "#005aff",
    accentColor: "#00a0de",
    titleSponsor: "Komatsu / Gulf",
    sponsors: ["Komatsu", "Gulf Oil", "Duracell", "Kraken", "Pirelli"],
    drivers: [
      { name: "Alex Albon", number: 23, flag: "🇹🇭" },
      { name: "Carlos Sainz", number: 55, flag: "🇪🇸" },
    ],
    quote: "Grove aerodynamic overhaul featuring low-drag straightline efficiency and Sainz telemetry.",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
    watermark: "WILLIAMS",
  },
];

export default function ConstructorCarousel() {
  const { activeTeamId, setTeam } = useTeamTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageError, setImageError] = useState<Record<string, boolean>>({});

  // Sync external team theme to carousel
  useEffect(() => {
    const idx = CONSTRUCTORS.findIndex((c) => c.id === activeTeamId);
    if (idx !== -1 && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  }, [activeTeamId, activeIndex]);

  const current = CONSTRUCTORS[activeIndex];

  // Auto-slide every 7 seconds when user isn't hovering
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const nextIdx = (prev + 1) % CONSTRUCTORS.length;
        setTeam(CONSTRUCTORS[nextIdx].id as TeamId);
        return nextIdx;
      });
    }, 7000);
    return () => clearInterval(timer);
  }, [isPaused, setTeam]);

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + CONSTRUCTORS.length) % CONSTRUCTORS.length;
    setActiveIndex(nextIdx);
    setTeam(CONSTRUCTORS[nextIdx].id as TeamId);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % CONSTRUCTORS.length;
    setActiveIndex(nextIdx);
    setTeam(CONSTRUCTORS[nextIdx].id as TeamId);
  };

  const handleSelectTeam = (idx: number) => {
    setActiveIndex(idx);
    setTeam(CONSTRUCTORS[idx].id as TeamId);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#06080e] p-6 sm:p-10 shadow-2xl transition-all duration-700 font-sans"
      style={{
        boxShadow: `0 0 100px -30px ${current.liveryColor}40`,
      }}
    >
      {/* Background Radial Ambient Glow matching Active Constructor */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full blur-[140px] opacity-25 transition-all duration-1000"
        style={{ backgroundColor: current.liveryColor }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full blur-[140px] opacity-20 transition-all duration-1000"
        style={{ backgroundColor: current.accentColor }}
      />

      {/* Massive Background Watermark Typography */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-5 select-none">
        <span
          className="text-[14vw] font-black uppercase tracking-tighter text-white font-mono"
          style={{ WebkitTextStroke: "2px rgba(255,255,255,0.2)" }}
        >
          {current.watermark}
        </span>
      </div>

      {/* Top Header: Section Identity & Navigation Buttons */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <span
              className="h-2 w-2 rounded-full animate-ping"
              style={{ backgroundColor: current.liveryColor }}
            />
            <span
              className="text-xs font-mono font-bold uppercase tracking-widest"
              style={{ color: current.accentColor }}
            >
              2026 WORLD CONSTRUCTORS CHAMPIONSHIP // KINETIC SHOWCASE
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white font-mono mt-1">
            {current.fullName}
          </h2>
        </div>

        {/* Navigation Arrow Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrev}
            aria-label="Previous Constructor"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0c1017]/80 backdrop-blur-md text-gray-300 transition-all hover:border-white/30 hover:bg-[#161c27] hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={handleNext}
            aria-label="Next Constructor"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0c1017]/80 backdrop-blur-md text-gray-300 transition-all hover:border-white/30 hover:bg-[#161c27] hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Constructor Quick Switcher Pills */}
      <div className="relative z-10 flex flex-wrap gap-2 pt-6">
        {CONSTRUCTORS.map((team, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={team.id}
              onClick={() => handleSelectTeam(idx)}
              className={`flex items-center space-x-2.5 rounded-xl px-4 py-2 text-xs font-bold transition-all border ${
                isActive
                  ? "bg-white/10 border-white/30 text-white shadow-lg backdrop-blur-md"
                  : "bg-[#0b0e14]/60 border-white/5 text-gray-400 hover:text-gray-200 hover:border-white/15"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: team.liveryColor }}
              />
              <span className="font-mono uppercase">{team.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Kinetic Showcase Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-8">
        {/* Left Column: Chassis Photography & Aerodynamic Imagery */}
        <div className="lg:col-span-7 relative group">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-tr from-[#0a0d14] to-[#121622] shadow-2xl">
            <F1Image
              src={[current.img, "/images/f1_car_studio.jpg"]}
              alt={`${current.name} Single-Seater Formula 1`}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              fallbackBadge={{
                label: current.chassis,
                teamColor: current.liveryColor,
                accentColor: current.accentColor,
              }}
            />

            {/* Tactical Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
              <span className="rounded-lg bg-black/80 backdrop-blur-md px-3 py-1 font-mono text-[11px] font-black uppercase text-white border border-white/10">
                {current.chassis}
              </span>
              <span
                className="rounded-lg px-3 py-1 font-mono text-[11px] font-black uppercase border"
                style={{
                  backgroundColor: `${current.liveryColor}25`,
                  borderColor: current.liveryColor,
                  color: current.accentColor,
                }}
              >
                VMAX: {current.vmax}
              </span>
            </div>

            {/* Corner Badge: Driver Pair */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div className="flex items-center space-x-2">
                {current.drivers.map((d) => (
                  <div
                    key={d.number}
                    className="flex items-center space-x-1.5 rounded-lg bg-black/85 backdrop-blur-md px-2.5 py-1 border border-white/15 text-xs text-white font-mono"
                  >
                    <span>{d.flag}</span>
                    <span className="font-bold">{d.name}</span>
                    <span
                      className="font-black ml-1 px-1 rounded text-[10px]"
                      style={{ backgroundColor: current.liveryColor }}
                    >
                      #{d.number}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Telemetry & Spec Matrix */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-gray-400">
              AERODYNAMIC &amp; HYBRID POWERTRAIN ARCHITECTURE
            </span>
            <p className="mt-2 text-sm text-gray-300 italic border-l-2 pl-3 border-white/20">
              "{current.quote}"
            </p>
          </div>

          {/* Key Metric Gauges */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#0c1017]/80 p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between text-gray-400 text-[10px] font-mono">
                <span>ESTIMATED POWER</span>
                <Zap className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">
                {current.power}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0c1017]/80 p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between text-gray-400 text-[10px] font-mono">
                <span>0 — 100 KM/H</span>
                <Activity className="h-3.5 w-3.5 text-cyan-400" />
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">
                {current.zeroToHundred}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0c1017]/80 p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between text-gray-400 text-[10px] font-mono">
                <span>DOWNFORCE RATING</span>
                <Gauge className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">
                {current.downforceRating}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0c1017]/80 p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between text-gray-400 text-[10px] font-mono">
                <span>ENGINE ARCHITECTURE</span>
                <Cpu className="h-3.5 w-3.5 text-rose-400" />
              </div>
              <div className="text-xs font-bold text-gray-200 mt-1 line-clamp-1">
                {current.engine}
              </div>
            </div>
          </div>

          {/* Official Commercial Partners & Technical Sponsors */}
          <div className="rounded-xl border border-white/10 bg-[#0c1017]/80 p-3.5 backdrop-blur-md">
            <div className="flex items-center justify-between text-gray-400 text-[10px] font-mono mb-2">
              <span className="text-amber-400 font-bold uppercase">OFFICIAL SPONSORS // {current.titleSponsor}</span>
              <span className="text-white/40">FIA HOMOLOGATED</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {current.sponsors.map((sponsor) => (
                <span
                  key={sponsor}
                  className="rounded-md border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] font-mono font-bold text-white/90"
                >
                  {sponsor}
                </span>
              ))}
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                PIRELLI (TYRES)
              </span>
            </div>
          </div>

          {/* Interactive Inspection CTA */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/studio"
              className="flex-1 inline-flex items-center justify-center space-x-2 rounded-xl py-3 px-5 font-mono text-xs font-black uppercase text-black transition-all shadow-lg hover:brightness-110"
              style={{ backgroundColor: current.accentColor }}
            >
              <Eye className="h-4 w-4" />
              <span>LAUNCH 3D TELEMETRY STUDIO</span>
            </Link>
            <Link
              href="/strategy"
              className="inline-flex items-center justify-center space-x-2 rounded-xl border border-white/15 bg-white/5 py-3 px-5 font-mono text-xs font-bold uppercase text-white transition-all hover:bg-white/10"
            >
              <span>RACE STRATEGY</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar: 5-Segment Track Indicator */}
      <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center space-x-2">
          {CONSTRUCTORS.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                i === activeIndex
                  ? "bg-white shadow-[0_0_8px_#ffffff]"
                  : "bg-white/15 hover:bg-white/30"
              }`}
            />
          ))}
        </div>
        <div className="font-mono text-xs text-gray-500 select-none">
          <span className="text-white font-bold">0{activeIndex + 1}</span> / 0{CONSTRUCTORS.length}
        </div>
      </div>
    </section>
  );
}

