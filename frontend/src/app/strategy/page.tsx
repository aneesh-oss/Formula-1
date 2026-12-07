"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Flame,
  Gauge,
  Layers,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import {
  fetchStrategyCircuits,
  fetchStrategySimulation,
  fetchAIStrategyRecommendation,
  CircuitStrategyProfile,
  StrategySimulationResponse,
  AIStrategyResponse,
  StrategyPlan,
} from "@/lib/api";

const DRIVERS = [
  {
    code: "VER",
    name: "Max Verstappen",
    team: "Oracle Red Bull Racing",
    color: "#ffd600",
    bg: "#0b132b",
    target: "NOR",
  },
  {
    code: "HAM",
    name: "Lewis Hamilton",
    team: "Scuderia Ferrari HP",
    color: "#ff3b30",
    bg: "#e10600",
    target: "RUS",
  },
  {
    code: "NOR",
    name: "Lando Norris",
    team: "McLaren Mastercard F1",
    color: "#ff8000",
    bg: "#ff8000",
    target: "VER",
  },
  {
    code: "RUS",
    name: "George Russell",
    team: "Mercedes-AMG PETRONAS",
    color: "#00d2be",
    bg: "#00d2be",
    target: "HAM",
  },
  {
    code: "LEC",
    name: "Charles Leclerc",
    team: "Scuderia Ferrari HP",
    color: "#ff3b30",
    bg: "#e10600",
    target: "VER",
  },
  {
    code: "BEA",
    name: "Oliver Bearman",
    team: "MoneyGram Haas F1 Team",
    color: "#e10600",
    bg: "#e5e7eb",
    target: "TSU",
  },
];

