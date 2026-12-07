"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import F1Image from "@/components/F1Image";
import { useTeamTheme, TeamId } from "@/context/TeamThemeContext";
import {
  Activity,
  ArrowRight,
  Award,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  Flame,
  Gauge,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";

export interface HeroDriverConfig {
  driverName: string;
  driverNumber: string;
  constructorName: string;
  chassis: string;
  color: string;
  accentColor: string;
  driverImgSources: string[];
  carImgSources: string[];
  poleLap: string;
  vmax: string;
  points: string;
  position: string;
  titleSponsor: string;
  sponsors: string[];
}

const HERO_CONTENDERS: Record<string, HeroDriverConfig> = {
  HAMILTON: {
    driverName: "Lewis Hamilton",
    driverNumber: "44",
    constructorName: "Scuderia Ferrari HP",
    chassis: "Ferrari SF-26 F1",
    color: "#e10600",
    accentColor: "#ff3b30",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LEWHAM01_Lewis_Hamilton/lewham01.png",
      "https://upload.wikimedia.org/wikipedia/commons/3/39/Lewis_Hamilton_2024_Chinese_GP.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.514",
    vmax: "354.8 KM/H",
    points: "460 PTS",
    position: "01 POS",
    titleSponsor: "HP",
    sponsors: ["HP", "Shell", "Santander", "Pirelli"],
  },
  VERSTAPPEN: {
    driverName: "Max Verstappen",
    driverNumber: "01",
    constructorName: "Oracle Red Bull Racing",
    chassis: "Red Bull RB21 Venturi",
    color: "#0b132b",
    accentColor: "#ffd600",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png",
      "https://upload.wikimedia.org/wikipedia/commons/e/e7/Max_Verstappen_2024_Chinese_GP_%28cropped%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
      "https://upload.wikimedia.org/wikipedia/commons/c/c2/2026_Chinese_GP_-_Red_Bull_-_Max_Verstappen_-_FP1.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.520",
    vmax: "354.2 KM/H",
    points: "442 PTS",
    position: "02 POS",
    titleSponsor: "Oracle",
    sponsors: ["Oracle", "Mobil 1", "Bybit", "Pirelli"],
  },
  NORRIS: {
    driverName: "Lando Norris",
    driverNumber: "04",
    constructorName: "McLaren Formula 1 Team",
    chassis: "McLaren MCL39 F1",
    color: "#ff8000",
    accentColor: "#ffa333",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LANNOR01_Lando_Norris/lannor01.png",
      "https://upload.wikimedia.org/wikipedia/commons/a/ae/Lando_Norris%2CChinese_GP_2024.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.824",
    vmax: "352.4 KM/H",
    points: "395 PTS",
    position: "03 POS",
    titleSponsor: "Mastercard",
    sponsors: ["Mastercard", "Google Chrome", "Cisco", "Pirelli"],
  },
  RUSSELL: {
    driverName: "George Russell",
    driverNumber: "63",
    constructorName: "Mercedes-AMG PETRONAS",
    chassis: "Mercedes-AMG W17 F1",
    color: "#00d2be",
    accentColor: "#27f4d2",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/G/GEORUS01_George_Russell/georus01.png",
      "https://upload.wikimedia.org/wikipedia/commons/7/7f/George_Russell_2022.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.523",
    vmax: "353.6 KM/H",
    points: "382 PTS",
    position: "04 POS",
    titleSponsor: "PETRONAS",
    sponsors: ["PETRONAS", "INEOS", "TeamViewer", "Pirelli"],
  },
  HERTA: {
    driverName: "Colton Herta",
    driverNumber: "26",
    constructorName: "Cadillac Formula 1 Team",
    chassis: "Cadillac TWG-01 F1",
    color: "#1e1e1e",
    accentColor: "#f59e0b",
    driverImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Valtteri_Bottas_2023_Austrian_GP.jpg/800px-Valtteri_Bottas_2023_Austrian_GP.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.912",
    vmax: "351.8 KM/H",
    points: "148 PTS",
    position: "06 POS",
    titleSponsor: "TWG Global / GM",
    sponsors: ["TWG Global", "GM Performance", "Mobil 1", "Pirelli"],
  },
  ALONSO: {
    driverName: "Fernando Alonso",
    driverNumber: "14",
    constructorName: "Aston Martin Aramco F1 Team",
    chassis: "Aston Martin AMR26",
    color: "#00594f",
    accentColor: "#2de0a5",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/F/FERALO01_Fernando_Alonso/feralo01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Fernando_Alonso_2022_Formula_One_tests_Barcelona.jpg/800px-Fernando_Alonso_2022_Formula_One_tests_Barcelona.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Fernando_Alonso_2022_Formula_One_tests_Barcelona_%28cropped%29.jpg/1280px-Fernando_Alonso_2022_Formula_One_tests_Barcelona_%28cropped%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.640",
    vmax: "353.1 KM/H",
    points: "320 PTS",
    position: "05 POS",
    titleSponsor: "Aramco",
    sponsors: ["Aramco", "Honda", "Cognizant", "Pirelli"],
  },
  GASLY: {
    driverName: "Pierre Gasly",
    driverNumber: "10",
    constructorName: "BWT Alpine F1 Team",
    chassis: "Alpine A526 F1",
    color: "#0093cc",
    accentColor: "#ff87b2",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/P/PIEGAS01_Pierre_Gasly/piegas01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Pierre_Gasly_2022.jpg/800px-Pierre_Gasly_2022.jpg",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Pierre_Gasly_2022_Formula_One_tests_Barcelona.jpg/1280px-Pierre_Gasly_2022_Formula_One_tests_Barcelona.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:17.020",
    vmax: "350.9 KM/H",
    points: "112 PTS",
    position: "07 POS",
    titleSponsor: "BWT",
    sponsors: ["BWT", "Castrol", "Binance", "Pirelli"],
  },
  BEARMAN: {
    driverName: "Oliver Bearman",
    driverNumber: "87",
    constructorName: "MoneyGram Haas F1 Team",
    chassis: "Haas VF-26",
    color: "#b6babd",
    accentColor: "#e10600",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/O/OLIBEA01_Oliver_Bearman/olibea01.png",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:17.180",
    vmax: "349.8 KM/H",
    points: "88 PTS",
    position: "08 POS",
    titleSponsor: "MoneyGram",
    sponsors: ["MoneyGram", "Haas Automation", "Chipotle", "Pirelli"],
  },
  TSUNODA: {
    driverName: "Yuki Tsunoda",
    driverNumber: "22",
    constructorName: "Visa Cash App RB (VCARB)",
    chassis: "VCARB 03 F1",
    color: "#6692ff",
    accentColor: "#99b8ff",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/Y/YUKTSU01_Yuki_Tsunoda/yuktsu01.png",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:17.110",
    vmax: "351.2 KM/H",
    points: "96 PTS",
    position: "09 POS",
    titleSponsor: "Visa Cash App",
    sponsors: ["Visa", "Cash App", "Hugo", "Pirelli"],
  },
  HULKENBERG: {
    driverName: "Nico Hülkenberg",
    driverNumber: "27",
    constructorName: "Audi Revolut F1 Team",
    chassis: "Audi R26-e F1",
    color: "#525252",
    accentColor: "#f30000",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/N/NICHUL01_Nico_Hulkenberg/nichul01.png",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.890",
    vmax: "352.8 KM/H",
    points: "135 PTS",
    position: "10 POS",
    titleSponsor: "Revolut / Audi Sport",
    sponsors: ["Revolut", "Audi Sport", "BP Castrol", "Pirelli"],
  },
  ALBON: {
    driverName: "Alex Albon",
    driverNumber: "23",
    constructorName: "Williams Racing",
    chassis: "Williams FW48",
    color: "#005aff",
    accentColor: "#00a0de",
    driverImgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/A/ALEALB01_Alexander_Albon/alealb01.png",
      "/images/f1_car_studio.jpg",
    ],
    carImgSources: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      "/images/f1_car_studio.jpg",
    ],
    poleLap: "1:16.940",
    vmax: "353.4 KM/H",
    points: "124 PTS",
    position: "11 POS",
    titleSponsor: "Komatsu / Gulf",
    sponsors: ["Komatsu", "Gulf Oil", "Duracell", "Pirelli"],
  },
};

