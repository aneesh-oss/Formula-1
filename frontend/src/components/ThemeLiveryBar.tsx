"use client";

import React from "react";
import { useTeamTheme, TeamId } from "@/context/TeamThemeContext";
import { Palette, Sparkles, Check, ChevronRight } from "lucide-react";

export default function ThemeLiveryBar() {
  const { activeTeamId, theme, setTeam, availableTeams } = useTeamTheme();

  return (
    <div
      className="relative z-30 mb-8 rounded-2xl border p-3.5 backdrop-blur-xl transition-all duration-700 shadow-2xl"
      style={{
        backgroundColor: `${theme.surfaceTint}cc`,
        borderColor: theme.borderTint,
        boxShadow: `0 10px 40px -10px ${theme.glowColor}`,
      }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Active Livery Indicator */}
        <div className="flex items-center space-x-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-500 shadow-md"
            style={{
              backgroundColor: theme.primaryColor,
              borderColor: `${theme.accentColor}80`,
            }}
          >
            <Palette className="h-4 w-4 text-white drop-shadow-md" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-[10px] font-black uppercase tracking-wider text-white/60">
                PADDOCK THEME ENGINE
              </span>
              <span
                className="inline-flex items-center space-x-1 rounded-full px-2 py-0.5 text-[9px] font-mono font-bold uppercase transition-all duration-500"
                style={{
                  backgroundColor: `${theme.primaryColor}25`,
                  color: theme.accentColor,
                  border: `1px solid ${theme.primaryColor}50`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-ping"
                  style={{ backgroundColor: theme.accentColor }}
                />
                <span>ACTIVE SPEC: {theme.shortName}</span>
              </span>
            </div>
            <div className="text-sm font-extrabold text-white tracking-tight flex items-center space-x-1.5">
              <span>{theme.name}</span>
              <span className="text-xs font-mono text-white/50">#{theme.driverNumber} {theme.driverName}</span>
            </div>
            {/* 2026 Official Commercial Partners & Technical Sponsors */}
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-white/70">
              <span className="text-amber-400 font-bold uppercase">TITLE: {theme.titleSponsor}</span>
              <span className="text-white/30">•</span>
              <span className="text-white/60">SPONSORS: {theme.keySponsors?.slice(0, 4).join(" // ")}</span>
            </div>
          </div>
        </div>

        {/* Right: Interactive 6-Team Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {availableTeams.map((t) => {
            const isActive = activeTeamId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTeam(t.id)}
                className={`group relative flex items-center space-x-2 rounded-xl px-3 py-1.5 text-xs font-mono font-bold transition-all duration-300 ${
                  isActive
                    ? "text-white shadow-lg scale-105"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
                style={{
                  backgroundColor: isActive ? `${t.primaryColor}40` : "transparent",
                  border: isActive
                    ? `1.5px solid ${t.accentColor}`
                    : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {/* Color Swatch Dot */}
                <span
                  className="h-3 w-3 rounded-full transition-transform duration-300 group-hover:scale-125"
                  style={{
                    backgroundColor: t.primaryColor,
                    boxShadow: isActive ? `0 0 10px ${t.primaryColor}` : "none",
                  }}
                />
                <span className="uppercase tracking-wider">{t.shortName}</span>
                {isActive && (
                  <Check className="h-3 w-3 stroke-[3]" style={{ color: t.accentColor }} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