export default function StrategyPage() {
  const [selectedCircuit, setSelectedCircuit] = useState<string>("monza");
  const [selectedDriverCode, setSelectedDriverCode] = useState<string>("VER");
  const [currentLap, setCurrentLap] = useState<number>(18);
  const [currentCompound, setCurrentCompound] = useState<string>("MEDIUM");
  const [gapAhead, setGapAhead] = useState<number>(1.8);
  const [safetyCarStatus, setSafetyCarStatus] = useState<string>("GREEN");

  // Telemetry & Simulation States
  const [circuits, setCircuits] = useState<CircuitStrategyProfile[]>([]);
  const [simData, setSimData] = useState<StrategySimulationResponse | null>(null);
  const [aiData, setAiData] = useState<AIStrategyResponse | null>(null);
  const [loadingSim, setLoadingSim] = useState<boolean>(true);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition();

  const activeDriver = DRIVERS.find((d) => d.code === selectedDriverCode) || DRIVERS[0];
  const activeCircuit = simData?.circuit || circuits.find((c) => c.slug === selectedCircuit);
  const totalLaps = activeCircuit?.total_laps || 53;

  // 1. Initial Load: Circuit Profiles
  useEffect(() => {
    async function loadCircuits() {
      try {
        const data = await fetchStrategyCircuits();
        setCircuits(data);
      } catch (err) {
        console.error("Failed to load strategy circuits:", err);
      }
    }
    loadCircuits();
  }, []);

  // 2. Reactive Mathematical Stint & Undercut Simulation
  useEffect(() => {
    let isCancelled = false;
    async function runSimulation() {
      setLoadingSim(true);
      try {
        const res = await fetchStrategySimulation(
          selectedCircuit,
          currentLap,
          currentCompound,
          gapAhead,
          safetyCarStatus
        );
        if (!isCancelled) {
          setSimData(res);
        }
      } catch (err) {
        console.error("Strategy simulation failed:", err);
      } finally {
        if (!isCancelled) setLoadingSim(false);
      }
    }
    runSimulation();
    return () => {
      isCancelled = true;
    };
  }, [selectedCircuit, currentLap, currentCompound, gapAhead, safetyCarStatus]);

  // 3. AI Chief Race Strategist Consultation
  async function triggerAiConsultation() {
    setLoadingAi(true);
    try {
      const res = await fetchAIStrategyRecommendation({
        circuit_slug: selectedCircuit,
        driver_code: activeDriver.code,
        driver_name: activeDriver.name,
        team_name: activeDriver.team,
        current_lap: currentLap,
        total_laps: totalLaps,
        current_compound: currentCompound,
        tire_age: currentLap,
        gap_ahead: gapAhead,
        gap_behind: 4.2,
        target_driver: activeDriver.target,
        safety_car_status: safetyCarStatus,
      });
      setAiData(res);
    } catch (err) {
      console.error("AI strategy recommendation error:", err);
    } finally {
      setLoadingAi(false);
    }
  }

  // Trigger AI consultation automatically on driver/circuit/status change
  useEffect(() => {
    triggerAiConsultation();
  }, [selectedCircuit, selectedDriverCode, safetyCarStatus]);

  const undercut = simData?.undercut;

  return (
    <div className="flex flex-col space-y-8 pb-20 font-sans">
      {/* Paddock Strategic Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-[#1f2638] pb-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00f0ff] font-bold uppercase tracking-wider">
            <Radio className="h-4 w-4 animate-pulse text-red-500" />
            <span>PIT WALL COMMAND • AI RACE STRATEGY ENGINE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black italic tracking-tight text-white uppercase mt-1">
            Championship Pit Window &amp; Undercut Engine
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 font-mono mt-1">
            Real-time Pirelli tire degradation physics, circuit transit delta, and Google Gemini Chief Race Strategist.
          </p>
        </div>

        {/* Global Selectors: Circuit & Safety Car Status */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {/* Circuit Dropdown */}
          <div className="flex items-center space-x-2 bg-[#0c1017] border border-[#1f2638] rounded-xl px-3 py-2 shadow-sm">
            <span className="text-gray-400 font-bold">TRACK:</span>
            <select
              value={selectedCircuit}
              onChange={(e) => setSelectedCircuit(e.target.value)}
              className="bg-transparent text-white font-bold outline-none cursor-pointer"
            >
              {circuits.length > 0 ? (
                circuits.map((c) => (
                  <option key={c.slug} value={c.slug} className="bg-[#121620] text-white">
                    {c.name}
                  </option>
                ))
              ) : (
                <option value="monza" className="bg-[#121620] text-white">
                  Autodromo Nazionale Monza
                </option>
              )}
            </select>
          </div>

          {/* Track Status Badge */}
          <div className="flex items-center space-x-2 bg-[#0c1017] border border-[#1f2638] rounded-xl px-3 py-2 shadow-sm">
            <span className="text-gray-400 font-bold">STATUS:</span>
            <select
              value={safetyCarStatus}
              onChange={(e) => setSafetyCarStatus(e.target.value)}
              className={`bg-transparent font-black outline-none cursor-pointer ${
                safetyCarStatus === "SC"
                  ? "text-orange-400"
                  : safetyCarStatus === "VSC"
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              <option value="GREEN" className="bg-[#121620] text-emerald-400">
                🟢 GREEN FLAG
              </option>
              <option value="VSC" className="bg-[#121620] text-amber-400">
                🟡 VIRTUAL SAFETY CAR
              </option>
              <option value="SC" className="bg-[#121620] text-orange-400">
                🟠 SAFETY CAR
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Driver Selector Ribbon */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 font-mono text-xs">
        <span className="text-gray-500 font-bold uppercase tracking-wider text-[11px] mr-1">
          DRIVER FOCUS:
        </span>
        {DRIVERS.map((d) => (
          <button
            key={d.code}
            onClick={() => setSelectedDriverCode(d.code)}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl border font-bold transition-all ${
              selectedDriverCode === d.code
                ? "bg-white text-black border-white shadow-lg scale-105"
                : "bg-[#0d121c] text-gray-400 border-[#1f2638] hover:text-white hover:bg-[#161d2b]"
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            <span>{d.code}</span>
            <span className="text-[10px] opacity-75 font-normal">#{d.name.split(" ").pop()}</span>
          </button>
        ))}
      </div>

      {/* Hero Grid: AI Chief Strategist Console (Top) & Real-Time Simulation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Strategic Input Controls */}
        <div className="rounded-2xl border border-[#1f2638] bg-[#0a0d14] p-5 shadow-2xl flex flex-col space-y-6 font-mono">
          <div className="flex items-center justify-between border-b border-[#1b2233] pb-3">
            <div className="flex items-center space-x-2">
              <Gauge className="h-4 w-4 text-[#00f0ff]" />
              <h2 className="text-xs font-black uppercase tracking-wider text-white">
                Live Stint Parameters
              </h2>
            </div>
            <span className="text-[10px] text-gray-500 uppercase font-bold">
              {activeCircuit?.name || "Circuit"}
            </span>
          </div>

          {/* Current Race Lap Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Current Race Lap</span>
              <span className="text-white font-bold">
                {currentLap} <span className="text-gray-500">/ {totalLaps}</span>
              </span>
            </div>
            <input
              type="range"
              min="1"
              max={totalLaps}
              value={currentLap}
              onChange={(e) => setCurrentLap(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer h-1.5 bg-[#171e2c] rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-bold">
              <span>Lap 1 (Start)</span>
              <span>Lap {Math.round(totalLaps / 2)}</span>
              <span>Lap {totalLaps} (Chequered)</span>
            </div>
          </div>

          {/* Gap Ahead to Target Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Gap Ahead to #{activeDriver.target}</span>
              <span className="text-[#00f0ff] font-black text-sm">
                +{gapAhead.toFixed(1)}s
              </span>
            </div>
            <input
              type="range"
              min="0.3"
              max="6.0"
              step="0.1"
              value={gapAhead}
              onChange={(e) => setGapAhead(Number(e.target.value))}
              className="w-full accent-[#00f0ff] cursor-pointer h-1.5 bg-[#171e2c] rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-bold">
              <span className="text-emerald-400">0.3s (DRS Window)</span>
              <span>3.0s (Undercut Threshold)</span>
              <span className="text-gray-400">6.0s (Clean Air)</span>
            </div>
          </div>

          {/* Current Tire Compound Selector */}
          <div className="space-y-2">
            <label className="text-xs text-gray-400 block font-bold">Current Compound on Car</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { name: "SOFT", color: "#ff1801", label: "C5 Soft" },
                { name: "MEDIUM", color: "#ffd600", label: "C4 Medium" },
                { name: "HARD", color: "#ffffff", label: "C3 Hard" },
              ].map((comp) => (
                <button
                  key={comp.name}
                  onClick={() => setCurrentCompound(comp.name)}
                  className={`py-2 px-3 text-xs font-black rounded-xl border flex flex-col items-center justify-center transition-all ${
                    currentCompound === comp.name
                      ? "border-white bg-[#141a27] shadow-md scale-105"
                      : "border-[#1b2233] bg-[#0d121c] text-gray-400 hover:text-white"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full mb-1" style={{ backgroundColor: comp.color }} />
                  <span>{comp.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Circuit Pit Loss Telemetry Card */}
          <div className="rounded-xl border border-[#1b2233] bg-[#0d111a] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Pit Lane Loss Delta</span>
              <Clock className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">
              {safetyCarStatus === "SC"
                ? `${activeCircuit?.pit_loss_sc_sec || 11.2}s`
                : safetyCarStatus === "VSC"
                ? `${activeCircuit?.pit_loss_vsc_sec || 13.5}s`
                : `${activeCircuit?.pit_loss_green_sec || 24.0}s`}
            </div>
            <p className="text-[11px] text-gray-400">
              {safetyCarStatus !== "GREEN" ? (
                <span className="text-emerald-400 font-bold">
                  ⚡ CHEAP PIT WINDOW ACTIVE: Saves ~10.5s over green-flag transit!
                </span>
              ) : (
                `Green flag transit loss at ${activeCircuit?.name || "circuit"} (Stationary ~2.4s)`
              )}
            </p>
          </div>

          {/* Trigger AI Strategist Button */}
          <button
            onClick={triggerAiConsultation}
            disabled={loadingAi}
            className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white font-black text-xs uppercase tracking-wider shadow-xl hover:opacity-95 transition-all disabled:opacity-50"
          >
            {loadingAi ? (
              <>
                <span className="h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>CONSULTING GEMINI AI CHIEF STRATEGIST...</span>
              </>
            ) : (
              <>
                <Bot className="h-4 w-4" />
                <span>CONSULT CHIEF STRATEGIST (GEMINI AI)</span>
              </>
            )}
          </button>
        </div>

        {/* Center & Right Columns: AI Race Strategist Live Terminal & Threat Radar */}
        <div className="lg:col-span-2 flex flex-col space-y-6">
          {/* AI Chief Race Strategist Terminal */}
          <div className="relative rounded-2xl border border-red-500/30 bg-gradient-to-b from-[#10141f] via-[#090d16] to-[#05070c] p-6 shadow-2xl overflow-hidden font-mono">
            {/* Ambient Strategic Glow */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-red-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

            {/* Header: Radio Frequency & AI Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b2233] pb-4 mb-5">
              <div className="flex items-center space-x-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  TEAM RADIO // 450.125 MHz
                </span>
                <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30">
                  LIVE COMMS
                </span>
              </div>

              <div className="flex items-center space-x-2 text-[11px] text-gray-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-white font-bold">{aiData?.ai_model_used || "PitWall Strategic AI Engine"}</span>
              </div>
            </div>

            {/* Verbatim Team Radio Call Box */}
            <div className="rounded-xl border border-amber-500/30 bg-black/60 backdrop-blur-xl p-4 mb-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-amber-400 font-bold uppercase">
                <div className="flex items-center space-x-1.5">
                  <Volume2 className="h-4 w-4 animate-bounce" />
                  <span>PIT WALL TO DRIVER #{activeDriver.code}</span>
                </div>
                <span className="text-xs text-white bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                  {aiData?.confidence_pct || 88}% CONFIDENCE
                </span>
              </div>
              <p className="text-lg sm:text-xl font-black italic tracking-tight text-white font-sans">
                &ldquo;{aiData?.radio_call || "Box this lap. Box, box. Give everything on in-lap, warm tires on exit."}&rdquo;
              </p>
            </div>

            {/* Key Action Recommendation Banner */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 mb-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                  CHIEF STRATEGIST TACTICAL ORDER:
                </span>
                <span className="text-base sm:text-lg font-black text-white">
                  {aiData?.recommendation || "BOX LAP 21 FOR HARD — UNDERCUT WINDOW OPEN"}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 font-bold block">OPTIMAL PIT LAP</span>
                <span className="text-2xl font-black text-emerald-400">
                  LAP {aiData?.optimal_pit_lap || 22}
                </span>
              </div>
            </div>

            {/* Tactical Grid: Rationale, Traffic, Plan B */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl border border-[#1b2233] bg-[#0c101a] p-3.5 space-y-1.5">
                <span className="text-gray-400 font-bold uppercase text-[10px] flex items-center space-x-1">
                  <Activity className="h-3 w-3 text-cyan-400" />
                  <span>Strategic Rationale</span>
                </span>
                <p className="text-white/90 leading-relaxed font-sans text-xs">
                  {aiData?.strategic_rationale ||
                    `Gap to #${activeDriver.target} is ${gapAhead}s. Fresh tire out-lap yields +1.25s delta, jumping target after pit exit.`}
                </p>
              </div>

              <div className="rounded-xl border border-[#1b2233] bg-[#0c101a] p-3.5 space-y-1.5">
                <span className="text-gray-400 font-bold uppercase text-[10px] flex items-center space-x-1">
                  <Compass className="h-3 w-3 text-amber-400" />
                  <span>Traffic &amp; Re-entry</span>
                </span>
                <p className="text-white/90 leading-relaxed font-sans text-xs">
                  {aiData?.traffic_risk_assessment ||
                    "Re-joins in Clean Air. Pack is spread, estimated 3.4s buffer ahead of midfield train."}
                </p>
              </div>

              <div className="rounded-xl border border-[#1b2233] bg-[#0c101a] p-3.5 space-y-1.5">
                <span className="text-gray-400 font-bold uppercase text-[10px] flex items-center space-x-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  <span>Plan B Contingency</span>
                </span>
                <p className="text-white/90 leading-relaxed font-sans text-xs">
                  {aiData?.plan_b_contingency ||
                    `If #${activeDriver.target} reacts first, extend 4 laps for tire delta in the final stint.`}
                </p>
              </div>
            </div>
          </div>

          {/* Real-Time Undercut & Overcut Feasibility Radar */}
          <div className="rounded-2xl border border-[#1f2638] bg-[#0a0d14] p-5 shadow-2xl font-mono">
            <div className="flex items-center justify-between border-b border-[#1b2233] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-amber-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-white">
                  Undercut Feasibility &amp; Traffic Delta Matrix
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase border ${
                  undercut?.is_feasible
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                    : "bg-red-500/20 text-red-400 border-red-500/40"
                }`}
              >
                {undercut?.is_feasible ? "UNDERCUT VIABLE" : "UNDERCUT CLOSED"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="rounded-xl border border-[#1b2233] bg-[#0d111a] p-3 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Success Probability</span>
                <div className="text-2xl font-black text-white">
                  {undercut?.probability_pct || 78}%
                </div>
                <div className="w-full bg-[#171e2c] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${undercut?.probability_pct || 78}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#1b2233] bg-[#0d111a] p-3 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Fresh Tire Advantage</span>
                <div className="text-2xl font-black text-emerald-400">
                  +{undercut?.fresh_tire_advantage_sec || 1.25}s
                </div>
                <span className="text-[10px] text-gray-500">Pace delta per lap</span>
              </div>

              <div className="rounded-xl border border-[#1b2233] bg-[#0d111a] p-3 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Net Out-Lap Margin</span>
                <div
                  className={`text-2xl font-black ${
                    (undercut?.projected_delta_after_outlap || 0) >= 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {(undercut?.projected_delta_after_outlap || 0) >= 0 ? "+" : ""}
                  {undercut?.projected_delta_after_outlap || "+0.45"}s
                </div>
                <span className="text-[10px] text-gray-500">Delta ahead after box</span>
              </div>

              <div className="rounded-xl border border-[#1b2233] bg-[#0d111a] p-3 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Re-Entry Airflow</span>
                <div className="text-lg font-black text-cyan-400 truncate">
                  {undercut?.rejoin_traffic_status.replace("_", " ") || "CLEAN AIR"}
                </div>
                <span className="text-[10px] text-gray-500">Track Position Buffer</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-[#0d111a] border border-[#1b2233] p-3 text-xs text-gray-300 font-sans leading-relaxed">
              <span className="font-bold text-amber-400 font-mono">TACTICAL VERDICT: </span>
              {undercut?.tactical_verdict ||
                "Window wide open. Immediate box call will jump target with 2.8s clean air buffer."}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Stint Gantt Timeline & Strategy Permutations */}
      <section className="space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-[#1f2638] pb-3">
          <div className="flex items-center space-x-2">
            <Layers className="h-4 w-4 text-[#00f0ff]" />
            <h2 className="text-base font-black uppercase tracking-wider text-white">
              Official Multi-Stint Strategy Permutations (Plan A, B, C)
            </h2>
          </div>
          <span className="text-xs text-gray-500">
            {totalLaps} Total Laps • Pirelli Degradation Modeling
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {simData?.strategies.map((plan: StrategyPlan) => (
            <div
              key={plan.plan_id}
              className={`rounded-2xl border p-5 transition-all shadow-xl ${
                plan.is_recommended
                  ? "border-emerald-500/40 bg-gradient-to-r from-[#0d171b] via-[#091118] to-[#060a10]"
                  : "border-[#1b2233] bg-[#090d16]"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-base font-black text-white">{plan.name}</span>
                    {plan.is_recommended && (
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                        ★ RECOMMENDED PLAN
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                        plan.risk_profile === "LOW"
                          ? "text-cyan-400 border-cyan-400/30 bg-cyan-400/10"
                          : plan.risk_profile === "AGGRESSIVE"
                          ? "text-red-400 border-red-400/30 bg-red-400/10"
                          : "text-amber-400 border-amber-400/30 bg-amber-400/10"
                      }`}
                    >
                      {plan.risk_profile} RISK
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-sans mt-0.5">{plan.description}</p>
                </div>

                <div className="flex items-center space-x-4 text-xs font-bold text-gray-300">
                  <div>
                    <span className="text-gray-500 block text-[10px]">STOPS</span>
                    <span className="text-white">{plan.pit_stops_count} Pit Stop</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">PIT WINDOW</span>
                    <span className="text-amber-400">
                      Lap {plan.pit_laps.join(" & ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">EST. TOTAL TIME</span>
                    <span className="text-white">{Math.floor(plan.total_race_time_sec / 60)}m {Math.round(plan.total_race_time_sec % 60)}s</span>
                  </div>
                </div>
              </div>

              {/* Stint Gantt Bar */}
              <div className="space-y-1.5">
                <div className="flex w-full h-8 rounded-xl overflow-hidden border border-white/10 shadow-inner">
                  {plan.stints.map((stint, idx) => {
                    const widthPct = (stint.laps_count / totalLaps) * 100;
                    const compColor =
                      stint.compound === "SOFT"
                        ? "#ff1801"
                        : stint.compound === "MEDIUM"
                        ? "#ffd600"
                        : "#ffffff";
                    const textColor = stint.compound === "HARD" ? "#000000" : "#ffffff";

                    return (
                      <div
                        key={idx}
                        className="h-full flex items-center justify-between px-3 text-[11px] font-black transition-all hover:opacity-90 relative group"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: compColor,
                          color: textColor,
                        }}
                      >
                        <span className="truncate">
                          STINT {idx + 1}: {stint.compound}
                        </span>
                        <span className="opacity-80">
                          {stint.laps_count} LAPS (L{stint.start_lap}-{stint.end_lap})
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between text-[10px] text-gray-500 font-bold px-1">
                  <span>Start (Lap 1)</span>
                  {plan.pit_laps.map((pitLap) => (
                    <span key={pitLap} className="text-amber-400">
                      ▼ Box Lap {pitLap}
                    </span>
                  ))}
                  <span>Chequered (Lap {totalLaps})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
