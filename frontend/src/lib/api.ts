/**
 * PitWall OS API Client
 */

import { tracedFetch } from "./observability";

const API_BASE = typeof window !== "undefined" ? "" : (process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000");

export interface TelemetryPoint {
  distance: number;
  speed_a: number;
  speed_b: number;
  speed_delta: number;
  throttle_a: number;
  throttle_b: number;
  brake_a: number;
  brake_b: number;
  time_a: number;
  time_b: number;
  time_delta: number;
  x_a: number;
  y_a: number;
  x_b: number;
  y_b: number;
  g_lat_a?: number;
  g_lat_b?: number;
}

export interface CompareResponse {
  year: number;
  circuit: string;
  session: string;
  driver_a: string;
  driver_b: string;
  lap_number: number;
  points_count: number;
  data: TelemetryPoint[];
}

export interface TireStintLap {
  lap_number: number;
  compound: string;
  tyre_life: number;
  lap_time_seconds: number;
  avg_pressure_fl: number;
  avg_pressure_fr: number;
  avg_pressure_rl: number;
  avg_pressure_rr: number;
  avg_temp_fl: number;
  avg_temp_fr: number;
  avg_temp_rl: number;
  avg_temp_rr: number;
  max_wear_pct: number;
}

export interface TireResponse {
  year: number;
  circuit: string;
  session: string;
  driver: string;
  stint_laps: number;
  history: TireStintLap[];
}

export interface DriverStanding {
  position: number;
  driver: string;
  code: string;
  constructor: string;
  points: number;
  wins: number;
  nationality: string;
}

export interface ConstructorStanding {
  position: number;
  constructor: string;
  points: number;
  wins: number;
  nationality: string;
}

export async function fetchTelemetryCompare(
  driverA: string = "VER",
  driverB: string = "NOR",
  year: number = 2024,
  circuit: string = "monza",
  session: string = "R"
): Promise<CompareResponse> {
  const res = await tracedFetch(
    `${API_BASE}/api/v1/telemetry/compare?year=${year}&circuit=${circuit}&session=${session}&driver_a=${driverA}&driver_b=${driverB}`,
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error(`Telemetry comparison error: ${res.statusText}`);
  return res.json();
}

export async function fetchTireMetrics(
  driver: string = "VER",
  year: number = 2024,
  circuit: string = "monza",
  session: string = "R"
): Promise<TireResponse> {
  const res = await tracedFetch(
    `${API_BASE}/api/v1/telemetry/tires?year=${year}&circuit=${circuit}&session=${session}&driver=${driver}`,
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error(`Tire metrics error: ${res.statusText}`);
  return res.json();
}

export async function fetchDriverStandings(year: number = 2024): Promise<DriverStanding[]> {
  const res = await tracedFetch(`${API_BASE}/api/v1/championship/standings/drivers?year=${year}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Driver standings error: ${res.statusText}`);
  const data = await res.json();
  return data.standings;
}

export interface CircuitMapResponse {
  circuit: string;
  name: string;
  lap_length_meters: number;
  total_turns: number;
  sector_boundaries: {
    sector_1: { start: number; end: number };
    sector_2: { start: number; end: number };
    sector_3: { start: number; end: number };
  };
  turns: Array<{
    number: string;
    name: string;
    distance: number;
    sector: number;
    type: string;
  }>;
  geometry: Array<{
    distance: number;
    x: number;
    y: number;
    sector: number;
  }>;
}

export interface SectorTime {
  time: number;
  status: "purple" | "green" | "yellow";
  color: string;
}

export interface LapSectorData {
  lap_number: number;
  compound: string;
  lap_time_seconds: number;
  sector_1: SectorTime;
  sector_2: SectorTime;
  sector_3: SectorTime;
  pit_stop?: {
    type: string;
    stationary_time_sec?: number;
    pit_lane_transit_sec?: number;
    old_compound?: string;
    new_compound?: string;
    compound?: string;
  } | null;
}

export interface SessionSectorsResponse {
  session_id: string;
  driver: string;
  overall_best_sectors: {
    sector_1: { time: number; driver: string };
    sector_2: { time: number; driver: string };
    sector_3: { time: number; driver: string };
  };
  total_laps_recorded: number;
  laps: LapSectorData[];
}

export interface TireCornerHealth {
  corner: string;
  wear_pct: number;
  pressure_psi: number;
  temp_celsius: number;
  status: "OPTIMAL" | "DEGRADING" | "GRIP_LOST";
  status_code: string;
  color: string;
  description: string;
}

export interface CarHealthResponse {
  driver: string;
  stint_lap: number;
  compound: string;
  tires: {
    front_left: TireCornerHealth;
    front_right: TireCornerHealth;
    rear_left: TireCornerHealth;
    rear_right: TireCornerHealth;
  };
  brakes: {
    front_disc_temp_celsius: number;
    rear_disc_temp_celsius: number;
    front_pad_wear_pct: number;
    rear_pad_wear_pct: number;
    status: string;
    color: string;
    is_heavy_braking: boolean;
  };
  clutch: {
    status: string;
    slip_pct: number;
    temp_celsius: number;
    color: string;
  };
  overall_vehicle_status: "HEALTHY" | "WARNING" | "CRITICAL";
}

export async function fetchCircuitMap(circuitName: string = "monza"): Promise<CircuitMapResponse> {
  const res = await tracedFetch(`${API_BASE}/api/v1/circuits/${circuitName}/map`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Circuit map error: ${res.statusText}`);
  return res.json();
}

export async function fetchSessionSectors(
  sessionId: string = "2024_monza_R",
  driver: string = "VER"
): Promise<SessionSectorsResponse> {
  const res = await tracedFetch(`${API_BASE}/api/v1/sessions/${sessionId}/sectors?driver=${driver}`, {
    next: { revalidate: 30 },
  });
  if (!res.ok) throw new Error(`Session sectors error: ${res.statusText}`);
  return res.json();
}

export async function fetchVehicleHealth(
  driver: string = "VER",
  stintLap: number = 14,
  compound: string = "MEDIUM"
): Promise<CarHealthResponse> {
  const res = await tracedFetch(
    `${API_BASE}/api/v1/telemetry/${driver}/health?stint_lap=${stintLap}&compound=${compound}`,
    { next: { revalidate: 15 } }
  );
  if (!res.ok) throw new Error(`Vehicle health error: ${res.statusText}`);
  return res.json();
}

export async function fetchConstructorStandings(year: number = 2024): Promise<ConstructorStanding[]> {
  const res = await tracedFetch(`${API_BASE}/api/v1/championship/standings/constructors?year=${year}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Constructor standings error: ${res.statusText}`);
  const data = await res.json();
  return data.standings;
}

export interface CornerGeometry {
  number: number;
  letter: string;
  name: string;
  x: number;
  y: number;
  z: number;
  distance: number;
  angle: number;
  apex_speed_kmh?: number;
  braking_delta_g?: string;
  recommended_gear?: number;
  sector?: number;
}

export interface CircuitGeometryResponse {
  circuit_name: string;
  track_length_meters: number;
  spline_points: [number, number, number][];
  sectors: {
    s1_end_dist: number;
    s2_end_dist: number;
    s3_end_dist: number;
  };
  corners: CornerGeometry[];
}

export async function fetchCircuitGeometry(
  year: number = 2024,
  circuit: string = "monza",
  sessionType: string = "R"
): Promise<CircuitGeometryResponse> {
  const res = await tracedFetch(
    `${API_BASE}/api/v1/circuits/${year}/${circuit.toLowerCase()}/geometry?session_type=${sessionType}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`Circuit geometry error: ${res.statusText}`);
  return res.json();
}

// ==============================================================================
// Formula 1 Race Strategy & AI Chief Strategist Engine
// ==============================================================================

export interface StintModel {
  compound: "SOFT" | "MEDIUM" | "HARD" | string;
  start_lap: number;
  end_lap: number;
  laps_count: number;
  avg_lap_time: number;
  tire_wear_end_pct: number;
}

export interface StrategyPlan {
  plan_id: string;
  name: string;
  description: string;
  total_race_time_sec: number;
  pit_stops_count: number;
  stints: StintModel[];
  pit_laps: number[];
  is_recommended: boolean;
  risk_profile: "LOW" | "BALANCED" | "AGGRESSIVE";
}

export interface UndercutSimulationResult {
  is_feasible: boolean;
  probability_pct: number;
  gap_to_target: number;
  pit_loss_sec: number;
  fresh_tire_advantage_sec: number;
  projected_delta_after_outlap: number;
  rejoin_traffic_status: "CLEAN_AIR" | "TRAFFIC_RISK" | "DIRTY_AIR" | string;
  recommended_pit_lap: number;
  tactical_verdict: string;
}

export interface CircuitStrategyProfile {
  slug: string;
  name: string;
  total_laps: number;
  pit_loss_green_sec: number;
  pit_loss_vsc_sec: number;
  pit_loss_sc_sec: number;
  stationary_stop_avg_sec: number;
  overtaking_difficulty: string;
  dominant_strategy: string;
}

export interface StrategySimulationResponse {
  circuit: CircuitStrategyProfile;
  strategies: StrategyPlan[];
  undercut: UndercutSimulationResult;
}

export interface AIStrategyRequest {
  circuit_slug: string;
  driver_code: string;
  driver_name: string;
  team_name: string;
  current_lap: number;
  total_laps: number;
  current_compound: string;
  tire_age: number;
  gap_ahead: number;
  gap_behind: number;
  target_driver: string;
  safety_car_status: string;
}

export interface AIStrategyResponse {
  recommendation: string;
  radio_call: string;
  confidence_pct: number;
  strategic_rationale: string;
  traffic_risk_assessment: string;
  undercut_threat_level: "CRITICAL" | "ELEVATED" | "MODERATE" | "LOW" | string;
  plan_b_contingency: string;
  optimal_pit_lap: number;
  is_live_ai_generated: boolean;
  ai_model_used: string;
}

export async function fetchStrategyCircuits(): Promise<CircuitStrategyProfile[]> {
  const res = await tracedFetch(`${API_BASE}/api/v1/strategy/circuits`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Strategy circuits error: ${res.statusText}`);
  return res.json();
}

export async function fetchStrategySimulation(
  circuit_slug: string = "monza",
  current_lap: number = 18,
  current_compound: string = "MEDIUM",
  gap_ahead: number = 1.8,
  safety_car_status: string = "GREEN"
): Promise<StrategySimulationResponse> {
  const res = await tracedFetch(`${API_BASE}/api/v1/strategy/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      circuit_slug,
      current_lap,
      current_compound,
      gap_ahead,
      safety_car_status,
    }),
  });
  if (!res.ok) throw new Error(`Strategy simulation error: ${res.statusText}`);
  return res.json();
}

