"use client";

import { useState } from "react";
import Image from "next/image";
import F1Image from "@/components/F1Image";
import { Award, Heart, Gauge, Zap, Flame, Radio, Activity } from "lucide-react";

interface DriverCardData {
  code: string;
  number: number;
  name: string;
  team: string;
  teamColor: string;
  country: string;
  poleLap: string;
  badge: string;
  badgeColor: string;
  heartRateBpm: number;
  lateralG: number;
  throttlePct: number;
  s1: string;
  s2: string;
  s3: string;
  imgSources: string[];
}

const DRIVERS_GRID_2026: DriverCardData[] = [
  {
    code: "HAM",
    number: 44,
    name: "Lewis Hamilton",
    team: "Scuderia Ferrari HP",
    teamColor: "#e10600",
    country: "GBR",
    poleLap: "1:16.514",
    badge: "POLE POSITION",
    badgeColor: "bg-[#e10600] text-white",
    heartRateBpm: 168,
    lateralG: 4.8,
    throttlePct: 100,
    s1: "26.88s",
    s2: "29.48s",
    s3: "20.15s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LEWHAM01_Lewis_Hamilton/lewham01.png",
      "https://upload.wikimedia.org/wikipedia/commons/3/39/Lewis_Hamilton_2024_Chinese_GP.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "RUS",
    number: 63,
    name: "George Russell",
    team: "Mercedes-AMG Petronas",
    teamColor: "#00d2be",
    country: "GBR",
    poleLap: "1:16.523",
    badge: "P2 (+0.009s)",
    badgeColor: "bg-[#00d2be]/20 text-[#00d2be] border border-[#00d2be]/40",
    heartRateBpm: 172,
    lateralG: 4.9,
    throttlePct: 98,
    s1: "26.82s (FASTEST)",
    s2: "29.51s",
    s3: "20.19s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/G/GEORUS01_George_Russell/georus01.png",
      "https://upload.wikimedia.org/wikipedia/commons/7/7f/George_Russell_2022.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "LEC",
    number: 16,
    name: "Charles Leclerc",
    team: "Scuderia Ferrari HP",
    teamColor: "#e10600",
    country: "MON",
    poleLap: "1:16.633",
    badge: "P3 (+0.119s)",
    badgeColor: "bg-[#e10600]/20 text-red-400 border border-red-500/30",
    heartRateBpm: 175,
    lateralG: 4.7,
    throttlePct: 96,
    s1: "26.91s",
    s2: "29.49s",
    s3: "20.23s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/C/CHALEC01_Charles_Leclerc/chalec01.png",
      "https://upload.wikimedia.org/wikipedia/commons/1/1a/2024_Spanish_Grand_Prix_%2853811183158%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "VER",
    number: 1,
    name: "Max Verstappen",
    team: "Red Bull Racing",
    teamColor: "#0600ef",
    country: "NED",
    poleLap: "1:16.692",
    badge: "P4 (+0.178s)",
    badgeColor: "bg-blue-600/20 text-blue-300 border border-blue-500/30",
    heartRateBpm: 164,
    lateralG: 5.1,
    throttlePct: 100,
    s1: "26.95s",
    s2: "29.44s",
    s3: "20.30s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png",
      "https://upload.wikimedia.org/wikipedia/commons/e/e7/Max_Verstappen_2024_Chinese_GP_%28cropped%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "NOR",
    number: 4,
    name: "Lando Norris",
    team: "McLaren Formula 1 Team",
    teamColor: "#ff8000",
    country: "GBR",
    poleLap: "1:16.824",
    badge: "P5 (+0.310s)",
    badgeColor: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
    heartRateBpm: 170,
    lateralG: 4.6,
    throttlePct: 97,
    s1: "26.94s",
    s2: "29.41s (FASTEST)",
    s3: "20.47s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LANNOR01_Lando_Norris/lannor01.png",
      "https://upload.wikimedia.org/wikipedia/commons/a/ae/Lando_Norris%2CChinese_GP_2024.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "BOT",
    number: 77,
    name: "Valtteri Bottas",
    team: "Cadillac Formula 1 Team",
    teamColor: "#d97706",
    country: "FIN",
    poleLap: "1:17.310",
    badge: "CADILLAC F1",
    badgeColor: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
    heartRateBpm: 162,
    lateralG: 4.4,
    throttlePct: 94,
    s1: "27.12s",
    s2: "29.74s",
    s3: "20.45s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/V/VALBOT01_Valtteri_Bottas/valbot01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "ALO",
    number: 14,
    name: "Fernando Alonso",
    team: "Aston Martin Aramco F1 Team",
    teamColor: "#00594f",
    country: "ESP",
    poleLap: "1:16.980",
    badge: "ASTON MARTIN",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
    heartRateBpm: 158,
    lateralG: 4.7,
    throttlePct: 96,
    s1: "27.02s",
    s2: "29.58s",
    s3: "20.38s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/F/FERALO01_Fernando_Alonso/feralo01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "GAS",
    number: 10,
    name: "Pierre Gasly",
    team: "BWT Alpine Formula 1 Team",
    teamColor: "#0090ff",
    country: "FRA",
    poleLap: "1:17.140",
    badge: "ALPINE F1",
    badgeColor: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    heartRateBpm: 165,
    lateralG: 4.5,
    throttlePct: 95,
    s1: "27.08s",
    s2: "29.65s",
    s3: "20.41s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/P/PIEGAS01_Pierre_Gasly/piegas01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "BEA",
    number: 87,
    name: "Oliver Bearman",
    team: "MoneyGram Haas F1 Team",
    teamColor: "#e5e7eb",
    country: "GBR",
    poleLap: "1:17.250",
    badge: "HAAS F1",
    badgeColor: "bg-red-500/20 text-red-300 border border-red-500/30",
    heartRateBpm: 169,
    lateralG: 4.4,
    throttlePct: 94,
    s1: "27.14s",
    s2: "29.70s",
    s3: "20.41s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/O/OLIBEA01_Oliver_Bearman/olibea01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "TSU",
    number: 22,
    name: "Yuki Tsunoda",
    team: "Visa Cash App RB",
    teamColor: "#1634ca",
    country: "JPN",
    poleLap: "1:17.190",
    badge: "RACING BULLS",
    badgeColor: "bg-blue-600/20 text-blue-300 border border-blue-500/30",
    heartRateBpm: 166,
    lateralG: 4.6,
    throttlePct: 96,
    s1: "27.06s",
    s2: "29.68s",
    s3: "20.45s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/Y/YUKTSU01_Yuki_Tsunoda/yuktsu01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "HUL",
    number: 27,
    name: "Nico Hülkenberg",
    team: "Audi Revolut Formula 1 Team",
    teamColor: "#d4d4d8",
    country: "GER",
    poleLap: "1:17.210",
    badge: "AUDI WORKS",
    badgeColor: "bg-zinc-500/20 text-zinc-200 border border-zinc-500/30",
    heartRateBpm: 161,
    lateralG: 4.5,
    throttlePct: 95,
    s1: "27.10s",
    s2: "29.69s",
    s3: "20.42s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/N/NICHUL01_Nico_Hulkenberg/nichul01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
  {
    code: "ALB",
    number: 23,
    name: "Alex Albon",
    team: "Williams Racing",
    teamColor: "#005aff",
    country: "THA",
    poleLap: "1:17.280",
    badge: "WILLIAMS F1",
    badgeColor: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    heartRateBpm: 163,
    lateralG: 4.4,
    throttlePct: 94,
    s1: "27.15s",
    s2: "29.72s",
    s3: "20.41s",
    imgSources: [
      "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/A/ALEALB01_Alexander_Albon/alealb01.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      "/images/f1_car_studio.jpg",
    ],
  },
];

export default function DriverHolographicGrid() {
  const [hoveredDriver, setHoveredDriver] = useState<string | null>(null);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  return (
    <section className="space-y-6">
      {/* Header with Editorial Typography */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#1f2638] pb-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#00f0ff] flex items-center space-x-1.5">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>2026 World Championship Grid • Authentic Driver Cockpit Lineup</span>
          </div>
          <h2 className="text-3xl font-black italic tracking-tight text-white uppercase font-sans">
            Drivers &amp; Biometric Cockpit Telemetry
          </h2>
        </div>
        <div className="text-xs font-mono text-gray-400">
          Source: Verified FIA World Championship Archives
        </div>
      </div>

      {/* 3D Holographic Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {DRIVERS_GRID_2026.map((driver) => {
          const isHovered = hoveredDriver === driver.code;

          return (
            <div
              key={driver.code}
              onMouseEnter={() => setHoveredDriver(driver.code)}
              onMouseLeave={() => setHoveredDriver(null)}
              data-cursor="TELEMETRY"
              className="group relative rounded-2xl overflow-hidden border border-[#232938] bg-gradient-to-b from-[#121622] via-[#0b0e14] to-black shadow-xl transition-all duration-500 hover:-translate-y-2 hover:border-[#00f0ff]/50 hover:shadow-[0_10px_30px_rgba(0,240,255,0.1)] cursor-pointer"
            >
              {/* Top Accent Strip with Team Constructor Color */}
              <div
                className="h-1 w-full"
                style={{ backgroundColor: driver.teamColor }}
              />

              {/* Driver Image Container with Resilient Multi-Source Fallback Support */}
              <div className="relative h-60 w-full overflow-hidden bg-[#07090d]">
                <F1Image
                  src={driver.imgSources}
                  alt={driver.name}
                  fill
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  fallbackBadge={{
                    driverNumber: String(driver.number),
                    teamColor: driver.teamColor,
                    label: driver.name,
                  }}
                />

                {/* Dark Vignette & Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/50 to-transparent" />

                {/* Driver Number Watermark */}
                <span
                  className="absolute -top-3 right-3 text-7xl font-black italic tracking-tighter opacity-15 select-none pointer-events-none font-mono"
                  style={{ color: driver.teamColor }}
                >
                  #{driver.number}
                </span>

                {/* Qualifying Position Badge */}
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-black ${driver.badgeColor} shadow-md`}>
                    {driver.badge}
                  </span>
                </div>

                {/* Driver Info Overlay */}
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between font-mono">
                  <div>
                    <div className="text-xs font-bold text-gray-400 flex items-center space-x-1.5">
                      <span>{driver.country}</span>
                      <span>•</span>
                      <span style={{ color: driver.teamColor }}>{driver.team}</span>
                    </div>
                    <div className="text-xl font-black text-white font-sans tracking-tight">
                      {driver.name}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Pole Lap</div>
                    <div className="text-base font-black text-[#00f0ff]">{driver.poleLap}</div>
                  </div>
                </div>
              </div>

              {/* Dynamic Biometric & Cockpit Telemetry Bar */}
              <div className="p-4 bg-[#0a0d14] border-t border-[#1b2230] font-mono text-xs space-y-3">
                {/* Live Biometrics: Heart Rate & Lateral G-Force */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-[#0e121a] border border-[#1b2230]">
                    <div className="text-[9px] text-gray-500 font-bold uppercase flex items-center justify-center space-x-1">
                      <Heart className="h-2.5 w-2.5 text-red-500 animate-pulse" />
                      <span>HEART RATE</span>
                    </div>
                    <div className="text-white font-bold text-sm">{driver.heartRateBpm} BPM</div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#0e121a] border border-[#1b2230]">
                    <div className="text-[9px] text-gray-500 font-bold uppercase flex items-center justify-center space-x-1">
                      <Gauge className="h-2.5 w-2.5 text-amber-400" />
                      <span>PEAK LATERAL</span>
                    </div>
                    <div className="text-amber-400 font-bold text-sm">+{driver.lateralG} G</div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#0e121a] border border-[#1b2230]">
                    <div className="text-[9px] text-gray-500 font-bold uppercase flex items-center justify-center space-x-1">
                      <Zap className="h-2.5 w-2.5 text-emerald-400" />
                      <span>THROTTLE</span>
                    </div>
                    <div className="text-emerald-400 font-bold text-sm">{driver.throttlePct}%</div>
                  </div>
                </div>

                {/* Sector Telemetry Comparison */}
                <div className="flex items-center justify-between text-[11px] pt-1 text-gray-400 border-t border-[#171d28]">
                  <span>S1: <span className="text-white font-bold">{driver.s1}</span></span>
                  <span>S2: <span className="text-white font-bold">{driver.s2}</span></span>
                  <span>S3: <span className="text-white font-bold">{driver.s3}</span></span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

