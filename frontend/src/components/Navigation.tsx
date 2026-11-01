"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Compass,
  Cpu,
  Database,
  Flag,
  Flame,
  Gauge,
  Radio,
  Sparkles,
  Zap,
} from "lucide-react";

export default function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { label: "PitWall OS", href: "/", icon: Activity },
    { label: "3D Telemetry Studio", href: "/studio", icon: Gauge },
    { label: "Race Strategy", href: "/strategy", icon: Compass },
    { label: "Championship", href: "/championship", icon: Flag },
    { label: "SRE Observability", href: "/ops", icon: Database },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#1f2638] bg-[#07090e]/90 backdrop-blur-xl">
      {/* Top Motorsport Speed Strip Accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#e10600] via-[#ffd600] to-[#00f0ff]" />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        {/* Brand with Slanted Racing Badging */}
        <Link href="/" className="group flex items-center space-x-3 cursor-pointer">
          <div className="relative flex h-9 w-11 items-center justify-center bg-gradient-to-br from-[#e10600] to-[#990000] -skew-x-12 shadow-lg shadow-red-600/25 transition-transform duration-300 group-hover:scale-105">
            <span className="font-black italic text-white text-base tracking-tighter skew-x-12">
              F1
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-1.5 font-mono">
              <span className="font-black tracking-tighter text-white text-base">
                PITWALL
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#00f0ff] bg-[#00f0ff]/10 border border-[#00f0ff]/30 px-1 rounded -skew-x-6">
                2026
              </span>
            </div>
            <p className="text-[10px] font-mono text-gray-400">
              High-Precision Telemetry OS
            </p>
          </div>
        </Link>

        {/* Dynamic Navigation Links with Kinetic Pill */}
        <nav className="hidden md:flex items-center space-x-1 font-mono text-xs p-1 rounded-xl bg-[#0c1017] border border-[#1b2230]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center space-x-1.5 ${
                  active ? "text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeNavPill"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#172030] to-[#1a2336] border border-[#00f0ff]/40 shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center space-x-1.5">
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-[#00f0ff]" : "text-gray-400"}`} />
                  <span>{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Real-Time Telemetry & Engine Sensors */}
        <div className="flex items-center space-x-2.5 font-mono text-xs">
          {/* Live Ingestion Indicator */}
          <Link
            href="/studio"
            className="flex items-center space-x-1.5 rounded-full bg-red-600/15 border border-red-500/40 px-3 py-1 text-red-400 hover:bg-red-600/25 transition-all shadow-sm group"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="font-black text-[11px] tracking-wider">LIVE 50Hz</span>
          </Link>

          {/* Mexico City Session Meter */}
          <div className="hidden lg:flex items-center space-x-2 text-[10px] text-gray-400 bg-[#0e121a] border border-[#1b2230] rounded-full px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-pulse" />
            <span>MEXICO GP: 2,285m</span>
            <span className="text-gray-600">•</span>
            <span className="text-amber-400 font-bold">TRACK 42.8°C</span>
          </div>
        </div>
      </div>
    </header>
  );
}