export async function fetchAIStrategyRecommendation(
  req: AIStrategyRequest
): Promise<AIStrategyResponse> {
  const res = await tracedFetch(`${API_BASE}/api/v1/strategy/ai-recommendation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`AI Strategy recommendation error: ${res.statusText}`);
  return res.json();
}

// ==============================================================================
// SRE Observability, Distributed Traces, Lakehouse & Chaos Fault Injection
// ==============================================================================

export interface OpsAlert {
  severity: "CRITICAL" | "WARNING" | string;
  code: string;
  message: string;
}

export interface OpsOverviewResponse {
  timestamp: string;
  golden_signals: {
    uptime_seconds: number;
    http: {
      requests_total: number;
      errors_total: number;
      error_rate_pct: number;
      p50_ms: number;
      p95_ms: number;
      p99_ms: number;
    };
    slo: {
      availability_target_pct: number;
      error_budget_remaining_pct: number;
      duckdb_target_ms: number;
      duckdb_slo_healthy: boolean;
      api_p95_target_ms: number;
      api_slo_healthy: boolean;
    };
    duckdb: {
      queries_total: number;
      errors_total: number;
      avg_ms: number;
      p95_ms: number;
    };
    ai_strategy: {
      calls_total: number;
      live_ai_success: number;
      fallback_count: number;
      error_count: number;
      fallback_rate_pct: number;
      p95_ms: number;
      input_tokens: number;
      output_tokens: number;
      models_used: Record<string, number>;
    };
    spans: {
      buffer_count: number;
      buffer_capacity: number;
      buffer_errors: number;
    };
    alerts: OpsAlert[];
  };
  storage: {
    parquet_count: number;
    lakehouse_mb: number;
    cache_files: number;
    cache_mb: number;
  };
  live_stream: {
    active_sse_subscribers: number;
    track_status: string;
    current_lap: number;
    duckdb_live_rows: number;
  };
  pipeline: {
    otlp_endpoint: string;
    prometheus_endpoint: string;
    collector_reachable: boolean;
    exported_metric_series: number;
    gemini_configured: boolean;
    new_relic_configured: boolean;
  };
  browser_rum: {
    total_events: number;
    client_api_p95_ms: number;
    avg_webgl_fps: number | null;
    client_errors: number;
  };
  chaos: {
    active: boolean;
    duckdb_delay_ms: number;
    force_ai_fallback: boolean;
    inject_error_rate_pct: number;
    updated_at: string | null;
  };
}

export interface OpsTraceSpan {
  trace_id: string;
  span_id: string;
  parent_span_id: string | null;
  name: string;
  service: string;
  kind: string;
  start_time: string;
  duration_ms: number;
  status: "OK" | "ERROR" | string;
  status_description: string | null;
  attributes: Record<string, string | number | boolean>;
}

export interface OpsEndpointStat {
  route: string;
  requests: number;
  errors: number;
  error_rate_pct: number;
  p50_ms: number;
  p95_ms: number;
  p99_ms: number;
  last_status: number;
}

export interface OpsLakehousePartition {
  path: string;
  year: string;
  circuit: string;
  session: string;
  driver: string;
  size_kb: number;
  modified_at: string;
}

export interface OpsLakehouseResponse {
  lakehouse_dir: string;
  parquet_count: number;
  lakehouse_mb: number;
  cache_dir: string;
  cache_files: number;
  cache_mb: number;
  partitions: OpsLakehousePartition[];
}

export interface OpsMetricsResponse {
  endpoints: OpsEndpointStat[];
  golden_signals: OpsOverviewResponse["golden_signals"];
  browser_rum: {
    total_events: number;
    client_api_p95_ms: number;
    avg_webgl_fps: number | null;
    client_errors: number;
    events: Array<{
      event_type: string;
      route: string;
      duration_ms?: number;
      status_code?: number;
      status: string;
      fps?: number;
      traceparent?: string;
      detail?: string;
      received_at: string;
    }>;
  };
}

export async function fetchOpsOverview(): Promise<OpsOverviewResponse> {
  const res = await fetch(`${API_BASE}/api/v1/ops/overview`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Ops overview error: ${res.statusText}`);
  return res.json();
}

