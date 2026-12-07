# Engineering Journal 020 — End-to-End SRE Observability, GenAI Telemetry & Live `/ops` Workbench

**Date**: December 8, 2026  
**Authors**: `agent-devops-sre`, `sre-observability`, `agent-builder`, `agent-tester`  
**Branch**: `night-shift-autonomous`  

---

## 1. Root Cause Audit (Why Visibility Was Broken)

During an end-to-end observability audit of PitWall OS, we identified five structural blind spots:
1. **`/ops` Was 100% Hardcoded Mock UI**: [`frontend/src/app/ops/page.tsx`](../../frontend/src/app/ops/page.tsx) rendered static arrays (`4.2 ms`, `99.4%`, 5 fake spans) with zero API calls.
2. **OTel Collector Dropped Data on Empty New Relic Key**: [`otel/otel-collector-config.yaml`](../../otel/otel-collector-config.yaml) unconditionally routed to `otlphttp/newrelic`, generating HTTP 403 `PermissionDenied` batch drops when `NEW_RELIC_LICENSE_KEY` was blank, with no local queryable Prometheus/trace backend.
3. **Zero GenAI / AI Strategy Telemetry**: [`backend/app/services/ai_strategy_service.py`](../../backend/app/services/ai_strategy_service.py) emitted no OTel spans, token counts, or fallback-rate alerts.
4. **Improper OTel Error Semantics**: [`backend/app/db/duckdb_client.py`](../../backend/app/db/duckdb_client.py) set `error=True` instead of `StatusCode.ERROR` and lacked query duration histograms.
5. **Zero Browser RUM or W3C Trace Propagation**: Frontend fetches did not attach `traceparent` or report client-side latencies/errors.

---

## 2. What Was Engineered

1. **In-Process OpenTelemetry Ring Buffer & Golden Signals Engine** ([`backend/app/telemetry.py`](../../backend/app/telemetry.py)):
   - Added `ObservabilitySpanProcessor` capturing live completed OTel spans into a thread-safe 500-span ring buffer.
   - Added rolling `p50`/`p95`/`p99` computation, `99.9%` availability error budget tracking, DuckDB `<10ms` SLO compliance, GenAI token/fallback counters, and Prometheus text exposition at `/metrics`.
   - Added `ChaosState` for controlled SRE fault-injection experiments (`duckdb_delay_ms`, `force_ai_fallback`, `inject_error_rate_pct`).
2. **Backend SRE Router** ([`backend/app/api/ops_router.py`](../../backend/app/api/ops_router.py)) + middleware in [`backend/app/main.py`](../../backend/app/main.py):
   - Exposed `/api/v1/ops/overview`, `/api/v1/ops/traces`, `/api/v1/ops/metrics`, `/api/v1/ops/lakehouse`, `/api/v1/ops/client-events`, `/api/v1/ops/chaos`, and `/api/v1/ops/probe`.
3. **GenAI & DuckDB Instrumentation**:
   - Instrumented [`ai_strategy_service.py`](../../backend/app/services/ai_strategy_service.py) with `gen_ai.*` attributes (`gen_ai.system`, `gen_ai.request.model`, `gen_ai.usage.*`, `gen_ai.response.is_fallback`) and updated [`duckdb_client.py`](../../backend/app/db/duckdb_client.py) to use `StatusCode.ERROR` + latency recording.
4. **Local OTel Collector Prometheus Exporter** ([`otel/otel-collector-config.yaml`](../../otel/otel-collector-config.yaml), [`docker-compose.yml`](../../docker-compose.yml)):
   - Added `memory_limiter` and local `prometheus` exporter (`0.0.0.0:8889`), moving the optional New Relic exporter into [`otel/otel-collector-newrelic.yaml`](../../otel/otel-collector-newrelic.yaml).
5. **Browser RUM & Live `/ops` Command Center**:
   - Added W3C `traceparent` + client RUM beacons in [`frontend/src/lib/observability.ts`](../../frontend/src/lib/observability.ts) and [`frontend/src/lib/api.ts`](../../frontend/src/lib/api.ts).
   - Replaced the static `/ops` page with a live 4-tab SRE workbench (Traces + Attribute Inspector, Endpoints & GenAI, Lakehouse Partitions, and Chaos & SLO Lab).
6. **SRE Skills & Rules Upgraded to v2.0.0**:
   - Updated [`sre-observability.md`](../../.agents/skills/sre-observability.md), [`agent-devops-sre.md`](../../.agents/skills/agent-devops-sre.md), and [`sre-opentelemetry.md`](../../.agents/rules/sre-opentelemetry.md).
