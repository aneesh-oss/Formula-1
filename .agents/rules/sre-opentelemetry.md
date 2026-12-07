---
name: sre-opentelemetry
description: OpenTelemetry instrumentation standards, span conventions, GenAI attributes, and metric definitions for PitWall OS
trigger: always_active
version: 2.0.0
---

# Site Reliability Engineering & OpenTelemetry Standards (v2.0)

## 1. Instrumentation Topology
All PitWall OS services emit telemetry using the OpenTelemetry (OTel) standard:
- **Backend Service Name**: `pitwall-backend` (`service.namespace: pitwall-os`)
- **In-Process Telemetry Store**: `ObservabilitySpanProcessor` + `ObservabilityTelemetryRegistry` in [`backend/app/telemetry.py`](../../backend/app/telemetry.py) captures live spans (`500` ring buffer) and rolling histograms for `/api/v1/ops/*` and `/metrics` (Prometheus exposition).
- **Collector Endpoint**: `http://otel-collector:4318` (OTLP HTTP `/v1/traces`, `/v1/metrics`, `/v1/logs`; gRPC `:4317`)
- **Collector Exporters**: Local Prometheus metrics endpoint (`0.0.0.0:8889`) + `debug` exporter (zero unauthenticated 403 failures). Optional New Relic OTLP export lives in `otel/otel-collector-newrelic.yaml`.

---

## 2. FastAPI & W3C TraceContext Propagation
- `FastAPIInstrumentor` instruments all incoming HTTP routes (excluding noisy `/health`, `/metrics`, and `/api/v1/ops/*` polling endpoints from polluting business trace feeds if needed, while still recording golden-signal histograms).
- Browser calls via [`frontend/src/lib/api.ts`](../../frontend/src/lib/api.ts) attach a W3C `traceparent` header and report client fetch latencies/errors to `POST /api/v1/ops/client-events`.

---

## 3. Custom Spans & Semantic Conventions
Developers and agents must wrap all analytical, computational, AI, and ingestion operations in explicit spans using `get_tracer(...)`. On failure, always call `span.record_exception(exc)` and `span.set_status(StatusCode.ERROR, str(exc))`.

### Required Span Categories & Attributes:
1. **DuckDB Query Execution** (`duckdb.query`):
   - `db.system`: `"duckdb"`, `db.operation`: `"SELECT" | "JOIN_SELECT" | "AGGREGATE_SELECT"`, `db.statement`
   - `f1.circuit`, `f1.year`, `f1.driver`
   - Record execution duration in `duckdb.query.duration_ms` Histogram (`< 10ms` SLO).
2. **FastF1 Telemetry Ingestion & Caching** (`fastf1.load_session`):
   - `f1.year`, `f1.circuit`, `f1.session`, `fastf1.cache_hit`: `true | false`
3. **Physics Computations** (`physics.tire_model`, `car.health`):
   - `f1.driver`, `f1.lap_number`, `f1.compound`
4. **GenAI Chief Strategist** (`gen_ai.strategy.consult`, `gen_ai.gemini.request`, `gen_ai.fallback.evaluate`):
   - `gen_ai.system`: `"google_gemini" | "pitwall_deterministic"`
   - `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.response.is_fallback`

---

## 4. Custom Metrics & Instruments

| Metric Name | Instrument | Unit | Description | Attributes |
| :--- | :--- | :--- | :--- | :--- |
| `f1.tire.pressure_psi` | ObservableGauge | `psi` | Modeled tire pressure per wheel corner | `driver`, `tire_corner`, `compound` |
| `f1.tire.wear_pct` | ObservableGauge | `%` | Modeled tire degradation percentage | `driver`, `tire_corner`, `compound` |
| `f1.lap.time_seconds` | Histogram | `s` | Recorded lap duration | `driver`, `circuit`, `compound` |
| `duckdb.query.duration_ms` | Histogram | `ms` | In-process DuckDB query latency | `operation`, `cache_hit` |
| `gen_ai.client.operation.duration` | Histogram | `ms` | Chief Strategist latency | `model`, `mode` |
| `gen_ai.strategy.requests_total` | Counter | `1` | Strategy consultations by engine mode | `model`, `mode`, `status` |
| `pitwall.http.requests_total` | Counter | `1` | Tracked API requests | `route`, `method`, `status_code` |

---

## 5. Verification Endpoints
- Live SRE Overview: `GET /api/v1/ops/overview`
- Live Trace Stream: `GET /api/v1/ops/traces`
- Prometheus Metrics (Backend): `GET /metrics`
- Prometheus Metrics (OTel Collector): `GET http://localhost:8889/metrics`
- Synthetic Workload Probe: `POST /api/v1/ops/probe`