export async function fetchOpsTraces(
  limit: number = 50,
  statusFilter: string = "ALL",
  minDurationMs: number = 0
): Promise<{ count: number; traces: OpsTraceSpan[] }> {
  const res = await fetch(
    `${API_BASE}/api/v1/ops/traces?limit=${limit}&status_filter=${statusFilter}&min_duration_ms=${minDurationMs}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Ops traces error: ${res.statusText}`);
  return res.json();
}

export async function fetchOpsMetrics(): Promise<OpsMetricsResponse> {
  const res = await fetch(`${API_BASE}/api/v1/ops/metrics`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Ops metrics error: ${res.statusText}`);
  return res.json();
}

export async function fetchOpsLakehouse(): Promise<OpsLakehouseResponse> {
  const res = await fetch(`${API_BASE}/api/v1/ops/lakehouse`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Ops lakehouse error: ${res.statusText}`);
  return res.json();
}

export async function configureOpsChaos(payload: {
  duckdb_delay_ms?: number;
  force_ai_fallback?: boolean;
  inject_error_rate_pct?: number;
}): Promise<OpsOverviewResponse["chaos"]> {
  const res = await fetch(`${API_BASE}/api/v1/ops/chaos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Chaos config error: ${res.statusText}`);
  return res.json();
}

export async function runOpsSyntheticProbe(includeAi: boolean = true): Promise<{
  status: string;
  trace_id: string;
  duration_ms: number;
  duckdb_points: number;
  vehicle_status: string;
  ai_model_used: string | null;
  ai_used_fallback: boolean | null;
}> {
  const res = await fetch(`${API_BASE}/api/v1/ops/probe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ include_ai: includeAi, circuit: "mexico", year: 2026 }),
  });
  if (!res.ok) throw new Error(`Synthetic probe error: ${res.statusText}`);
  return res.json();
}



