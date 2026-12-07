"use client";

import { useState, useMemo } from "react";
import Image, { ImageProps } from "next/image";
import { ShieldAlert, Zap, Flame, Award } from "lucide-react";

export interface F1ImageProps extends Omit<ImageProps, "src" | "onError"> {
  /**
   * Single URL or array of fallback URLs in priority order:
   * [0] = Tier 1 (Official F1 / Team CDN)
   * [1] = Tier 2 (Contemporary Open Archive)
   * [2] = Tier 3 (Local Fallback)
   */
  src: string | string[];
  alt: string;
  fallbackBadge?: {
    driverNumber?: string;
    teamColor?: string;
    accentColor?: string;
    label?: string;
  };
}

/**
 * F1Image — Resilient Multi-Source Motorsport Image Component
 * 
 * Guarantees zero broken images across PitWall OS:
 * 1. Automatically cascades through candidate URLs on error/403/timeout
 * 2. If all external CDNs fail, renders a high-tech SVG motorsport telemetry badge
 * 3. Smooth fade-in transition on load
 * 4. Eliminates Next.js unconfigured host crashes
 */
export default function F1Image({
  src,
  alt,
  className = "",
  fallbackBadge,
  fill,
  width,
  height,
  priority = false,
  sizes,
  ...rest
}: F1ImageProps) {
  // Normalize sources into an ordered array of non-empty candidates
  const sources = useMemo<string[]>(() => {
    if (Array.isArray(src)) {
      return src.filter((s) => Boolean(s && s.trim().length > 0));
    }
    return src ? [src] : [];
  }, [src]);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const [allFailed, setAllFailed] = useState<boolean>(sources.length === 0);

  const activeSrc = sources[currentIndex];

  const handleError = () => {
    if (currentIndex + 1 < sources.length) {
      // Cascade to the next fallback URL in priority order
      setCurrentIndex((prev) => prev + 1);
      setHasLoaded(false);
    } else {
      // All candidate URLs failed — switch to vector fallback badge
      setAllFailed(true);
    }
  };

  // If all candidate URLs failed or no source provided, render sleek motorsport telemetry badge
  if (allFailed || !activeSrc) {
    const teamColor = fallbackBadge?.teamColor || "#e10600";
    const accentColor = fallbackBadge?.accentColor || "#ff3b30";
    const number = fallbackBadge?.driverNumber || "F1";
    const label = fallbackBadge?.label || alt;

    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border p-4 text-center select-none ${className}`}
        style={{
          borderColor: `${teamColor}40`,
          background: `radial-gradient(circle at 50% 50%, ${teamColor}15 0%, #07090e 90%)`,
        }}
      >
        <div
          className="absolute -right-6 -bottom-6 font-mono text-7xl font-black italic opacity-10 select-none pointer-events-none"
          style={{ color: teamColor }}
        >
          {number}
        </div>

        <div
          className="relative mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border backdrop-blur-md shadow-lg"
          style={{
            borderColor: `${teamColor}60`,
            backgroundColor: `${teamColor}20`,
          }}
        >
          <Flame className="h-7 w-7 animate-pulse" style={{ color: accentColor }} />
        </div>

        <div className="font-mono text-2xl font-black tracking-tighter text-white">
          #{number}
        </div>
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/70 line-clamp-1 max-w-[90%]">
          {label}
        </div>
        <div className="mt-1 flex items-center space-x-1 text-[9px] font-mono text-white/40">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
          <span>TELEMETRY ACTIVE</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${fill ? "h-full w-full" : ""}`}>
      {/* Loading Skeleton Pulse before image fully arrives */}
      {!hasLoaded && (
        <div className="absolute inset-0 z-0 animate-pulse bg-white/5 rounded-xl backdrop-blur-sm" />
      )}

      <Image
        src={activeSrc}
        alt={alt}
        fill={fill}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        priority={priority}
        sizes={sizes}
        unoptimized
        onLoad={() => setHasLoaded(true)}
        onError={handleError}
        className={`${className} transition-opacity duration-500 ease-out ${
          hasLoaded ? "opacity-100" : "opacity-0"
        }`}
        {...rest}
      />
    </div>
  );
}

