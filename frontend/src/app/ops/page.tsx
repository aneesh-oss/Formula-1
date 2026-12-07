"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  Layers,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import {
  configureOpsChaos,
  fetchOpsLakehouse,
  fetchOpsMetrics,
  fetchOpsOverview,
  fetchOpsTraces,
  OpsLakehouseResponse,
  OpsMetricsResponse,
  OpsOverviewResponse,
  OpsTraceSpan,
  runOpsSyntheticProbe,
} from "@/lib/api";

type OpsTab = "traces" | "endpoints" | "lakehouse" | "chaos";

export default function OpsDashboard() {
  const [activeTab, setActiveTab] = useState<OpsTab>("traces");
  const [overview, setOverview] = useState<OpsOverviewResponse | null>(null);
  const [traces, setTraces] = useState<OpsTraceSpan[]>([]);
  const [metricsData, setMetricsData] = useState<OpsMetricsResponse | null>(null);
  const [lakehouse, setLakehouse] = useState<OpsLakehouseResponse | null>(null);
  const [selectedSpan, setSelectedSpan] = useState<OpsTraceSpan | null>(null);

  const [traceFilter, setTraceFilter] = useState<"ALL" | "ERROR" | "SLOW">("ALL");
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [probing, setProbing] = useState<boolean>(false);
  const [probeBanner, setProbeBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      setErrorMsg(null);
      const statusParam = traceFilter === "ERROR" ? "ERROR" : "ALL";
      const minDur = traceFilter === "SLOW" ? 10.0 : 0.0;

      const [ov, tr, met, lh] = await Promise.all([
        fetchOpsOverview(),
        fetchOpsTraces(60, statusParam, minDur),
        fetchOpsMetrics(),
        fetchOpsLakehouse(),
      ]);
      setOverview(ov);
      setTraces(tr.traces);
      setMetricsData(met);
      setLakehouse(lh);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch live telemetry");
    } finally {
      setLoading(false);
    }
  }, [traceFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      loadAll();
    }, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, loadAll]);

  const handleRunProbe = async () => {
    setProbing(true);
    setProbeBanner(null);
    try {
      const res = await runOpsSyntheticProbe(true);
      setProbeBanner(
        `Probe completed in ${res.duration_ms}ms • Trace ${res.trace_id.slice(0, 12)}... • DuckDB points: ${res.duckdb_points} • AI: ${res.ai_model_used || "skipped"}`
      );
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Synthetic probe failed");
    } finally {
      setProbing(false);
    }
  };

  const handleChaosUpdate = async (patch: {
    duckdb_delay_ms?: number;
    force_ai_fallback?: boolean;
    inject_error_rate_pct?: number;
  }) => {
    try {
      await configureOpsChaos(patch);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update chaos state");
    }
  };

  const gs = overview?.golden_signals;
  const alerts = gs?.alerts || [];

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-pitwall-border pb-5">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Live OpenTelemetry &amp; SRE Command Center</span>
            {overview?.chaos.active && (
              <span className="ml-2 rounded bg-red-500/20 border border-red-500/40 px-2 py-0.5 text-[10px] text-red-300">
                CHAOS INJECTION ACTIVE
              </span>
            )}
          </div>
          <h1 className="text-3xl font-black text-white mt-1">
            System Observability, Traces &amp; SLO Telemetry
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Live OTel span ring buffer, DuckDB scan latency histograms, Gemini GenAI strategy telemetry, Browser RUM, and Chaos Engineering controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRunProbe}
            disabled={probing}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-[#00f0ff]/15 border border-[#00f0ff]/40 px-3 py-2 text-xs font-mono font-bold text-[#00f0ff] hover:bg-[#00f0ff]/25 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{probing ? "PROBING STACK..." : "RUN TRACE PROBE"}</span>
          </button>

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`inline-flex items-center space-x-1.5 rounded-lg border px-3 py-2 text-xs font-mono font-bold ${
              autoRefresh
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-pitwall-panel border-pitwall-border text-gray-400"
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${autoRefresh ? "animate-spin" : ""}`} />
            <span>AUTO 5s: {autoRefresh ? "ON" : "OFF"}</span>
          </button>

          <button
            onClick={loadAll}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-pitwall-border bg-pitwall-panel px-3 py-2 text-xs font-mono font-semibold text-gray-300 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          <Link
            href="/studio"
            className="inline-flex items-center space-x-1.5 rounded-lg border border-pitwall-border bg-pitwall-panel px-3 py-2 text-xs font-semibold text-gray-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Studio</span>
          </Link>
        </div>
      </div>

      {/* Probe Result or Fetch Errors */}
      {probeBanner && (
        <div className="rounded-xl border border-[#00f0ff]/40 bg-[#00f0ff]/10 px-4 py-2.5 font-mono text-xs text-[#00f0ff] flex items-center justify-between">
          <span>{probeBanner}</span>
          <button onClick={() => setProbeBanner(null)} className="text-gray-400 hover:text-white">
            dismiss
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 font-mono text-xs text-red-300">
          Telemetry Error: {errorMsg}
        </div>
      )}

      {/* Active SLO Alerts Strip */}
      {alerts.length > 0 ? (
        <div className="space-y-2">
          {alerts.map((al, i) => (
            <div
              key={i}
              className={`rounded-xl border px-4 py-2.5 font-mono text-xs flex items-center justify-between ${
                al.severity === "CRITICAL"
                  ? "border-red-500/50 bg-red-500/15 text-red-200"
                  : "border-amber-500/50 bg-amber-500/15 text-amber-200"
              }`}
            >
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span className="font-bold">[{al.severity}] {al.code}:</span>
                <span>{al.message}</span>
              </div>
              <span className="text-[10px] uppercase opacity-80">Active Alert</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>ALL SLO INVARIANTS HEALTHY — Availability target 99.9%, DuckDB target &lt;10ms, API P95 target &lt;50ms.</span>
          </div>
          <span className="text-[10px] text-emerald-400">
            Uptime: {gs ? `${gs.uptime_seconds}s` : "..."}
          </span>
        </div>
      )}

      {/* Golden Signals Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>API P95 Latency</span>
            <Zap className="h-4 w-4 text-emerald-400" />
          </div>
          <div
            className={`text-2xl font-black font-mono ${
              gs?.slo.api_slo_healthy !== false ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {gs ? `${gs.http.p95_ms} ms` : loading ? "..." : "0 ms"}
          </div>
          <p className="text-[11px] text-gray-400 font-mono">
            P50: {gs?.http.p50_ms ?? 0}ms • P99: {gs?.http.p99_ms ?? 0}ms
          </p>
        </div>

        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>DuckDB Scan P95</span>
            <Database className="h-4 w-4 text-[#00f0ff]" />
          </div>
          <div
            className={`text-2xl font-black font-mono ${
              gs?.slo.duckdb_slo_healthy !== false ? "text-[#00f0ff]" : "text-amber-400"
            }`}
          >
            {gs ? `${gs.duckdb.p95_ms} ms` : "..."}
          </div>
          <p className="text-[11px] text-gray-400 font-mono">
            {gs?.duckdb.queries_total ?? 0} scans • avg {gs?.duckdb.avg_ms ?? 0}ms
          </p>
        </div>

        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>SLO Error Budget</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {gs ? `${gs.slo.error_budget_remaining_pct}%` : "..."}
          </div>
          <p className="text-[11px] text-gray-400 font-mono">
            {gs?.http.requests_total ?? 0} reqs • {gs?.http.error_rate_pct ?? 0}% err
          </p>
        </div>

        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>GenAI Strategist</span>
            <Bot className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black font-mono text-purple-300">
            {gs ? `${gs.ai_strategy.calls_total} calls` : "..."}
          </div>
          <p className="text-[11px] text-gray-400 font-mono">
            Fallback: {gs?.ai_strategy.fallback_rate_pct ?? 0}% • P95 {gs?.ai_strategy.p95_ms ?? 0}ms
          </p>
        </div>

        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>Collector &amp; Cache</span>
            <Server className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {overview?.pipeline.collector_reachable ? "PROMETHEUS OK" : "LOCAL RING"}
          </div>
          <p className="text-[11px] text-gray-400 font-mono">
            {overview?.storage.parquet_count ?? 0} Parquet • {overview?.storage.cache_mb ?? 0} MB cache
          </p>
        </div>
      </div>

      {/* Infrastructure Telemetry Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-xl border border-pitwall-border bg-[#0d1118] p-4 font-mono text-xs">
        <div>
          <span className="text-gray-500 uppercase text-[10px]">SSE Live Listeners</span>
          <div className="text-white font-bold mt-0.5">
            {overview?.live_stream.active_sse_subscribers ?? 0} clients • {overview?.live_stream.duckdb_live_rows ?? 0} DuckDB ticks
          </div>
        </div>
        <div>
          <span className="text-gray-500 uppercase text-[10px]">Browser RUM Telemetry</span>
          <div className="text-white font-bold mt-0.5">
            {overview?.browser_rum.total_events ?? 0} beacons • Client P95 {overview?.browser_rum.client_api_p95_ms ?? 0}ms
          </div>
        </div>
        <div>
          <span className="text-gray-500 uppercase text-[10px]">OTel Collector Metrics</span>
          <div className="text-white font-bold mt-0.5">
            {overview?.pipeline.collector_reachable
              ? `Active (${overview.pipeline.exported_metric_series} series on :8889)`
              : "Ring buffer mode"}
          </div>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-2">
          <a
            href="/api/v1/ops/overview"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 rounded border border-pitwall-border bg-pitwall-panel px-2.5 py-1.5 text-[11px] text-gray-300 hover:text-white"
          >
            <span>JSON Overview</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="http://localhost:8000/metrics"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-300 hover:bg-emerald-500/20"
          >
            <span>/metrics</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-pitwall-border pb-3 font-mono text-xs">
        {(
          [
            { id: "traces", label: `Live Traces (${traces.length})`, icon: Activity },
            { id: "endpoints", label: `Endpoints & GenAI (${metricsData?.endpoints.length ?? 0})`, icon: Cpu },
            { id: "lakehouse", label: `Lakehouse Parquet (${lakehouse?.parquet_count ?? 0})`, icon: Layers },
            { id: "chaos", label: "Chaos & SLO Lab", icon: Flame },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center space-x-1.5 rounded-lg px-3 py-2 font-bold transition-colors ${
                isActive
                  ? "bg-[#00f0ff]/15 border border-[#00f0ff]/40 text-[#00f0ff]"
                  : "bg-[#151921] border border-pitwall-border text-gray-400 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE DISTRIBUTED TRACES */}
      {activeTab === "traces" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-white flex items-center space-x-2">
                <Activity className="h-4 w-4 text-[#00f0ff]" />
                <span>In-Process OpenTelemetry Span Ring Buffer</span>
              </div>
              <div className="flex items-center space-x-1 font-mono text-[11px]">
                {(["ALL", "ERROR", "SLOW"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setTraceFilter(f)}
                    className={`rounded px-2.5 py-1 border ${
                      traceFilter === f
                        ? "border-[#00f0ff]/50 bg-[#00f0ff]/15 text-[#00f0ff]"
                        : "border-[#232936] text-gray-400 hover:text-white"
                    }`}
                  >
                    {f === "SLOW" ? "SLOW (>10ms)" : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-[#232936] text-[10px] text-gray-400 uppercase sticky top-0 bg-[#151921]">
                  <tr>
                    <th className="py-2 pr-3">Span Name</th>
                    <th className="py-2 pr-3">Scope / Service</th>
                    <th className="py-2 pr-3">Duration</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Trace ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232936] text-gray-300">
                  {traces.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-500">
                        No matching spans recorded yet. Click &quot;RUN TRACE PROBE&quot; or browse Studio/Strategy to emit spans.
                      </td>
                    </tr>
                  ) : (
                    traces.map((sp) => (
                      <tr
                        key={`${sp.trace_id}-${sp.span_id}`}
                        onClick={() => setSelectedSpan(sp)}
                        className={`cursor-pointer hover:bg-[#0b0e14]/70 ${
                          selectedSpan?.span_id === sp.span_id ? "bg-[#00f0ff]/10" : ""
                        }`}
                      >
                        <td className="py-2 pr-3 font-bold text-[#00f0ff] max-w-[200px] truncate">
                          {sp.name}
                        </td>
                        <td className="py-2 pr-3 text-gray-400 text-[11px]">{sp.service}</td>
                        <td
                          className={`py-2 pr-3 font-bold ${
                            sp.duration_ms > 50
                              ? "text-red-400"
                              : sp.duration_ms > 10
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {sp.duration_ms} ms
                        </td>
                        <td className="py-2 pr-3">
                          <span
                            className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold border ${
                              sp.status === "ERROR"
                                ? "bg-red-500/15 text-red-300 border-red-500/30"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            }`}
                          >
                            {sp.status}
                          </span>
                        </td>
                        <td className="py-2 text-[10px] text-gray-500">
                          {sp.trace_id.slice(0, 12)}...
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Span Inspector Drawer */}
          <div className="rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-3">
            <div className="text-sm font-bold text-white flex items-center space-x-2">
              <Terminal className="h-4 w-4 text-amber-400" />
              <span>Span Attribute Inspector</span>
            </div>
            {selectedSpan ? (
              <div className="space-y-3 font-mono text-xs">
                <div className="rounded-lg bg-[#0b0e14] border border-[#232936] p-3 space-y-1">
                  <div className="text-[#00f0ff] font-bold break-all">{selectedSpan.name}</div>
                  <div className="text-[10px] text-gray-400 break-all">
                    trace_id: {selectedSpan.trace_id}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    span_id: {selectedSpan.span_id} • kind: {selectedSpan.kind}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    duration: {selectedSpan.duration_ms} ms • status: {selectedSpan.status}
                  </div>
                  {selectedSpan.status_description && (
                    <div className="text-[10px] text-red-300 pt-1">
                      error: {selectedSpan.status_description}
                    </div>
                  )}
                </div>

                <div className="space-y-1 max-h-[300px] overflow-y-auto">
                  <div className="text-[10px] uppercase text-gray-400 font-bold">
                    OTel Semantic Attributes
                  </div>
                  {Object.entries(selectedSpan.attributes || {}).length === 0 ? (
                    <p className="text-[11px] text-gray-500">No attributes attached.</p>
                  ) : (
                    Object.entries(selectedSpan.attributes).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-start justify-between gap-2 border-b border-[#232936]/60 py-1 text-[11px]"
                      >
                        <span className="text-gray-400 shrink-0">{k}</span>
                        <span className="text-white text-right break-all">{String(v)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 font-sans">
                Select any span in the trace table to inspect its OTel trace ID, semantic attributes, DuckDB query context, or GenAI tokens.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ENDPOINTS, GENAI & BROWSER RUM */}
      {activeTab === "endpoints" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-4">
            <div className="text-sm font-bold text-white">
              Endpoint Latency Percentiles &amp; Error Rates
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-[#232936] text-[10px] text-gray-400 uppercase">
                  <tr>
                    <th className="py-2">Route</th>
                    <th className="py-2">Requests</th>
                    <th className="py-2">Errors</th>
                    <th className="py-2">P50</th>
                    <th className="py-2">P95</th>
                    <th className="py-2">P99</th>
                    <th className="py-2">Last Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232936] text-gray-300">
                  {(metricsData?.endpoints || []).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-500">
                        No endpoint traffic recorded yet. Navigate to /studio, /strategy, or /championship.
                      </td>
                    </tr>
                  ) : (
                    metricsData?.endpoints.map((ep) => (
                      <tr key={ep.route}>
                        <td className="py-2 font-bold text-[#00f0ff]">{ep.route}</td>
                        <td className="py-2">{ep.requests}</td>
                        <td className={`py-2 ${ep.errors > 0 ? "text-red-400 font-bold" : "text-gray-400"}`}>
                          {ep.errors} ({ep.error_rate_pct}%)
                        </td>
                        <td className="py-2">{ep.p50_ms} ms</td>
                        <td className="py-2 text-emerald-400 font-bold">{ep.p95_ms} ms</td>
                        <td className="py-2">{ep.p99_ms} ms</td>
                        <td className="py-2">{ep.last_status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-3 font-mono text-xs">
              <div className="text-sm font-bold font-sans text-white flex items-center space-x-2">
                <Bot className="h-4 w-4 text-purple-400" />
                <span>Gemini AI Chief Strategist Telemetry</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded bg-[#0b0e14] p-3 border border-[#232936]">
                  <div className="text-gray-400 text-[10px]">LIVE AI SUCCESS</div>
                  <div className="text-lg font-bold text-emerald-400">
                    {gs?.ai_strategy.live_ai_success ?? 0}
                  </div>
                </div>
                <div className="rounded bg-[#0b0e14] p-3 border border-[#232936]">
                  <div className="text-gray-400 text-[10px]">DETERMINISTIC FALLBACKS</div>
                  <div className="text-lg font-bold text-amber-400">
                    {gs?.ai_strategy.fallback_count ?? 0}
                  </div>
                </div>
                <div className="rounded bg-[#0b0e14] p-3 border border-[#232936]">
                  <div className="text-gray-400 text-[10px]">INPUT TOKENS</div>
                  <div className="text-lg font-bold text-white">
                    {gs?.ai_strategy.input_tokens ?? 0}
                  </div>
                </div>
                <div className="rounded bg-[#0b0e14] p-3 border border-[#232936]">
                  <div className="text-gray-400 text-[10px]">OUTPUT TOKENS</div>
                  <div className="text-lg font-bold text-white">
                    {gs?.ai_strategy.output_tokens ?? 0}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-3 font-mono text-xs">
              <div className="text-sm font-bold font-sans text-white">
                Recent Browser RUM &amp; W3C Traceparent Beacons
              </div>
              <div className="max-h-[220px] overflow-y-auto space-y-1.5">
                {(metricsData?.browser_rum.events || []).length === 0 ? (
                  <p className="text-gray-500">
                    No client beacons captured yet. Calls from /studio, /strategy, or /championship appear here automatically.
                  </p>
                ) : (
                  metricsData?.browser_rum.events.slice(0, 12).map((ev, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded bg-[#0b0e14] px-3 py-2 border border-[#232936]"
                    >
                      <div className="truncate pr-2">
                        <span className="text-[#00f0ff] font-bold">{ev.event_type}</span>{" "}
                        <span className="text-gray-300">{ev.route}</span>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={ev.status === "error" ? "text-red-400" : "text-emerald-400"}>
                          {ev.duration_ms !== undefined ? `${ev.duration_ms}ms` : ev.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LAKEHOUSE PARQUET & CACHE INSPECTOR */}
      {activeTab === "lakehouse" && (
        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="h-4 w-4 text-purple-400" />
              <span>DuckDB Parquet Partitions &amp; FastF1 Cache Saturation</span>
            </div>
            <div className="font-mono text-xs text-gray-400">
              Lakehouse: <strong className="text-white">{lakehouse?.lakehouse_mb ?? 0} MB</strong> ({lakehouse?.parquet_count ?? 0} files) • FastF1 Cache: <strong className="text-white">{lakehouse?.cache_mb ?? 0} MB</strong> ({lakehouse?.cache_files ?? 0} files)
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[#232936] text-[10px] text-gray-400 uppercase">
                <tr>
                  <th className="py-2">Year</th>
                  <th className="py-2">Circuit</th>
                  <th className="py-2">Session</th>
                  <th className="py-2">Driver</th>
                  <th className="py-2">Size (KB)</th>
                  <th className="py-2">Partition Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232936] text-gray-300">
                {(lakehouse?.partitions || []).map((p) => (
                  <tr key={p.path}>
                    <td className="py-2 text-amber-400 font-bold">{p.year}</td>
                    <td className="py-2">{p.circuit}</td>
                    <td className="py-2">{p.session}</td>
                    <td className="py-2 text-[#00f0ff] font-bold">{p.driver}</td>
                    <td className="py-2">{p.size_kb} KB</td>
                    <td className="py-2 text-gray-400 text-[11px]">{p.path}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CHAOS ENGINEERING & SLO FAULT INJECTION LAB */}
      {activeTab === "chaos" && overview && (
        <div className="rounded-xl border border-pitwall-border bg-[#151921] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#232936] pb-4">
            <div>
              <div className="text-sm font-bold text-white flex items-center space-x-2">
                <ShieldAlert className="h-4 w-4 text-red-400" />
                <span>Controlled SRE Chaos &amp; Fault Injection Lab</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Test how PitWall OS alerts, error budgets, OTel error spans, and AI fallback paths behave under artificial degradation.
              </p>
            </div>
            <button
              onClick={() =>
                handleChaosUpdate({
                  duckdb_delay_ms: 0,
                  force_ai_fallback: false,
                  inject_error_rate_pct: 0,
                })
              }
              className="inline-flex items-center space-x-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-mono font-bold text-emerald-300 hover:bg-emerald-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>RESET ALL FAULTS</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            {/* DuckDB Latency Injector */}
            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4 space-y-3">
              <div className="text-gray-300 font-bold">1. DuckDB Analytical Latency Spike</div>
              <p className="text-[11px] text-gray-400 font-sans">
                Inject sleep delay into Parquet queries to test &lt;10ms and &gt;50ms P95 SLO alerts.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[0, 25, 75, 250].map((ms) => (
                  <button
                    key={ms}
                    onClick={() => handleChaosUpdate({ duckdb_delay_ms: ms })}
                    className={`rounded px-2.5 py-1.5 border font-bold ${
                      overview.chaos.duckdb_delay_ms === ms
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-[#232936] text-gray-400 hover:text-white"
                    }`}
                  >
                    {ms === 0 ? "0ms (Off)" : `+${ms}ms`}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Fallback Switch */}
            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4 space-y-3">
              <div className="text-gray-300 font-bold">2. Force Gemini AI Deterministic Fallback</div>
              <p className="text-[11px] text-gray-400 font-sans">
                Simulates upstream LLM outage/timeout so Chief Strategist tests deterministic fallback &amp; OTel error recording.
              </p>
              <button
                onClick={() =>
                  handleChaosUpdate({ force_ai_fallback: !overview.chaos.force_ai_fallback })
                }
                className={`w-full rounded px-3 py-2 border font-bold ${
                  overview.chaos.force_ai_fallback
                    ? "border-red-400 bg-red-500/20 text-red-300"
                    : "border-[#232936] text-gray-300 hover:text-white"
                }`}
              >
                {overview.chaos.force_ai_fallback ? "FORCED FALLBACK: ACTIVE" : "ENABLE FORCED FALLBACK"}
              </button>
            </div>

            {/* HTTP 503 Chaos Rate */}
            <div className="rounded-xl border border-[#232936] bg-[#0b0e14] p-4 space-y-3">
              <div className="text-gray-300 font-bold">3. HTTP 503 Error Budget Burn</div>
              <p className="text-[11px] text-gray-400 font-sans">
                Inject random 503s on API calls to verify 99.9% SLO error-budget burn alerts.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[0, 10, 50].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => handleChaosUpdate({ inject_error_rate_pct: pct })}
                    className={`rounded px-2.5 py-1.5 border font-bold ${
                      overview.chaos.inject_error_rate_pct === pct
                        ? "border-red-400 bg-red-500/20 text-red-300"
                        : "border-[#232936] text-gray-400 hover:text-white"
                    }`}
                  >
                    {pct === 0 ? "0% (Off)" : `${pct}% 503s`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