export default function GrandPrixHero() {
  const { theme, setTeam, activeTeamId } = useTeamTheme();
  const [activeDriverKey, setActiveDriverKey] = useState<string>("HAMILTON");
  const [countdown, setCountdown] = useState({ days: 7, hours: 16, mins: 48, secs: 20 });

  // Synchronize driver selection when external theme changes across all 11 teams
  useEffect(() => {
    const teamToDriverMap: Record<string, string> = {
      ferrari: "HAMILTON",
      redbull: "VERSTAPPEN",
      mclaren: "NORRIS",
      mercedes: "RUSSELL",
      cadillac: "HERTA",
      astonmartin: "ALONSO",
      alpine: "GASLY",
      haas: "BEARMAN",
      racingbulls: "TSUNODA",
      audi: "HULKENBERG",
      williams: "ALBON",
    };
    const targetDriver = teamToDriverMap[activeTeamId];
    if (targetDriver && targetDriver !== activeDriverKey) {
      setActiveDriverKey(targetDriver);
    }
  }, [activeTeamId, activeDriverKey]);

  const contender = HERO_CONTENDERS[activeDriverKey] || HERO_CONTENDERS.HAMILTON;

  // Live ticking countdown to Grand Prix
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        return { ...prev, days: Math.max(0, prev.days - 1), hours: 23, mins: 59, secs: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSelectDriver = (key: string) => {
    setActiveDriverKey(key);
    const driverToTeamMap: Record<string, TeamId> = {
      HAMILTON: "ferrari",
      VERSTAPPEN: "redbull",
      NORRIS: "mclaren",
      RUSSELL: "mercedes",
      HERTA: "cadillac",
      ALONSO: "astonmartin",
      GASLY: "alpine",
      BEARMAN: "haas",
      TSUNODA: "racingbulls",
      HULKENBERG: "audi",
      ALBON: "williams",
    };
    const targetTeam = driverToTeamMap[key];
    if (targetTeam) setTeam(targetTeam);
  };

  return (
    <section
      className="relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-14 shadow-2xl font-sans text-white border transition-all duration-700 ease-in-out"
      style={{
        background: theme.darkGradient,
        borderColor: theme.borderTint,
        boxShadow: `0 25px 60px -15px ${theme.glowColor}`,
      }}
    >
      {/* Background Track Speed Overlay & Atmospheric Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.15)_0%,transparent_50%)]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-black/60 blur-[100px]" />

      {/* Subtle Carbon Weave Pattern across the upper Crimson Header */}
      <div className="pointer-events-none absolute inset-0 opacity-10 carbon-weave mix-blend-overlay" />

      {/* Top Navbar Strip inside Hero (Matching Box-Box layout) */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-6 mb-8">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 rounded-xl bg-black/40 backdrop-blur-md px-3 py-1.5 border border-white/15">
            <span
              className="h-2.5 w-2.5 rounded-full animate-ping"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span className="font-mono text-xs font-black uppercase tracking-wider text-white">
              PITWALL OS // {theme.name}
            </span>
          </div>
          <span className="text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
            TITLE: {contender.titleSponsor}
          </span>
          <span className="hidden sm:inline text-xs font-mono text-white/50">/// 创造</span>
        </div>

        {/* Quick Driver Contender Selector Carousel / Pills */}
        <div className="flex items-center space-x-1.5 bg-black/50 backdrop-blur-md p-1.5 rounded-xl border border-white/15 text-xs font-mono overflow-x-auto max-w-full">
          {(Object.keys(HERO_CONTENDERS) as Array<keyof typeof HERO_CONTENDERS>).map((key) => {
            const item = HERO_CONTENDERS[key];
            const isActive = activeDriverKey === key;
            return (
              <button
                key={key}
                onClick={() => handleSelectDriver(key)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-white text-black shadow-md font-black scale-105"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                #{item.driverNumber} {item.driverName.split(" ").slice(-1)[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Hero Showcase: Left Typography vs Right Driver/Car Layering */}
      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Bold Box-Box Style Headlines & CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-3 text-xs font-mono text-white/60 tracking-widest uppercase">
              <span className="text-amber-400 font-black">//////</span>
              <span>2026 WORLD CHAMPIONSHIP SPEC</span>
              <span>创造</span>
            </div>
            <h1 className="text-7xl sm:text-8xl lg:text-9xl font-black lowercase tracking-tighter text-white font-mono leading-none drop-shadow-md">
              create
            </h1>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold uppercase tracking-tight text-white/95 font-sans">
              YOUR OWN FORMULA 1 EXPERIENCE
            </h2>
          </div>

          <p className="text-sm sm:text-base text-white/80 max-w-xl font-sans leading-relaxed">
            Real-time 50Hz telemetry, 3D single-seater inspection with official team sponsor decals, live sector deltas, and multi-phase qualifying engine — engineered with zero-cloud lag.
          </p>

          {/* Action Button Pills (White pill button like Box Box Collaborate + Glass secondary) */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/studio"
              className="inline-flex items-center space-x-2.5 rounded-full bg-white px-7 py-4 text-xs font-black uppercase text-black shadow-xl transition-all hover:scale-105 hover:bg-gray-100 font-mono"
            >
              <Zap className="h-4 w-4 text-[#e10600]" />
              <span>ENTER LIVE PIT WALL</span>
              <ArrowRight className="h-4 w-4 text-black" />
            </Link>

            <Link
              href="#3d-showroom"
              className="inline-flex items-center space-x-2 rounded-full border border-white/30 bg-black/30 backdrop-blur-md px-6 py-4 text-xs font-bold uppercase text-white transition-all hover:bg-black/50 hover:border-white font-mono"
            >
              <Compass className="h-4 w-4 text-white" />
              <span>INSPECT 3D CAR & DECALS</span>
            </Link>
          </div>

          {/* Official Commercial Partners Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono text-white/70">
            <span className="text-amber-400 font-bold uppercase">OFFICIAL SPONSORS:</span>
            {contender.sponsors.map((sp, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-white/10 border border-white/15 text-white/90 font-bold"
              >
                {sp}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Layered Driver & 3D Single-Seater with Floating Holographic Cards */}
        <div className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] sm:min-h-[480px]">
          {/* Ambient Lighting Ring behind Driver */}
          <div
            className="absolute h-80 w-80 sm:h-96 sm:w-96 rounded-full blur-[90px] opacity-40 transition-all duration-700"
            style={{ backgroundColor: contender.accentColor }}
          />

          {/* Layer 1 (Back): Driver Portrait with Official Helmet/Suit */}
          <div className="relative z-10 w-64 sm:w-80 h-72 sm:h-96 rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-black/60">
            <F1Image
              src={contender.driverImgSources}
              alt={contender.driverName}
              fill
              priority
              sizes="(max-width: 768px) 256px, 320px"
              className="object-cover object-top transition-transform duration-700 hover:scale-105"
              fallbackBadge={{
                driverNumber: contender.driverNumber,
                teamColor: contender.color,
                accentColor: contender.accentColor,
                label: contender.driverName,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 pointer-events-none" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono pointer-events-none">
              <span className="text-sm font-black uppercase text-white">{contender.driverName}</span>
              <span
                className="px-2 py-0.5 rounded text-xs font-black text-black"
                style={{ backgroundColor: contender.accentColor || "#ffffff" }}
              >
                #{contender.driverNumber}
              </span>
            </div>
          </div>

          {/* Layer 2 (Front): Authentic Open-Wheel Formula 1 Single-Seater */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-20 w-80 sm:w-[420px] h-40 sm:h-48 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#090c12]/90 backdrop-blur-md">
            <F1Image
              src={contender.carImgSources}
              alt={contender.chassis}
              fill
              sizes="(max-width: 768px) 320px, 420px"
              className="object-cover transition-transform duration-700 hover:scale-105"
              fallbackBadge={{
                driverNumber: contender.driverNumber,
                teamColor: contender.color,
                accentColor: contender.accentColor,
                label: contender.chassis,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between font-mono text-xs pointer-events-none">
              <span className="font-black text-white">{contender.chassis}</span>
              <span className="font-bold text-amber-400">VMAX {contender.vmax}</span>
            </div>
          </div>

          {/* Floating Widget Card 1 (Top Right): Live Race Weekend Countdown (Box Box Style) */}
          <div className="absolute -top-3 right-0 sm:right-4 z-30 flex items-center space-x-2.5 rounded-2xl bg-black/85 backdrop-blur-xl border border-white/20 p-3.5 shadow-2xl font-mono text-xs animate-bounce-slow">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white font-black shadow-lg">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">NEXT GRAND PRIX</div>
              <div className="text-sm font-black text-white tracking-tight">
                {String(countdown.days).padStart(2, "0")} Days {String(countdown.hours).padStart(2, "0")} hrs {String(countdown.mins).padStart(2, "0")} mins
              </div>
            </div>
          </div>

          {/* Floating Widget Card 2 (Bottom Right): Live Championship Standings Card */}
          <div className="absolute bottom-16 -right-2 sm:right-2 z-30 rounded-2xl bg-black/85 backdrop-blur-xl border border-white/20 p-3.5 shadow-2xl font-mono text-xs">
            <div className="text-[10px] text-gray-400 uppercase tracking-wider">{contender.constructorName}</div>
            <div className="flex items-center space-x-3 mt-1">
              <span className="text-xl font-black text-white">{contender.position}</span>
              <span className="text-xs text-gray-400 font-bold">|</span>
              <span className="text-sm font-black text-emerald-400">{contender.points}</span>
            </div>
          </div>

          {/* Floating Widget Card 3 (Left Floating): Speed Trap Record Badge */}
          <div className="absolute top-24 -left-2 sm:left-4 z-30 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/20 p-3 shadow-2xl font-mono text-xs">
            <div className="flex items-center space-x-1.5 text-[10px] text-amber-400 font-bold uppercase">
              <Gauge className="h-3.5 w-3.5" />
              <span>TERMINAL SPEED</span>
            </div>
            <div className="text-base font-black text-white mt-0.5">{contender.vmax}</div>
          </div>
        </div>
      </div>

      {/* Proof Stats Bar (Directly below hero, matching Box Box 0.5M+ / 4.7 / 3026+ / 315+ bar) */}
      <div className="relative z-20 mt-12 pt-8 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center font-mono">
        <div>
          <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            0.5M<span className="text-red-500">+</span>
          </div>
          <div className="text-xs text-white/70 uppercase tracking-widest mt-1">Telemetry Laps Analyzed</div>
        </div>

        <div>
          <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-red-500 tracking-tight">
            4.7
          </div>
          <div className="text-xs text-white/70 uppercase tracking-widest mt-1">Out of 5 Paddock Rating</div>
        </div>

        <div>
          <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-red-500 tracking-tight">
            3026<span className="text-white">+</span>
          </div>
          <div className="text-xs text-white/70 uppercase tracking-widest mt-1">Speed Trap Vectors</div>
        </div>

        <div>
          <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-red-500 tracking-tight">
            315<span className="text-white">+</span>
          </div>
          <div className="text-xs text-white/70 uppercase tracking-widest mt-1">Sectors Telemetry Stream</div>
        </div>
      </div>
    </section>
  );
}
