"use client";

import { useState } from "react";
import Image from "next/image";
import { Award, ChevronRight, Cpu, Flame, Gauge, Shield, Sparkles, Volume2, Zap } from "lucide-react";

export default function CadillacF1Spotlight() {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeSpec, setActiveSpec] = useState<"AERO" | "PU" | "DRIVERS">("AERO");

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#3b321a] bg-gradient-to-b from-[#121008] via-[#0d0c07] to-[#060604] p-6 sm:p-12 shadow-2xl space-y-8">
      {/* Ambient Cadillac Gold Glows */}
      <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-amber-600/10 blur-3xl pointer-events-none" />

      {/* Header Badge & Title */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#292211] pb-6">
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-mono font-bold text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>THE 11TH CONSTRUCTOR ENTRY • 2026 CHAMPIONSHIP</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black italic tracking-tight text-white uppercase font-sans">
            Cadillac Formula 1 Team
          </h2>
          <p className="text-sm text-gray-400 max-w-2xl font-mono">
            American engineering meets pinnacle motorsport. Introducing the 2026 Cadillac F1 single-seater challenger with twin-turbo hybrid propulsion and ground-effect venturi channels.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center space-x-1.5 p-1 bg-[#18150c] rounded-xl border border-[#2e2614] font-mono text-xs">
          {(["AERO", "PU", "DRIVERS"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSpec(tab)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeSpec === tab
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-md"
                  : "text-amber-200/60 hover:text-white"
              }`}
            >
              {tab === "AERO" && "AERODYNAMICS"}
              {tab === "PU" && "GM POWER UNIT"}
              {tab === "DRIVERS" && "DRIVER PAIRING"}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Feature Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Visual Car Wireframe / Showcase Card */}
        <div className="lg:col-span-7 relative group">
          <div className="relative rounded-2xl overflow-hidden border border-[#3b321a] bg-[#0d0c07] shadow-2xl p-6 space-y-6">
            {/* Top Livery Tag */}
            <div className="flex items-center justify-between font-mono text-xs">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="font-bold text-amber-400">CHASSIS: CADILLAC CT-F1 // 01</span>
              </div>
              <span className="text-gray-400">STATUS: HOMOLOGATED FIA 2026</span>
            </div>

            {/* High-Tech Open-Wheel Single-Seater Graphic */}
            <div className="relative h-64 sm:h-72 w-full rounded-xl overflow-hidden bg-gradient-to-br from-[#1b170c] via-[#0e0c07] to-black border border-[#292211] flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono text-amber-400 font-bold tracking-widest">
                  CADILLAC RACING • MOTORSPORT DIVISION
                </div>
                <div className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                  TOP SPEED: 351.2 KM/H
                </div>
              </div>

              {/* Stylized Aero Vector Silhouette */}
              <div className="space-y-2 text-center">
                <div className="inline-block text-5xl sm:text-6xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-amber-700">
                  #77 • BOTTAS
                </div>
                <div className="text-xs font-mono text-gray-400">
                  Cadillac Formula 1 Team • Lead Development Driver
                </div>
              </div>

              {/* Real-Time Acoustic Telemetry Pulse */}
              <div className="flex items-center justify-between font-mono text-xs border-t border-[#292211] pt-3">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{isPlayingAudio ? "MUTE EXHAUST" : "GM V6 EXHAUST AUDIO"}</span>
                  </button>
                  {isPlayingAudio && (
                    <div className="flex items-center space-x-1">
                      {[12, 28, 16, 32, 24, 18, 30, 14].map((h, i) => (
                        <span
                          key={i}
                          className="w-1 bg-amber-400 rounded-full animate-pulse"
                          style={{ height: `${h}px`, animationDelay: `${i * 80}ms` }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-amber-400 font-bold">15,000 RPM CEILING</div>
              </div>
            </div>

            {/* Spec Highlights */}
            <div className="grid grid-cols-3 divide-x divide-[#292211] border-t border-[#292211] pt-4 font-mono text-center text-xs">
              <div>
                <div className="text-[10px] text-gray-500 uppercase font-bold">ICE Displacement</div>
                <div className="text-white font-bold text-sm">1.6L V6 Turbo</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 uppercase font-bold">MGU-K Output</div>
                <div className="text-amber-400 font-bold text-sm">350 kW (470 hp)</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 uppercase font-bold">Sustainable Fuel</div>
                <div className="text-emerald-400 font-bold text-sm">100% Advanced</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Spec Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          {activeSpec === "AERO" && (
            <div className="space-y-4 font-mono">
              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                  <Shield className="h-4 w-4" />
                  <span>Dual Active Aerodynamics (X-Mode &amp; Z-Mode)</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Engineered in Charlotte &amp; Warren wind tunnels, the CT-F1 incorporates dynamic front and rear wing flaps that deploy in low-drag X-mode on straightaways, unlocking over 350 km/h before snapping to high-downforce Z-mode under braking.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                  <Gauge className="h-4 w-4" />
                  <span>Sculpted Venturi Tunnels</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Ground effect floor fences channel vortex flow directly under the sidepods, stabilizing high-speed stability through fast bends such as Mexico’s Peraltada and Monza’s Curva Grande.
                </p>
              </div>
            </div>
          )}

          {activeSpec === "PU" && (
            <div className="space-y-4 font-mono">
              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                  <Cpu className="h-4 w-4" />
                  <span>50/50 Internal Combustion &amp; Electrical Split</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Conforming strictly to the 2026 FIA engine overhaul: equal distribution between 400 kW from the internal combustion engine and 350 kW delivered instantly by the high-torque MGU-K motor generator.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                  <Flame className="h-4 w-4" />
                  <span>Manual Override Acceleration Mode</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Allows trailing drivers within 1 second to deploy supplementary electrical battery reserve at speeds up to 337 km/h, revolutionizing wheel-to-wheel overtaking dynamics.
                </p>
              </div>
            </div>
          )}

          {activeSpec === "DRIVERS" && (
            <div className="space-y-4 font-mono">
              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] flex items-center justify-between">
                <div>
                  <div className="text-xs text-amber-400 font-bold">CAR #77</div>
                  <div className="text-base font-black text-white">Valtteri Bottas</div>
                  <div className="text-xs text-gray-400">10x Grand Prix Winner • Lead Driver</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 font-bold">EXPERIENCE</div>
                  <div className="text-amber-400 font-bold text-sm">246 GP Starts</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#120f08] border border-[#2e2614] flex items-center justify-between">
                <div>
                  <div className="text-xs text-amber-400 font-bold">CAR #11</div>
                  <div className="text-base font-black text-white">Sergio Pérez</div>
                  <div className="text-xs text-gray-400">6x Grand Prix Winner • Tire Master</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 font-bold">EXPERIENCE</div>
                  <div className="text-amber-400 font-bold text-sm">281 GP Starts</div>
                </div>
              </div>
            </div>
          )}

          {/* PitWall OS Integration Link */}
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between font-mono text-xs">
            <span className="text-amber-300 font-bold">Live Cadillac Telemetry Stream Active in Studio</span>
            <span className="text-white flex items-center">
              <span>Inspect</span>
              <ChevronRight className="h-3.5 w-3.5 text-amber-400" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

